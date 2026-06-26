import { Invoice, Customer } from "../models";

const etimsUrl = process.env.KRA_ETIMS_URL;
const apiKey = process.env.KRA_ETIMS_API_KEY;
const clientId = process.env.KRA_ETIMS_CLIENT_ID;

export async function submitInvoiceToKra(invoice: Invoice, customer: Customer) {
  if (!etimsUrl || !apiKey || !clientId) {
    return {
      success: false,
      message: "KRA e-TIMS integration is not configured. Set KRA_ETIMS_URL, KRA_ETIMS_API_KEY, and KRA_ETIMS_CLIENT_ID.",
    };
  }

  const payload = {
    invoiceReference: invoice.reference,
    date: invoice.createdAt,
    dueDate: invoice.dueDate,
    customer: {
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
    },
    lines: invoice.lines,
    total: invoice.total,
  };

  const response = await fetch(etimsUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "x-client-id": clientId,
    },
    body: JSON.stringify(payload),
  });

  const body = await response.text();
  return {
    success: response.ok,
    status: response.status,
    body,
  };
}
