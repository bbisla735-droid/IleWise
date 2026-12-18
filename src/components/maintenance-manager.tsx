"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { CalendarClock, Check, Plus, Trash2, Wrench } from "lucide-react";
import { useState } from "react";
import {
  getDb,
  type EquipmentRecord,
  type MaintenanceRecord,
} from "@/lib/db";
import { dueDate, dueLabel, maintenanceGuide } from "@/lib/maintenance";

export function MaintenanceManager() {
  const equipment = useLiveQuery(() => getDb().equipment.toArray(), []);
  const tasks = useLiveQuery(() => getDb().maintenance.toArray(), []);
  const [adding, setAdding] = useState(false);
  const [equipmentId, setEquipmentId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [intervalDays, setIntervalDays] = useState("30");
  const [error, setError] = useState("");

  async function seedFor(item: EquipmentRecord) {
    const existing = (tasks ?? []).filter((t) => t.equipmentId === item.id);
    const templates = maintenanceGuide[item.category];
    for (const template of templates) {
      if (existing.some((t) => t.title === template.title)) continue;
      await getDb().maintenance.add({
        equipmentId: item.id!,
        title: template.title,
        intervalDays: template.intervalDays,
        lastCompleted: null,
        createdAt: new Date().toISOString(),
      });
    }
  }

  async function addCustom() {
    if (!equipmentId || !title.trim()) {
      setError("Choose equipment and enter a task name.");
      return;
    }
    const days = Number(intervalDays);
    if (!Number.isFinite(days) || days < 1) {
      setError("Interval must be at least 1 day.");
      return;
    }
    await getDb().maintenance.add({
      equipmentId,
      title: title.trim(),
      intervalDays: days,
      lastCompleted: null,
      createdAt: new Date().toISOString(),
    });
    setAdding(false);
    setTitle("");
    setError("");
  }

  async function complete(task: MaintenanceRecord) {
    await getDb().maintenance.update(task.id!, {
      lastCompleted: new Date().toISOString(),
    });
  }

  async function remove(id: number) {
    await getDb().maintenance.delete(id);
  }

  const loading = equipment === undefined || tasks === undefined;
  const equipmentList = equipment ?? [];
  const taskList = tasks ?? [];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Maintenance</h1>
          <p className="muted mt-2 max-w-xl">
            Routine care based on equipment type. Tasks are suggestions —
            always follow your manufacturer&apos;s guidance.
          </p>
        </div>
        <button
          onClick={() => setAdding(true)}
          disabled={equipmentList.length === 0}
          className="btn-primary w-full sm:w-auto disabled:opacity-50"
        >
          <Plus size={17} /> Add Task
        </button>
      </div>

      {loading ? (
        <p className="muted py-10 text-center text-sm">Loading tasks…</p>
      ) : equipmentList.length === 0 ? (
        <div className="card py-14 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)]">
            <CalendarClock size={26} />
          </span>
          <h2 className="mt-4 text-lg font-semibold">
            Add equipment first
          </h2>
          <p className="muted mx-auto mt-2 max-w-sm text-sm">
            Maintenance tasks are created from the equipment you add in My
            Equipment.
          </p>
        </div>
      ) : (
        <>
          {equipmentList.map((item) => {
            const itemTasks = taskList.filter((t) => t.equipmentId === item.id);
            return (
              <section key={item.id} className="card">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                    <Wrench size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold">{item.name}</h2>
                    <p className="muted text-xs">{item.category}</p>
                  </div>
                  {!itemTasks.some((t) =>
                    maintenanceGuide[item.category].some(
                      (g) => g.title === t.title,
                    ),
                  ) && (
                    <button
                      onClick={() => seedFor(item)}
                      className="btn-secondary !py-2 text-sm"
                    >
                      Add suggested tasks
                    </button>
                  )}
                </div>

                {itemTasks.length === 0 ? (
                  <p className="muted mt-4 text-sm">
                    No tasks yet. Add the suggested tasks for this equipment or
                    create your own.
                  </p>
                ) : (
                  <ul className="mt-4 grid gap-2">
                    {itemTasks.map((task) => {
                      const due = dueDate(task);
                      const overdue = dueLabel(due).startsWith("Overdue");
                      return (
                        <li
                          key={task.id}
                          className="flex flex-col gap-3 rounded-xl border border-[var(--line)] p-3 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium">{task.title}</p>
                            <p className={`text-xs ${overdue ? "text-red-600" : "muted"}`}>
                              {dueLabel(due)} · every {task.intervalDays} days
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => complete(task)}
                              className="btn-secondary !px-3 !py-2 text-xs"
                            >
                              <Check size={14} /> Mark done
                            </button>
                            <button
                              onClick={() => remove(task.id!)}
                              className="rounded-xl border border-[var(--line)] p-2 text-[var(--muted)] hover:bg-[var(--background)]"
                              aria-label="Delete task"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </>
      )}

      {adding && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="card w-full max-w-md !p-6">
            <h2 className="text-lg font-semibold">Add maintenance task</h2>
            <div className="mt-5 grid gap-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Equipment</span>
                <select
                  value={equipmentId ?? ""}
                  onChange={(e) => setEquipmentId(Number(e.target.value))}
                  className="input"
                >
                  <option value="">Choose equipment</option>
                  {equipmentList.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Task name</span>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Clean the filter"
                  className="input"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">
                  Repeat every (days)
                </span>
                <input
                  type="number"
                  min="1"
                  value={intervalDays}
                  onChange={(e) => setIntervalDays(e.target.value)}
                  className="input"
                />
              </label>
            </div>
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-6 flex gap-3">
              <button onClick={() => setAdding(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={addCustom} className="btn-primary flex-1">
                Add task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
