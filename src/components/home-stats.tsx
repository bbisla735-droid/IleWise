"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { CalendarClock, History, Wrench } from "lucide-react";
import { getDb } from "@/lib/db";
import { dueDate } from "@/lib/maintenance";

export function HomeStats() {
  const equipment = useLiveQuery(() => getDb().equipment.toArray(), []);
  const sessions = useLiveQuery(() => getDb().sessions.toArray(), []);
  const tasks = useLiveQuery(() => getDb().maintenance.toArray(), []);

  const dueCount = (tasks ?? []).filter(
    (task) => new Date(dueDate(task)).getTime() <= Date.now(),
  ).length;

  const stats = [
    {
      label: "Equipment records",
      value: equipment?.length ?? 0,
      href: "/equipment",
      link: equipment?.length === 0 ? "Add your first →" : "Manage equipment →",
      icon: Wrench,
    },
    {
      label: "Maintenance due",
      value: dueCount,
      href: "/maintenance",
      link: "View schedule →",
      icon: CalendarClock,
    },
    {
      label: "Saved sessions",
      value: sessions?.length ?? 0,
      href: "/history",
      link: "View history →",
      icon: History,
    },
  ];

  return (
    <>
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="rounded-xl bg-[var(--background)] p-4">
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">{stat.value}</div>
              <Icon size={18} className="text-[var(--brand)]" />
            </div>
            <div className="muted text-sm">{stat.label}</div>
            <Link
              href={stat.href}
              className="mt-2 inline-block text-sm font-semibold text-[var(--brand)]"
            >
              {stat.link}
            </Link>
          </div>
        );
      })}
    </>
  );
}
