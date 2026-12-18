"use client";

import { useLiveQuery } from "dexie-react-hooks";
import {
  Check,
  ChevronDown,
  ChevronUp,
  History,
  Pencil,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { getDb, type SessionRecord } from "@/lib/db";

export function HistoryManager() {
  const sessions = useLiveQuery(
    () => getDb().sessions.orderBy("createdAt").reverse().toArray(),
    [],
  );
  const [open, setOpen] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<SessionRecord | null>(
    null,
  );

  async function remove(item: SessionRecord) {
    if (item.id) await getDb().sessions.delete(item.id);
    setConfirmDelete(null);
  }

  if (sessions === undefined) {
    return <p className="muted py-10 text-center text-sm">Loading history…</p>;
  }

  if (sessions.length === 0) {
    return (
      <div className="mx-auto w-full max-w-2xl">
        <PageHeading />
        <div className="card py-14 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)]">
            <History size={26} />
          </span>
          <h2 className="mt-4 text-lg font-semibold">No saved sessions yet</h2>
          <p className="muted mx-auto mt-2 max-w-sm text-sm">
            When you finish a diagnosis, save it here to keep notes, record
            repairs, and spot recurring problems.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 pb-8">
      <PageHeading />
      <p className="muted text-sm">
        {sessions.length} saved session{sessions.length === 1 ? "" : "s"} on
        this device.
      </p>
      {sessions.map((session) => (
        <SessionCard
          key={session.id}
          session={session}
          expanded={open === session.id}
          onToggle={() => setOpen(open === session.id ? null : session.id ?? null)}
          onDelete={() => setConfirmDelete(session)}
        />
      ))}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="card w-full max-w-sm !p-6">
            <h2 className="text-lg font-semibold">Delete this session?</h2>
            <p className="muted mt-2 text-sm">
              This removes the saved diagnosis and your notes from this device.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={() => remove(confirmDelete)}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PageHeading() {
  return (
    <div>
      <h1 className="text-3xl font-bold">History</h1>
      <p className="muted mt-2">
        Review past problems, record repairs, and spot recurring issues.
      </p>
    </div>
  );
}

function SessionCard({
  session,
  expanded,
  onToggle,
  onDelete,
}: {
  session: SessionRecord;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [notes, setNotes] = useState(session.notes ?? "");
  const [technicianNotes, setTechnicianNotes] = useState(
    session.technicianNotes ?? "",
  );
  const [cost, setCost] = useState(
    session.repairCost === undefined || session.repairCost === null
      ? ""
      : String(session.repairCost),
  );
  const [saved, setSaved] = useState(false);

  async function saveDetails() {
    await getDb().sessions.update(session.id!, {
      notes,
      technicianNotes,
      repairCost: cost === "" ? null : Number(cost),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  async function toggleRepaired() {
    await getDb().sessions.update(session.id!, {
      repaired: !session.repaired,
      repairedAt: !session.repaired ? new Date().toISOString() : null,
    });
  }

  const date = new Date(session.createdAt).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <section className="card">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <button onClick={onToggle} className="min-w-0 flex-1 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">{session.category}</span>
            {session.repaired && (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                <Check size={13} /> Repaired
              </span>
            )}
          </div>
          <h2 className="mt-2 font-semibold">{session.problem}</h2>
          <p className="muted mt-1 text-xs">{date}</p>
          <p className="muted mt-1 truncate text-xs">
            {session.results.map((r) => r.cause).join(" · ")}
          </p>
        </button>
        <div className="flex shrink-0 gap-2">
          <button onClick={onToggle} className="btn-secondary !px-3 !py-2" aria-label="Toggle details">
            {expanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>
          <button onClick={onDelete} className="btn-secondary !px-3 !py-2 text-red-600" aria-label="Delete session">
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-5 grid gap-5 border-t border-[var(--line)] pt-5">
          <div>
            <h3 className="text-sm font-semibold">Suggested causes</h3>
            <ul className="mt-2 grid gap-2">
              {session.results.map((result) => (
                <li key={result.id} className="rounded-xl bg-[var(--background)] p-3 text-sm">
                  <span className="font-medium">{result.cause}</span>
                  <span className="muted block text-xs">
                    {result.likelihood} cause · {result.escalate}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                <Pencil size={13} className="mr-1 inline" /> Your notes
              </span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="What did you try? What worked?"
                className="input resize-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Technician notes
              </span>
              <textarea
                value={technicianNotes}
                onChange={(e) => setTechnicianNotes(e.target.value)}
                rows={3}
                placeholder="Notes from a technician visit"
                className="input resize-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">
              Repair cost (₦, optional)
            </span>
            <input
              type="number"
              min="0"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="e.g. 25000"
              className="input max-w-xs"
            />
          </label>

          <div className="flex flex-wrap gap-3">
            <button onClick={saveDetails} className="btn-primary">
              {saved ? <><Check size={16} /> Saved</> : "Save notes"}
            </button>
            <button onClick={toggleRepaired} className="btn-secondary">
              {session.repaired ? "Mark as not repaired" : "Mark as repaired"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
