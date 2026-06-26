import fs from "fs/promises";
import path from "path";
import { StoreData } from "../models";

const dataPath = path.join(process.cwd(), "data.json");
const initialData: StoreData = {
  items: [],
  customers: [],
  invoices: [],
  notes: [],
};

async function loadStore(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(dataPath, "utf8");
    return JSON.parse(raw) as StoreData;
  } catch (error) {
    await fs.writeFile(dataPath, JSON.stringify(initialData, null, 2), "utf8");
    return initialData;
  }
}

export async function saveStore(data: StoreData) {
  await fs.writeFile(dataPath, JSON.stringify(data, null, 2), "utf8");
}

export async function getStore() {
  return await loadStore();
}
