"use client";

import { useState } from "react";
import { Database, Download, ShieldCheck, Trash2 } from "lucide-react";
import { getDb } from "@/lib/db";

export function SettingsManager() {
  const [confirmClear, setConfirmClear] = useState(false);
  const [message, setMessage] = useState("");

  async function exportData() {
    const db = getDb();
    const data = {
      exportedAt: new Date().toISOString(),
      equipment: await db.equipment.toArray(),
      sessions: await db.sessions.toArray(),
      maintenance: await db.maintenance.toArray(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ilewise-data.json";
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Your data file has been downloaded.");
  }

  async function clearAll() {
    const db = getDb();
    await Promise.all([
      db.equipment.clear(),
      db.sessions.clear(),
      db.maintenance.clear(),
    ]);
    setConfirmClear(false);
    setMessage("All locally stored data has been deleted.");
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 pb-8">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="muted mt-2">
          Control your data and understand how IleWise keeps it private.
        </p>
      </div>

      {message && (
        <div className="rounded-xl bg-[var(--brand-soft)] p-4 text-sm text-[var(--brand-dark)]">
          {message}
        </div>
      )}

      <section className="card">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
            <ShieldCheck size={20} />
          </span>
          <div>
            <h2 className="font-semibold">Private by default</h2>
            <p className="muted mt-1 text-sm">
              No account, no server, and no mandatory personal information.
              Your equipment records, diagnoses, and notes stay in this
              browser on this device. Nothing is sent to an external service.
            </p>
          </div>
        </div>
      </section>

      <section className="card">
        <h2 className="font-semibold">Your data</h2>
        <p className="muted mt-1 text-sm">
          Export a copy for backup, or delete everything from this device.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button onClick={exportData} className="btn-secondary">
            <Download size={16} /> Export data
          </button>
          <button
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            <Trash2 size={16} /> Delete all data
          </button>
        </div>
      </section>

      <section className="card">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
            <Database size={20} />
          </span>
          <div>
            <h2 className="font-semibold">Works offline</h2>
            <p className="muted mt-1 text-sm">
              Once loaded, IleWise can work without an internet connection for
              locally available features. You can install it as an app from
              your browser menu if your device supports PWA installation.
            </p>
          </div>
        </div>
      </section>

      {confirmClear && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="card w-full max-w-sm !p-6">
            <h2 className="text-lg font-semibold">Delete all data?</h2>
            <p className="muted mt-2 text-sm">
              This permanently removes all equipment, sessions, notes, and
              maintenance tasks from this device. It cannot be undone.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setConfirmClear(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={clearAll}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
