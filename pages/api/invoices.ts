import type { NextApiRequest, NextApiResponse } from "next";
import { v4 as uuidv4 } from "uuid";
import { getStore, saveStore } from "../../lib/store";
import { InvoiceLine } from "../../models";

function computeTotal(lines: InvoiceLine[]) {
  return lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const store = await getStore();

  if (req.method === "GET") {
    const invoices = store.invoices.map((invoice) => ({
      ...invoice,
      customer: store.customers.find((customer) => customer.id === invoice.customerId) || null,
    }));
    return res.status(200).json(invoices);
  }

  if (req.method === "POST") {
    const { customerId, dueDate, lines } = req.body;
    if (!customerId || !Array.isArray(lines) || lines.length === 0) {
      return res.status(400).json({ error: "Invoice customer and line items are required." });
    }

    const newInvoice = {
      id: uuidv4(),
      reference: `INV-${Date.now()}`,
      customerId,
      createdAt: new Date().toISOString().split("T")[0],
      dueDate: dueDate || new Date().toISOString().split("T")[0],
      lines,
      total: computeTotal(lines),
      status: "draft" as const,
    };

    store.invoices.push(newInvoice);
    await saveStore(store);
    return res.status(201).json(newInvoice);
  }

  res.setHeader("Allow", ["GET", "POST"]);
  res.status(405).end("Method not allowed");
}
