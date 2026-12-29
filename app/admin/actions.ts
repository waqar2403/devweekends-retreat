"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { endSession, isAdmin, isAdminPassword, startSession } from "@/lib/auth";
import {
  COLOR_IDS,
  MAX_NAME_LENGTH,
  MAX_TEAMS,
  TEAM_COLORS,
  type ColorId,
  type RetreatState,
  type Team,
} from "@/lib/retreat";
import { STATE_TAG, changeState } from "@/lib/store";

const QUIZ_START = "/activities/rapid-fire-quiz/host";

export type ActionResult = { ok: true; message: string } | { ok: false; message: string };

/** A problem the admin can fix. The message is shown to them as it is. */
class InputError extends Error {}

export async function signIn(_previous: string | null, form: FormData): Promise<string | null> {
  const value = String(form.get("password") ?? "");
  if (!isAdminPassword(value)) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return "That password is not right. Check it and try again.";
  }
  await startSession();
  // Only ever a page of this site: the form decides between these two.
  redirect(form.get("next") === QUIZ_START ? QUIZ_START : "/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin");
}

async function save(change: (state: RetreatState) => string): Promise<ActionResult> {
  if (!(await isAdmin())) {
    return { ok: false, message: "You are signed out. Reload the page and sign in again." };
  }
  try {
    let message = "";
    await changeState((state) => {
      message = change(state);
    });
    updateTag(STATE_TAG);
    return { ok: true, message };
  } catch (error) {
    if (error instanceof InputError) return { ok: false, message: error.message };
    console.error("Saving failed", error);
    return { ok: false, message: "That did not save. Check your connection and try again." };
  }
}

function cleanName(value: unknown, what: string) {
  const name = String(value ?? "").replace(/\s+/g, " ").trim();
  if (!name) throw new InputError(`Enter a ${what} name.`);
  if (name.length > MAX_NAME_LENGTH) {
    throw new InputError(`Keep the name to ${MAX_NAME_LENGTH} characters or fewer.`);
  }
  return name;
}

const pointsText = (points: number) => `${points} ${points === 1 ? "point" : "points"}`;

function findTeam(state: RetreatState, teamId: string) {
  const team = state.teams.find((item) => item.id === teamId);
  if (!team) throw new InputError("That team no longer exists. Reload the page.");
  return team;
}

function takePerson(state: RetreatState, personId: string) {
  for (const team of state.teams) {
    const index = team.people.findIndex((person) => person.id === personId);
    if (index >= 0) return team.people.splice(index, 1)[0];
  }
  throw new InputError("That person is no longer on the list. Reload the page.");
}

export async function changePoints(teamId: string, amount: number) {
  return save((state) => {
    const team = findTeam(state, teamId);
    if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 1000) {
      throw new InputError("Enter a whole number from 1 to 1000.");
    }
    if (team.points + amount < 0) {
      throw new InputError(
        team.points === 0
          ? `${team.name} has no points to take away.`
          : `${team.name} has ${pointsText(team.points)}, so you cannot take away more than that.`,
      );
    }
    team.points += amount;
    return `${team.name} now has ${pointsText(team.points)}`;
  });
}

function checkTeamName(state: RetreatState, value: string, self?: Team) {
  const name = cleanName(value, "team");
  const match = state.teams.find((other) => other !== self && other.name.toLowerCase() === name.toLowerCase());
  if (match) throw new InputError(`Another team is already called ${match.name}.`);
  return name;
}

function checkPersonName(state: RetreatState, value: string, selfId?: string) {
  const name = cleanName(value, "person's");
  for (const team of state.teams) {
    const match = team.people.find(
      (person) => person.id !== selfId && person.name.toLowerCase() === name.toLowerCase(),
    );
    if (match) throw new InputError(`${match.name} is already in ${team.name}.`);
  }
  return name;
}

export async function addTeam(value: string) {
  return save((state) => {
    const color = COLOR_IDS.find((id) => !state.teams.some((team) => team.color === id));
    if (!color) throw new InputError(`There can be ${MAX_TEAMS} teams at most.`);
    const name = checkTeamName(state, value);
    state.teams.push({ id: `team-${crypto.randomUUID().slice(0, 8)}`, name, color, points: 0, people: [] });
    return `${name} added`;
  });
}

/** No two teams share a colour, so taking one that is in use swaps the two teams. */
export async function updateTeam(teamId: string, value: string, color: ColorId) {
  return save((state) => {
    const team = findTeam(state, teamId);
    if (!COLOR_IDS.includes(color)) throw new InputError("Pick one of the colours shown.");
    team.name = checkTeamName(state, value, team);
    const owner = state.teams.find((other) => other !== team && other.color === color);
    if (owner) owner.color = team.color;
    team.color = color;
    return owner
      ? `${team.name} saved. ${owner.name} is now ${TEAM_COLORS[owner.color].label.toLowerCase()}`
      : `${team.name} saved`;
  });
}

/** The people in a deleted team go to the smallest teams, so nobody drops off the list. */
export async function removeTeam(teamId: string) {
  return save((state) => {
    const team = findTeam(state, teamId);
    const others = state.teams.filter((other) => other !== team);
    if (!others.length) throw new InputError("This is the only team. Add another one first.");
    for (const person of team.people) {
      others.reduce((a, b) => (b.people.length < a.people.length ? b : a)).people.push(person);
    }
    state.teams = others;
    return `${team.name} deleted`;
  });
}

export async function addPerson(teamId: string, value: string) {
  return save((state) => {
    const team = findTeam(state, teamId);
    const name = checkPersonName(state, value);
    team.people.push({ id: `person-${crypto.randomUUID().slice(0, 8)}`, name });
    return `${name} added to ${team.name}`;
  });
}

export async function updatePerson(personId: string, value: string, teamId: string) {
  return save((state) => {
    const team = findTeam(state, teamId);
    const name = checkPersonName(state, value, personId);
    const current = team.people.find((person) => person.id === personId);
    if (current) {
      current.name = name;
      return `${name} saved`;
    }
    team.people.push({ ...takePerson(state, personId), name });
    return `${name} is now in ${team.name}`;
  });
}

export async function removePerson(personId: string) {
  return save((state) => `${takePerson(state, personId).name} deleted`);
}
