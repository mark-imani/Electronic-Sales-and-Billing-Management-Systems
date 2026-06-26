import type { NextApiRequest, NextApiResponse } from "next";
import { getStore } from "../../lib/store";
import { buildInvoicePdf } from "../../lib/pdf";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).end("Method not allowed");
  }

  const invoiceId = req.query.invoiceId as string;
  const store = await getStore();
  const invoice = store.invoices.find((item) => item.id === invoiceId);

  if (!invoice) {
    return res.status(404).json({ error: "Invoice not found." });
  }

  const customer = store.customers.find((cust) => cust.id === invoice.customerId);
  if (!customer) {
    return res.status(404).json({ error: "Customer not found." });
  }

  const pdfBuffer = await buildInvoicePdf(invoice, customer, store.items);

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=${invoice.reference}.pdf`);
  res.send(pdfBuffer);
}
