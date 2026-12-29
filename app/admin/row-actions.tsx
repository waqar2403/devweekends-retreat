"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { ActionResult } from "./actions";
import { useSave } from "./use-save";

/** The edit and delete buttons at the end of a row, with the dialog each one opens. */
export function RowActions({
  name,
  deleteNote,
  onDelete,
  form,
}: {
  name: string;
  deleteNote: string;
  onDelete: () => Promise<ActionResult>;
  /** Renders the edit form. It calls `close` once the change is saved. */
  form: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState<"edit" | "delete" | null>(null);
  const { saving, save } = useSave();
  const close = () => setOpen(null);
  return (
    <div className="flex shrink-0">
      <Button variant="ghost" size="icon" aria-label={`Edit ${name}`} title="Edit" onClick={() => setOpen("edit")}>
        <PencilIcon aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Delete ${name}`}
        title="Delete"
        disabled={saving}
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => setOpen("delete")}
      >
        <Trash2Icon aria-hidden="true" />
      </Button>

      <Dialog open={open === "edit"} onOpenChange={(next) => !next && close()}>
        <DialogContent className="paper">
          <DialogTitle>Edit {name}</DialogTitle>
          {form(close)}
        </DialogContent>
      </Dialog>

      <AlertDialog open={open === "delete"} onOpenChange={(next) => !next && close()}>
        <AlertDialogContent className="paper">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
            <AlertDialogDescription>{deleteNote}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                close();
                save(onDelete);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** Cancel and Save, for the bottom of a form in a dialog. */
export function EditButtons({ disabled, label = "Save" }: { disabled: boolean; label?: string }) {
  return (
    <div className="flex justify-end gap-3">
      <DialogClose render={<Button variant="outline" className="border-input" />}>Cancel</DialogClose>
      <Button type="submit" disabled={disabled}>
        {label}
      </Button>
    </div>
  );
}
