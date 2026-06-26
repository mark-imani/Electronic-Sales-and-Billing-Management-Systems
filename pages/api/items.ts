import type { NextApiRequest, NextApiResponse } from "next";
import { v4 as uuidv4 } from "uuid";
import { getStore, saveStore } from "../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const store = await getStore();

  if (req.method === "GET") {
    return res.status(200).json(store.items);
  }

  if (req.method === "POST") {
    const { name, description, unitPrice } = req.body;
    if (!name || typeof unitPrice !== "number") {
      return res.status(400).json({ error: "Item name and unitPrice are required." });
    }

    const newItem = {
      id: uuidv4(),
      name,
      description: description || "",
      unitPrice,
    };

    store.items.push(newItem);
    await saveStore(store);

    return res.status(201).json(newItem);
  }

  res.setHeader("Allow", ["GET", "POST"]);
  res.status(405).end("Method not allowed");
}
