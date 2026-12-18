import type { EquipmentCategory, MaintenanceRecord } from "./db";

export type MaintenanceTask = {
  title: string;
  intervalDays: number;
  note: string;
};

export const maintenanceGuide: Record<EquipmentCategory, MaintenanceTask[]> = {
  Generator: [
    {
      title: "Check fuel level and condition",
      intervalDays: 7,
      note: "Use fresh fuel. Do not refuel while the engine is hot or running.",
    },
    {
      title: "Run the generator under light load",
      intervalDays: 14,
      note: "Run outdoors in a well-ventilated area. Never run indoors.",
    },
    {
      title: "Inspect battery and terminal condition (visual only)",
      intervalDays: 90,
      note: "Look for corrosion or swelling. Do not touch exposed terminals.",
    },
  ],
  "Inverter & Battery": [
    {
      title: "Check battery case and terminals (visual only)",
      intervalDays: 30,
      note: "Look for swelling, leaking, or corrosion. Do not touch exposed parts.",
    },
    {
      title: "Confirm backup time is normal",
      intervalDays: 30,
      note: "Note how long the inverter lasts on a full charge.",
    },
    {
      title: "Keep the inverter area clean and dry",
      intervalDays: 90,
      note: "Dust and moisture can reduce reliability.",
    },
  ],
  "Refrigerator / Freezer": [
    {
      title: "Clean door seals and check the door closes fully",
      intervalDays: 30,
      note: "Switch off at the socket before cleaning.",
    },
    {
      title: "Keep air vents clear of food",
      intervalDays: 30,
      note: "Cold air must circulate freely.",
    },
    {
      title: "Defrost if ice build-up is excessive",
      intervalDays: 180,
      note: "Follow the manufacturer's instructions. Do not use sharp tools.",
    },
  ],
  "Air Conditioner": [
    {
      title: "Clean the air filter",
      intervalDays: 30,
      note: "Switch off at the socket first. Let the filter dry fully before refitting.",
    },
    {
      title: "Check the drain area for visible blockage",
      intervalDays: 90,
      note: "Do not disassemble the unit.",
    },
    {
      title: "Clear space around the outdoor unit",
      intervalDays: 90,
      note: "Keep leaves and debris away from the unit.",
    },
  ],
  "Washing Machine": [
    {
      title: "Wipe the door seal and check pockets before washes",
      intervalDays: 30,
      note: "Coins and keys can damage the drum and seal.",
    },
    {
      title: "Visually check the drain area",
      intervalDays: 90,
      note: "Switch off and unplug before inspecting the filter area.",
    },
    {
      title: "Run an empty maintenance cycle if the manual allows",
      intervalDays: 180,
      note: "Only follow the instructions for your specific model.",
    },
  ],
  "Water Pump": [
    {
      title: "Check the water source level and intake area",
      intervalDays: 14,
      note: "Switch the pump off before inspecting the source.",
    },
    {
      title: "Listen for unusual noise during normal operation",
      intervalDays: 30,
      note: "Stop the pump if you hear grinding or rattling.",
    },
    {
      title: "Check the pump area is dry and clear",
      intervalDays: 90,
      note: "Keep electrical connections dry and away from standing water.",
    },
  ],
  Other: [
    {
      title: "Visual inspection for damage or loose parts",
      intervalDays: 90,
      note: "Switch off at the socket before inspecting.",
    },
    {
      title: "Confirm normal operation",
      intervalDays: 90,
      note: "Note any new sounds, smells, or changes in performance.",
    },
  ],
};

export function dueDate(record: MaintenanceRecord): string {
  const base = record.lastCompleted ?? record.createdAt;
  return new Date(
    new Date(base).getTime() + record.intervalDays * 24 * 60 * 60 * 1000,
  ).toISOString();
}

export function daysUntil(date: string): number {
  return Math.ceil(
    (new Date(date).getTime() - Date.now()) / (24 * 60 * 60 * 1000),
  );
}

export function dueLabel(date: string): string {
  const days = daysUntil(date);
  if (days < 0) return `Overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}
