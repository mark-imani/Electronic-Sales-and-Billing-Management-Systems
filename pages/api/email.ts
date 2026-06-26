import type { NextApiRequest, NextApiResponse } from "next";
import { getStore } from "../../lib/store";
import { sendInvoiceEmail } from "../../lib/mail";
import { buildInvoicePdf } from "../../lib/pdf";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).end("Method not allowed");
  }

  const { invoiceId, subject, message } = req.body;
  const store = await getStore();
  const invoice = store.invoices.find((item) => item.id === invoiceId);

  if (!invoice) {
    return res.status(404).json({ error: "Invoice not found." });
  }

  const customer = store.customers.find((cust) => cust.id === invoice.customerId);
  if (!customer) {
    return res.status(404).json({ error: "Customer not found." });
  }

  const items = store.items;
  const pdfBuffer = await buildInvoicePdf(invoice, customer, items);
  const html = `<p>${message || "Please find your invoice attached."}</p>`;

  try {
    const info = await sendInvoiceEmail(
      customer.email,
      subject || `Invoice ${invoice.reference}`,
      html,
      { filename: `${invoice.reference}.pdf`, content: pdfBuffer }
    );
    return res.status(200).json({ success: true, info, invoiceId });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
}
