import Link from "next/link";
import { HomeStats } from "@/components/home-stats";
import {
  Stethoscope,
  Wrench,
  CalendarClock,
  History,
  ArrowRight,
  Zap,
  BatteryCharging,
  Refrigerator,
  Snowflake,
  WashingMachine,
  Droplets,
  ShieldCheck,
  Sparkles,
  Calculator,
} from "lucide-react";

const categories = [
  { label: "Generators", icon: Zap },
  { label: "Inverters & Batteries", icon: BatteryCharging },
  { label: "Refrigerators", icon: Refrigerator },
  { label: "Air Conditioners", icon: Snowflake },
  { label: "Washing Machines", icon: WashingMachine },
  { label: "Water Pumps", icon: Droplets },
];

const quickActions = [
  {
    href: "/diagnose",
    label: "Diagnose a Problem",
    description: "Tell us what is wrong and get guided help.",
    icon: Stethoscope,
    primary: true,
  },
  {
    href: "/equipment",
    label: "Add Equipment",
    description: "Keep records of your appliances in one place.",
    icon: Wrench,
  },
  {
    href: "/maintenance",
    label: "Maintenance",
    description: "See what needs care and when.",
    icon: CalendarClock,
  },
  {
    href: "/history",
    label: "History",
    description: "Review past problems and repairs.",
    icon: History,
  },
  {
    href: "/repair-vs-replace",
    label: "Repair vs Replace",
    description: "Compare repair and replacement costs.",
    icon: Calculator,
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 pb-8">
      <section className="card !bg-[var(--brand)] !text-white">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              <Sparkles size={14} /> AI-powered home intelligence
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
              A smarter way to care for your home.
            </h1>
            <p className="mt-3 text-white/85">
              Understand what is wrong with your appliances, get safe guided
              troubleshooting, and make confident repair decisions.
            </p>
          </div>
          <Link
            href="/diagnose"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[var(--brand-dark)] transition hover:bg-white/90"
          >
            <Stethoscope size={18} /> Diagnose a Problem <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Quick actions</h2>
          <span className="chip">
            <ShieldCheck size={13} /> Local & private
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className={`card group flex items-start gap-4 transition hover:shadow-md ${
                  action.primary ? "!border-[var(--brand)]" : ""
                }`}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                  <Icon size={22} />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">{action.label}</span>
                  <span className="muted mt-1 block text-sm">
                    {action.description}
                  </span>
                </span>
                <ArrowRight
                  size={18}
                  className="muted ml-auto mt-1 shrink-0 transition group-hover:translate-x-1"
                />
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Equipment we understand
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.label}
                href="/diagnose"
                className="card flex items-center gap-3 transition hover:shadow-md"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                  <Icon size={20} />
                </span>
                <span className="text-sm font-medium">{category.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold">Your home at a glance</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <HomeStats />
        </div>
        <p className="muted mt-4 text-xs">
          These numbers will update as you add equipment and complete sessions.
        </p>
      </section>
    </div>
  );
}
