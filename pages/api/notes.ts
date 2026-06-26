import type { NextApiRequest, NextApiResponse } from "next";
import { v4 as uuidv4 } from "uuid";
import { getStore, saveStore } from "../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const store = await getStore();

  if (req.method === "GET") {
    return res.status(200).json(store.notes);
  }

  if (req.method === "POST") {
    const { invoiceId, type, reason, amount } = req.body;
    if (!invoiceId || !type || !reason || typeof amount !== "number") {
      return res.status(400).json({ error: "invoiceId, type, reason and amount are required." });
    }

    const note = {
      id: uuidv4(),
      invoiceId,
      type,
      reason,
      amount,
      createdAt: new Date().toISOString(),
    };

    store.notes.push(note);
    await saveStore(store);

    return res.status(201).json(note);
  }

  res.setHeader("Allow", ["GET", "POST"]);
  res.status(405).end("Method not allowed");
}
