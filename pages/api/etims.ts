import type { NextApiRequest, NextApiResponse } from "next";
import { getStore, saveStore } from "../../lib/store";
import { submitInvoiceToKra } from "../../lib/etims";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).end("Method not allowed");
  }

  const { invoiceId } = req.body;
  const store = await getStore();
  const invoice = store.invoices.find((item) => item.id === invoiceId);
  const customer = invoice ? store.customers.find((cust) => cust.id === invoice.customerId) : null;

  if (!invoice || !customer) {
    return res.status(404).json({ error: "Invoice or customer not found." });
  }

  const result = await submitInvoiceToKra(invoice, customer);

  if (result.success) {
    invoice.status = "submitted";
    await saveStore(store);
  }

  return res.status(result.success ? 200 : 502).json(result);
}
