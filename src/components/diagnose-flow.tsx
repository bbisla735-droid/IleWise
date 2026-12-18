"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  Box,
  Check,
  Droplets,
  Refrigerator,
  RotateCcw,
  ShieldAlert,
  Snowflake,
  Sparkles,
  Stethoscope,
  WashingMachine,
  Zap,
} from "lucide-react";
import { equipmentCategories, getDb, type EquipmentCategory } from "@/lib/db";
import { diagnose, getQuestions } from "@/lib/diagnosis";

const categoryIcons: Record<EquipmentCategory, typeof Zap> = {
  Generator: Zap,
  "Inverter & Battery": BatteryCharging,
  "Refrigerator / Freezer": Refrigerator,
  "Air Conditioner": Snowflake,
  "Washing Machine": WashingMachine,
  "Water Pump": Droplets,
  Other: Box,
};

const steps = ["Equipment", "Problem", "Questions", "Guidance"];

export function DiagnoseFlow() {
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<EquipmentCategory | null>(null);
  const [problem, setProblem] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const questions = useMemo(
    () => (category ? getQuestions(category) : []),
    [category],
  );
  const results = useMemo(
    () => (category ? diagnose(category, problem, answers) : []),
    [category, problem, answers],
  );

  function reset() {
    setStep(0);
    setCategory(null);
    setProblem("");
    setAnswers({});
    setSaved(false);
  }

  async function saveSession() {
    if (!category) return;
    await getDb().sessions.add({
      category,
      problem,
      answers,
      results,
      createdAt: new Date().toISOString(),
      notes: "",
      technicianNotes: "",
      repairCost: null,
      repaired: false,
      repairedAt: null,
    });
    setSaved(true);
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="chip">
            <Stethoscope size={13} /> Guided troubleshooting
          </span>
          <h1 className="mt-4 text-3xl font-bold">Diagnose a Problem</h1>
          <p className="muted mt-2 max-w-xl">
            Tell us what is happening in ordinary words. We will suggest
            possible causes and safe checks to try.
          </p>
        </div>
        {step > 0 && (
          <button onClick={reset} className="btn-secondary w-full sm:w-auto">
            <RotateCcw size={16} /> Start over
          </button>
        )}
      </div>

      <ol className="flex gap-1.5">
        {steps.map((label, i) => (
          <li
            key={label}
            className={`h-1.5 flex-1 rounded-full ${
              i <= step ? "bg-[var(--brand)]" : "bg-[var(--line)]"
            }`}
            title={label}
          />
        ))}
      </ol>

      {step === 0 && (
        <section className="card">
          <h2 className="text-lg font-semibold">
            What equipment has the problem?
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {equipmentCategories.map((item) => {
              const Icon = categoryIcons[item];
              return (
                <button
                  key={item}
                  onClick={() => {
                    setCategory(item);
                    setStep(1);
                  }}
                  className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-4 text-left transition hover:border-[var(--brand)] hover:bg-[var(--brand-soft)]"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                    <Icon size={20} />
                  </span>
                  <span className="text-sm font-medium">{item}</span>
                  <ArrowRight size={16} className="muted ml-auto" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="card">
          <h2 className="text-lg font-semibold">Describe the problem</h2>
          <p className="muted mt-1 text-sm">
            For example: “My refrigerator is running, but it isn’t getting
            cold.”
          </p>
          <textarea
            autoFocus
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            rows={5}
            placeholder="What did you notice? When did it start? Any sounds, smells, or lights?"
            className="input mt-4 resize-none"
          />
          <div className="mt-5 flex gap-3">
            <button
              onClick={() => setStep(0)}
              className="btn-secondary flex-1 sm:flex-none"
            >
              <ArrowLeft size={16} /> Back
            </button>
            <button
              onClick={() => setStep(2)}
              disabled={!problem.trim()}
              className="btn-primary flex-1 sm:flex-none disabled:opacity-50"
            >
              Continue <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="card">
          <h2 className="text-lg font-semibold">A few quick questions</h2>
          <p className="muted mt-1 text-sm">
            These help us narrow down what might be happening.
          </p>
          <div className="mt-5 grid gap-5">
            {questions.map((question) => (
              <div key={question.id}>
                <p className="text-sm font-medium">{question.prompt}</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {question.options.map((option) => (
                    <button
                      key={option}
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [question.id]: option,
                        }))
                      }
                      className={`rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                        answers[question.id] === option
                          ? "border-[var(--brand)] bg-[var(--brand-soft)] font-semibold text-[var(--brand-dark)]"
                          : "border-[var(--line)] hover:bg-[var(--background)]"
                      }`}
                    >
                      {answers[question.id] === option && (
                        <Check size={14} className="mr-1 inline" />
                      )}
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex gap-3">
            <button onClick={() => setStep(1)} className="btn-secondary flex-1 sm:flex-none">
              <ArrowLeft size={16} /> Back
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={Object.keys(answers).length < questions.length}
              className="btn-primary flex-1 sm:flex-none disabled:opacity-50"
            >
              See guidance <Sparkles size={16} />
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <>
          <section className="rounded-2xl border border-amber-300 bg-[var(--warn-soft)] p-4 text-sm text-amber-900">
            <div className="flex items-start gap-3">
              <ShieldAlert size={20} className="mt-0.5 shrink-0 text-[var(--warn)]" />
              <div>
                <p className="font-semibold">Safety first</p>
                <p className="mt-1">
                  These are <strong>possible causes</strong>, not a confirmed
                  diagnosis. Stop if a check feels unsafe. Never open casing,
                  touch live electrical parts, work on gas or refrigerant, or
                  bypass a safety device. When in doubt, use a qualified
                  professional.
                </p>
              </div>
            </div>
          </section>

          <section className="card !p-4">
            <p className="muted text-sm">
              <span className="font-semibold text-[var(--ink)]">Equipment:</span>{" "}
              {category}
            </p>
            <p className="muted mt-1 text-sm">
              <span className="font-semibold text-[var(--ink)]">Reported:</span>{" "}
              {problem}
            </p>
          </section>

          {results.map((result, index) => (
            <section key={result.id} className="card space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">
                  {result.likelihood === "more likely"
                    ? "More likely"
                    : "Possible"}
                </span>
                <h2 className="text-lg font-semibold">
                  {index + 1}. {result.cause}
                </h2>
              </div>
              <div>
                <h3 className="text-sm font-semibold">Why this is possible</h3>
                <p className="muted mt-1 text-sm">{result.reasoning}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold">Checks you can do safely</h3>
                <ol className="mt-2 grid gap-2">
                  {result.steps.map((s, i) => (
                    <li key={s} className="flex gap-3 text-sm">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand-dark)]">
                        {i + 1}
                      </span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="rounded-xl bg-[var(--background)] p-3 text-sm">
                <span className="font-semibold">Expected result: </span>
                {result.expected}
              </div>
              {result.safety && (
                <div className="rounded-xl border border-amber-200 bg-[var(--warn-soft)] p-3 text-sm text-amber-900">
                  <span className="font-semibold">Safety note: </span>
                  {result.safety}
                </div>
              )}
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">
                <span className="font-semibold">Get professional help if: </span>
                {result.escalate}
              </div>
            </section>
          ))}

          <section className="card">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold">Save this session?</h2>
                <p className="muted mt-1 text-sm">
                  Stored only on this device so you can review it in History
                  later.
                </p>
              </div>
              <button
                onClick={saveSession}
                disabled={saved}
                className="btn-primary w-full sm:w-auto disabled:opacity-60"
              >
                {saved ? (
                  <>
                    <Check size={16} /> Saved
                  </>
                ) : (
                  "Save to History"
                )}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
