"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { QUIZ, SETTLE_MS, type QuizView } from "@/lib/quiz-view";

/** Keeps a screen in step with the server, and gives it the server's clock. */
export function useQuiz(initial: QuizView, host: boolean) {
  const [view, setView] = useState(initial);
  const [now, setNow] = useState(initial.now);
  const [offline, setOffline] = useState(false);
  const offset = useRef<number | null>(null);
  const latest = useRef(initial);

  const refresh = useCallback(async () => {
    const sent = Date.now();
    const response = await fetch(`${QUIZ}/state${host ? "?host" : ""}`, { cache: "no-store" });
    if (!response.ok) throw new Error("The quiz did not load.");
    const next: QuizView = await response.json();
    const received = Date.now();
    // Replies can arrive out of order. An older one must not put an old question back.
    if (offset.current !== null && next.now < latest.current.now) return;
    offset.current = next.now - (sent + received) / 2;
    latest.current = next;
    setView(next);
    setNow(received + offset.current);
  }, [host]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    let misses = 0;
    async function poll() {
      clearTimeout(timer);
      try {
        await refresh();
        misses = 0;
      } catch {
        misses++;
      }
      if (stopped) return;
      setOffline(misses > 2);
      const { phase, question } = latest.current;
      let wait = 1000;
      if (phase === "question" && question) {
        const left = question.closesAt + SETTLE_MS + 50 - (Date.now() + (offset.current ?? 0));
        wait = Math.max(250, Math.min(host ? 1000 : 2500, left));
      }
      timer = setTimeout(poll, wait);
    }
    const onVisible = () => {
      if (document.visibilityState === "visible") poll();
    };
    poll();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh, host]);

  const ticking = view.phase === "question";
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => setNow(Date.now() + (offset.current ?? 0)), 100);
    return () => clearInterval(timer);
  }, [ticking]);

  return { view, now, offline, refresh };
}

const CHANGED = "quiz-saved";

/** A value kept on this phone, so a reload does not lose it. */
export function useSaved(key: string) {
  const value = useSyncExternalStore(
    (notify) => {
      window.addEventListener(CHANGED, notify);
      window.addEventListener("storage", notify);
      return () => {
        window.removeEventListener(CHANGED, notify);
        window.removeEventListener("storage", notify);
      };
    },
    () => localStorage.getItem(key),
    () => null,
  );
  const save = useCallback(
    (next: string | null) => {
      if (next === null) localStorage.removeItem(key);
      else localStorage.setItem(key, next);
      window.dispatchEvent(new Event(CHANGED));
    },
    [key],
  );
  return [value, save] as const;
}
