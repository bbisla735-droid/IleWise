"use client";

import { useLiveQuery } from "dexie-react-hooks";
import {
  BatteryCharging,
  Droplets,
  Pencil,
  Plus,
  Refrigerator,
  Search,
  Snowflake,
  Trash2,
  WashingMachine,
  Wrench,
  X,
  Zap,
  Box,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  emptyEquipment,
  equipmentCategories,
  getDb,
  type EquipmentCategory,
  type EquipmentRecord,
} from "@/lib/db";

const categoryIcons: Record<EquipmentCategory, typeof Wrench> = {
  Generator: Zap,
  "Inverter & Battery": BatteryCharging,
  "Refrigerator / Freezer": Refrigerator,
  "Air Conditioner": Snowflake,
  "Washing Machine": WashingMachine,
  "Water Pump": Droplets,
  Other: Box,
};

export function EquipmentManager() {
  const equipment = useLiveQuery(() => getDb().equipment.toArray(), []);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | EquipmentCategory>("All");
  const [editing, setEditing] = useState<EquipmentRecord | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<EquipmentRecord | null>(
    null,
  );
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    if (!equipment) return [];
    return equipment.filter((item) => {
      const matchesCategory = filter === "All" || item.category === filter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.manufacturer.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [equipment, filter, search]);

  function openAdd() {
    setEditing(emptyEquipment());
    setError("");
    setFormOpen(true);
  }

  function openEdit(item: EquipmentRecord) {
    setEditing({ ...item });
    setError("");
    setFormOpen(true);
  }

  async function saveItem(item: EquipmentRecord) {
    if (!item.name.trim()) {
      setError("Please enter an equipment name.");
      return;
    }
    const now = new Date().toISOString();
    const record = { ...item, name: item.name.trim(), updatedAt: now };
    if (record.id) {
      await getDb().equipment.update(record.id, record);
    } else {
      await getDb().equipment.add({ ...record, createdAt: now });
    }
    setFormOpen(false);
    setEditing(null);
  }

  async function deleteItem(item: EquipmentRecord) {
    if (item.id) await getDb().equipment.delete(item.id);
    setConfirmDelete(null);
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Equipment</h1>
          <p className="muted mt-2 max-w-xl">
            Keep a private record of your household equipment. Everything is
            stored on this device.
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary w-full sm:w-auto">
          <Plus size={18} /> Add Equipment
        </button>
      </div>

      <div className="card !p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <Search
              size={17}
              className="muted absolute left-3 top-1/2 -translate-y-1/2"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, manufacturer, or model"
              className="w-full rounded-xl border border-[var(--line)] bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-[var(--brand)]"
            />
          </label>
          <select
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as "All" | EquipmentCategory)
            }
            className="rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--brand)]"
          >
            <option value="All">All categories</option>
            {equipmentCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {equipment === undefined ? (
        <p className="muted py-10 text-center text-sm">Loading equipment…</p>
      ) : equipment.length === 0 ? (
        <div className="card py-14 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand)]">
            <Wrench size={26} />
          </span>
          <h2 className="mt-4 text-lg font-semibold">No equipment yet</h2>
          <p className="muted mx-auto mt-2 max-w-sm text-sm">
            Add your first appliance to start keeping track of its details,
            maintenance, and repairs.
          </p>
          <button onClick={openAdd} className="btn-primary mt-5">
            <Plus size={17} /> Add your first equipment
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card py-10 text-center">
          <p className="muted text-sm">No equipment matches your search.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const Icon = categoryIcons[item.category] ?? Wrench;
            return (
              <div key={item.id} className="card flex flex-col">
                <div className="flex items-start gap-3">
                  {item.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.photo}
                      alt={item.name}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                      <Icon size={22} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-semibold">{item.name}</h2>
                    <p className="muted truncate text-xs">{item.category}</p>
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                  <div>
                    <dt className="muted">Manufacturer</dt>
                    <dd className="truncate font-medium">
                      {item.manufacturer || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="muted">Model</dt>
                    <dd className="truncate font-medium">
                      {item.model || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="muted">Purchased</dt>
                    <dd className="font-medium">
                      {item.purchaseDate || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="muted">Warranty until</dt>
                    <dd className="font-medium">
                      {item.warrantyUntil || "—"}
                    </dd>
                  </div>
                </dl>
                {item.notes && (
                  <p className="muted mt-3 line-clamp-2 text-xs">
                    {item.notes}
                  </p>
                )}
                <div className="mt-4 flex gap-2 border-t border-[var(--line)] pt-3">
                  <button
                    onClick={() => openEdit(item)}
                    className="btn-secondary flex-1 !py-2"
                  >
                    <Pencil size={15} /> Edit
                  </button>
                  <button
                    onClick={() => setConfirmDelete(item)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {formOpen && editing && (
        <EquipmentForm
          initial={editing}
          onCancel={() => setFormOpen(false)}
          onSave={saveItem}
          error={error}
          setError={setError}
        />
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="card w-full max-w-sm !p-6">
            <h2 className="text-lg font-semibold">Delete equipment?</h2>
            <p className="muted mt-2 text-sm">
              This will permanently remove “{confirmDelete.name}” from this
              device. This cannot be undone.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteItem(confirmDelete)}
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

function EquipmentForm({
  initial,
  onCancel,
  onSave,
  error,
  setError,
}: {
  initial: EquipmentRecord;
  onCancel: () => void;
  onSave: (item: EquipmentRecord) => Promise<void>;
  error: string;
  setError: (value: string) => void;
}) {
  const [form, setForm] = useState<EquipmentRecord>({ ...initial });
  const [saving, setSaving] = useState(false);

  function update<K extends keyof EquipmentRecord>(
    key: K,
    value: EquipmentRecord[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  }

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError("Photo is too large. Please choose an image under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update("photo", String(reader.result));
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="card max-h-[90vh] w-full max-w-lg !p-6 overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {form.id ? "Edit Equipment" : "Add Equipment"}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="rounded-lg p-1 hover:bg-[var(--background)]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 grid gap-4">
          <Field label="Equipment name" required>
            <input
              autoFocus
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Living room fridge"
              className="input"
            />
          </Field>

          <Field label="Category">
            <select
              value={form.category}
              onChange={(e) =>
                update("category", e.target.value as EquipmentCategory)
              }
              className="input"
            >
              {equipmentCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Manufacturer">
              <input
                value={form.manufacturer}
                onChange={(e) => update("manufacturer", e.target.value)}
                placeholder="e.g. LG"
                className="input"
              />
            </Field>
            <Field label="Model">
              <input
                value={form.model}
                onChange={(e) => update("model", e.target.value)}
                placeholder="e.g. GL-B199"
                className="input"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Purchase date">
              <input
                type="date"
                value={form.purchaseDate}
                onChange={(e) => update("purchaseDate", e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Warranty until">
              <input
                type="date"
                value={form.warrantyUntil}
                onChange={(e) => update("warrantyUntil", e.target.value)}
                className="input"
              />
            </Field>
          </div>

          <Field label="Notes">
            <textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              rows={3}
              placeholder="Anything useful to remember"
              className="input resize-none"
            />
          </Field>

          <Field label="Photo (optional, under 2 MB)">
            <input
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--brand-soft)] file:px-3 file:py-2 file:font-medium file:text-[var(--brand-dark)]"
            />
            {form.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.photo}
                alt="Preview"
                className="mt-3 h-24 w-24 rounded-xl object-cover"
              />
            )}
          </Field>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onCancel} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? "Saving…" : form.id ? "Save Changes" : "Add Equipment"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}
