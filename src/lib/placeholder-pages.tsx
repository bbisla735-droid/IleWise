import Link from "next/link";
import { ArrowRight, Construction } from "lucide-react";

export function PlaceholderPage({
  title,
  description,
  features,
}: {
  title: string;
  description: string;
  features: string[];
}) {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-8">
      <div>
        <span className="chip">
          <Construction size={13} /> Coming soon
        </span>
        <h1 className="mt-4 text-3xl font-bold">{title}</h1>
        <p className="muted mt-2 max-w-xl">{description}</p>
      </div>

      <section className="card">
        <h2 className="font-semibold">What is planned here</h2>
        <ul className="mt-4 grid gap-3">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-3 text-sm">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--brand)]" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </section>

      <Link href="/diagnose" className="btn-primary w-full sm:w-auto">
        Try Diagnose instead <ArrowRight size={16} />
      </Link>
    </div>
  );
}
