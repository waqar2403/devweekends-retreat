"use client";

import { CheckIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { Cursor } from "@/components/cursor";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COLOR_IDS, MAX_NAME_LENGTH, MAX_TEAMS, TEAM_COLORS, type Team } from "@/lib/retreat";
import { addPerson, addTeam, removeTeam, updateTeam } from "./actions";
import { EditButtons, RowActions } from "./row-actions";
import { useSave } from "./use-save";

const peopleText = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;

export function TeamsPanel({ teams }: { teams: Team[] }) {
  return (
    <div className="paper rounded-2xl border-3 border-ink bg-background">
      {teams.length < MAX_TEAMS ? (
        <AddTeamForm />
      ) : (
        <p className="p-4 text-muted-foreground sm:p-6">
          {MAX_TEAMS} teams is the most there can be. Delete one to add another.
        </p>
      )}
      <ul className="divide-y border-t px-4 sm:px-6">
        {teams.map((team) => (
          <li
            key={team.id}
            className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 py-4 sm:grid-cols-[auto_1fr_auto_auto]"
          >
            <Cursor color={TEAM_COLORS[team.color].hex} rotate={20} className="size-9" />
            <div className="min-w-0 leading-snug">
              <h2 className="text-lg font-medium wrap-anywhere">{team.name}</h2>
              <p className="text-muted-foreground wrap-anywhere">
                {peopleText(team.people.length)}
                {team.people.length > 0 && `: ${team.people.map((person) => person.name).join(", ")}`}
              </p>
            </div>
            {/* On phones this sits under the names, so its label always fits. */}
            <div className="col-start-2 row-start-2 sm:col-start-3 sm:row-start-1">
              <AddMember team={team} />
            </div>
            <RowActions
              name={team.name}
              deleteNote={deleteNote(team)}
              onDelete={() => removeTeam(team.id)}
              form={(close) => <EditTeamForm team={team} teams={teams} onSaved={close} />}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function AddMember({ team }: { team: Team }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="outline"
        className="border-input"
        aria-label={`Add member to ${team.name}`}
        onClick={() => setOpen(true)}
      >
        <PlusIcon aria-hidden="true" />
        Add member
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="paper">
          <DialogTitle>Add a member to {team.name}</DialogTitle>
          <AddMemberForm team={team} onSaved={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

function AddMemberForm({ team, onSaved }: { team: Team; onSaved: () => void }) {
  const [name, setName] = useState("");
  const { saving, save } = useSave();
  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) save(() => addPerson(team.id, name), onSaved);
      }}
    >
      <div>
        <Label htmlFor="member-name">Name</Label>
        <Input
          id="member-name"
          placeholder="Full name"
          autoComplete="off"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          onChange={(event) => setName(event.target.value)}
          className="mt-2"
        />
      </div>
      <EditButtons disabled={saving || !name.trim()} label="Add" />
    </form>
  );
}

function deleteNote({ people, points }: Team) {
  const lines = [];
  if (people.length > 0) lines.push(`Its ${peopleText(people.length)} will be shared between the other teams.`);
  if (points > 0) lines.push(`Its ${points} ${points === 1 ? "point" : "points"} will be lost.`);
  return lines.join(" ") || "Nobody is in this team, and it has no points.";
}

function AddTeamForm() {
  const [name, setName] = useState("");
  const { saving, save } = useSave();
  return (
    <form
      className="flex items-end gap-3 p-4 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) save(() => addTeam(name), () => setName(""));
      }}
    >
      <div className="min-w-0 flex-1">
        <Label htmlFor="new-team">New team</Label>
        <Input
          id="new-team"
          placeholder="Team name"
          autoComplete="off"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          onChange={(event) => setName(event.target.value)}
          className="mt-2"
        />
      </div>
      <Button type="submit" disabled={saving || !name.trim()}>
        <PlusIcon aria-hidden="true" />
        Add
      </Button>
    </form>
  );
}

function EditTeamForm({ team, teams, onSaved }: { team: Team; teams: Team[]; onSaved: () => void }) {
  const [name, setName] = useState(team.name);
  const [color, setColor] = useState(team.color);
  const { saving, save } = useSave();
  const changed = name.trim() !== team.name || color !== team.color;
  const owner = teams.find((other) => other.id !== team.id && other.color === color);
  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (changed && name.trim()) save(() => updateTeam(team.id, name, color), onSaved);
      }}
    >
      <div>
        <Label htmlFor="team-name">Name</Label>
        <Input
          id="team-name"
          autoComplete="off"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          onChange={(event) => setName(event.target.value)}
          className="mt-2"
        />
      </div>
      <fieldset>
        <legend className="text-sm leading-none font-medium">Colour</legend>
        <div className="-mx-1.5 mt-1 grid grid-cols-4 sm:grid-cols-8">
          {COLOR_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === color}
              aria-label={TEAM_COLORS[id].label}
              title={TEAM_COLORS[id].label}
              onClick={() => setColor(id)}
              className="flex h-12 items-center justify-center rounded-lg transition-transform duration-150 ease-out-strong focus-visible:outline-3 active:scale-95"
            >
              <span
                className="flex size-9 items-center justify-center rounded-lg border-2 border-ink"
                style={{ backgroundColor: TEAM_COLORS[id].hex }}
              >
                {id === color && <CheckIcon aria-hidden="true" className="size-5" strokeWidth={3} />}
              </span>
            </button>
          ))}
        </div>
        <p role="status" className="mt-1 min-h-6 text-muted-foreground">
          {owner && `${owner.name} has this colour, so the two teams will swap.`}
        </p>
      </fieldset>
      <EditButtons disabled={saving || !changed || !name.trim()} />
    </form>
  );
}
