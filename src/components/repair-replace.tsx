"use client";

import { Calculator, Info } from "lucide-react";
import { useState } from "react";

type Condition = "Good" | "Fair" | "Poor";

export function RepairReplace() {
  const [age, setAge] = useState("");
  const [repairCost, setRepairCost] = useState("");
  const [replacementCost, setReplacementCost] = useState("");
  const [previousCost, setPreviousCost] = useState("");
  const [condition, setCondition] = useState<Condition>("Fair");

  const ageNum = Number(age);
  const repair = Number(repairCost);
  const replacement = Number(replacementCost);
  const previous = Number(previousCost) || 0;

  const valid =
    age !== "" &&
    repairCost !== "" &&
    replacementCost !== "" &&
    Number.isFinite(ageNum) &&
    Number.isFinite(repair) &&
    Number.isFinite(replacement) &&
    ageNum >= 0 &&
    repair >= 0 &&
    replacement > 0;

  const totalInvested = valid ? repair + previous : 0;
  const ratio = valid ? totalInvested / replacement : 0;
  const shortTermFavoursRepair = valid && repair < replacement * 0.5;
  const guide =
    !valid
      ? null
      : ratio >= 0.6
        ? "You have already spent a large share of the replacement cost. Compare the remaining useful life before spending more."
        : shortTermFavoursRepair
          ? "The quoted repair is well below the replacement cost. If the equipment is otherwise in good condition, a repair may be worth considering."
          : "The quoted repair is a substantial part of the replacement cost. A replacement may give better long-term value.";

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <div>
        <span className="chip">
          <Calculator size={13} /> Decision support
        </span>
        <h1 className="mt-4 text-3xl font-bold">Repair vs Replace</h1>
        <p className="muted mt-2 max-w-xl">
          Compare the numbers honestly. This tool does not guarantee an
          outcome — it helps you see the trade-offs before deciding.
        </p>
      </div>

      <section className="card">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Equipment age (years)">
            <input
              type="number"
              min="0"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="e.g. 5"
              className="input"
            />
          </Field>
          <Field label="Equipment condition">
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as Condition)}
              className="input"
            >
              <option>Good</option>
              <option>Fair</option>
              <option>Poor</option>
            </select>
          </Field>
          <Field label="Estimated repair cost (₦)">
            <input
              type="number"
              min="0"
              value={repairCost}
              onChange={(e) => setRepairCost(e.target.value)}
              placeholder="e.g. 25000"
              className="input"
            />
          </Field>
          <Field label="Replacement cost (₦)">
            <input
              type="number"
              min="0"
              value={replacementCost}
              onChange={(e) => setReplacementCost(e.target.value)}
              placeholder="e.g. 180000"
              className="input"
            />
          </Field>
          <Field label="Previous repair expenses (₦)">
            <input
              type="number"
              min="0"
              value={previousCost}
              onChange={(e) => setPreviousCost(e.target.value)}
              placeholder="e.g. 15000"
              className="input"
            />
          </Field>
        </div>

        {valid && (
          <div className="mt-6 grid gap-4 border-t border-[var(--line)] pt-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Quoted repair" value={formatNaira(repair)} />
              <Stat label="Replacement" value={formatNaira(replacement)} />
              <Stat label="Total spent + repair" value={formatNaira(totalInvested)} />
            </div>
            <div className="rounded-xl bg-[var(--background)] p-4">
              <p className="text-sm font-semibold">
                Repair + past spend is {Math.round(ratio * 100)}% of a new unit
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--line)]">
                <div
                  className="h-full rounded-full bg-[var(--brand)]"
                  style={{ width: `${Math.min(ratio * 100, 100)}%` }}
                />
              </div>
            </div>
            <div className="rounded-xl border border-[var(--line)] p-4 text-sm">
              <p className="font-semibold">What the numbers suggest</p>
              <p className="muted mt-1">{guide}</p>
              <p className="muted mt-2 text-xs">
                Also consider: age ({ageNum} years), condition ({condition.toLowerCase()}),
                warranty, energy use, and how long you plan to keep the
                equipment.
              </p>
            </div>
          </div>
        )}
      </section>

      <div className="flex items-start gap-3 rounded-xl bg-[var(--brand-soft)] p-4 text-sm text-[var(--brand-dark)]">
        <Info size={18} className="mt-0.5 shrink-0" />
        <p>
          Get a written quote from a qualified technician before deciding. Do
          not use this tool to justify unsafe repairs or to ignore a safety
          warning.
        </p>
      </div>
    </div>
  );
}

function formatNaira(value: number) {
  return `₦${value.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--line)] p-4">
      <p className="muted text-xs">{label}</p>
      <p className="mt-1 text-lg font-bold">{value}</p>
    </div>
  );
}
