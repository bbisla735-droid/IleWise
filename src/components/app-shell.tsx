"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  Stethoscope,
  Wrench,
  CalendarClock,
  History,
  Settings,
  Calculator,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Home", icon: House },
  { href: "/diagnose", label: "Diagnose", icon: Stethoscope },
  { href: "/equipment", label: "My Equipment", icon: Wrench },
  { href: "/maintenance", label: "Maintenance", icon: CalendarClock },
  { href: "/history", label: "History", icon: History },
  { href: "/repair-vs-replace", label: "Repair vs Replace", icon: Calculator },
  { href: "/settings", label: "Settings", icon: Settings },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen">
      {/* Mobile header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)]/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--brand)] text-white">
            <House size={18} />
          </span>
          IleWise
        </Link>
        <button
          aria-label="Toggle menu"
          onClick={() => setMenuOpen((v) => !v)}
          className="rounded-lg border border-[var(--line)] p-2"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <nav className="sticky top-[57px] z-30 grid gap-1 border-b border-[var(--line)] bg-[var(--surface)] px-4 py-3 lg:hidden">
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                  active
                    ? "bg-[var(--brand-soft)] text-[var(--brand-dark)]"
                    : "text-[var(--ink)] hover:bg-[var(--background)]"
                }`}
              >
                <Icon size={18} /> {item.label}
              </Link>
            );
          })}
        </nav>
      )}

      <div className="mx-auto flex max-w-7xl">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[var(--line)] bg-[var(--surface)] px-4 py-6 lg:flex">
          <Link href="/" className="mb-8 flex items-center gap-2 px-2 text-xl font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] text-white">
              <House size={20} />
            </span>
            IleWise
          </Link>
          <nav className="grid gap-1">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-[var(--brand-soft)] text-[var(--brand-dark)]"
                      : "text-[var(--muted)] hover:bg-[var(--background)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Icon size={19} /> {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto flex items-start gap-2 rounded-xl bg-[var(--brand-soft)] p-3 text-xs text-[var(--brand-dark)]">
            <ShieldCheck size={16} className="mt-0.5 shrink-0" />
            <p>
              Private by design. Your equipment data stays on this device.
            </p>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-7 border-t border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur lg:hidden">
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 py-2 text-[10px] font-medium ${
                active ? "text-[var(--brand)]" : "text-[var(--muted)]"
              }`}
            >
              <Icon size={19} />
              <span className="max-w-full truncate">
                {item.label === "Repair vs Replace" ? "Repair" : item.label.split(" ")[0]}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="h-16 lg:hidden" />
    </div>
  );
}
