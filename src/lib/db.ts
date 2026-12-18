import Dexie, { type EntityTable } from "dexie";

export type EquipmentCategory =
  | "Generator"
  | "Inverter & Battery"
  | "Refrigerator / Freezer"
  | "Air Conditioner"
  | "Washing Machine"
  | "Water Pump"
  | "Other";

export type DiagnosisResult = {
  id: string;
  cause: string;
  likelihood: "possible" | "more likely";
  reasoning: string;
  steps: string[];
  expected: string;
  escalate: string;
  safety?: string;
};

export type SessionRecord = {
  id?: number;
  category: EquipmentCategory;
  problem: string;
  answers: Record<string, string>;
  results: DiagnosisResult[];
  createdAt: string;
  notes?: string;
  technicianNotes?: string;
  repairCost?: number | null;
  repaired?: boolean;
  repairedAt?: string | null;
};

export type MaintenanceRecord = {
  id?: number;
  equipmentId: number;
  title: string;
  intervalDays: number;
  lastCompleted: string | null;
  createdAt: string;
};

export type EquipmentRecord = {
  id?: number;
  name: string;
  category: EquipmentCategory;
  manufacturer: string;
  model: string;
  purchaseDate: string;
  warrantyUntil: string;
  notes: string;
  photo: string | null;
  createdAt: string;
  updatedAt: string;
};

class IleWiseDB extends Dexie {
  equipment!: EntityTable<EquipmentRecord, "id">;
  sessions!: EntityTable<SessionRecord, "id">;
  maintenance!: EntityTable<MaintenanceRecord, "id">;

  constructor() {
    super("IleWise");
    this.version(3).stores({
      equipment: "++id, category, name, createdAt",
      sessions: "++id, category, createdAt",
      maintenance: "++id, equipmentId, title",
    });
  }
}

let dbInstance: IleWiseDB | null = null;

/** Lazily created so it only runs in the browser, not during server rendering. */
export function getDb(): IleWiseDB {
  if (!dbInstance) dbInstance = new IleWiseDB();
  return dbInstance;
}

export const equipmentCategories: EquipmentCategory[] = [
  "Generator",
  "Inverter & Battery",
  "Refrigerator / Freezer",
  "Air Conditioner",
  "Washing Machine",
  "Water Pump",
  "Other",
];

export function emptyEquipment(): EquipmentRecord {
  const now = new Date().toISOString();
  return {
    name: "",
    category: "Refrigerator / Freezer",
    manufacturer: "",
    model: "",
    purchaseDate: "",
    warrantyUntil: "",
    notes: "",
    photo: null,
    createdAt: now,
    updatedAt: now,
  };
}
