import type { NextApiRequest, NextApiResponse } from "next";
import { v4 as uuidv4 } from "uuid";
import { getStore, saveStore } from "../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const store = await getStore();

  if (req.method === "GET") {
    return res.status(200).json(store.customers);
  }

  if (req.method === "POST") {
    const { name, email, phone, address } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "Customer name and email are required." });
    }

    const newCustomer = {
      id: uuidv4(),
      name,
      email,
      phone: phone || "",
      address: address || "",
    };

    store.customers.push(newCustomer);
    await saveStore(store);

    return res.status(201).json(newCustomer);
  }

  res.setHeader("Allow", ["GET", "POST"]);
  res.status(405).end("Method not allowed");
}
