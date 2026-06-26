import PDFDocument from "pdfkit";
import { Invoice, InvoiceLine, Item, Customer } from "../models";

export function buildInvoicePdf(invoice: Invoice, customer: Customer, items: Item[]) {
  const doc = new PDFDocument({ size: "A4", margin: 48 });
  const buffers: Uint8Array[] = [];

  doc.on("data", (chunk) => buffers.push(chunk));

  doc.fontSize(20).text("Invoice", { underline: true });
  doc.moveDown();
  doc.fontSize(12).text(`Reference: ${invoice.reference}`);
  doc.text(`Date: ${invoice.createdAt}`);
  doc.text(`Due: ${invoice.dueDate}`);
  doc.moveDown();

  doc.text("Bill To:");
  doc.text(customer.name);
  if (customer.address) doc.text(customer.address);
  if (customer.email) doc.text(customer.email);
  doc.moveDown();

  doc.text("Items", { underline: true });
  doc.moveDown(0.5);

  const tableTop = doc.y;
  doc.fontSize(10);
  doc.text("Description", 50, tableTop);
  doc.text("Qty", 300, tableTop);
  doc.text("Unit", 360, tableTop);
  doc.text("Total", 430, tableTop);
  doc.moveDown();

  invoice.lines.forEach((line) => {
    const item = items.find((product) => product.id === line.itemId);
    const desc = item?.name || "Unknown item";
    doc.text(desc, 50, doc.y);
    doc.text(String(line.quantity), 300, doc.y);
    doc.text(line.unitPrice.toFixed(2), 360, doc.y);
    doc.text((line.quantity * line.unitPrice).toFixed(2), 430, doc.y);
    doc.moveDown();
  });

  doc.moveDown();
  doc.text(`Total: KES ${invoice.total.toFixed(2)}`, { align: "right" });
  doc.end();

  return new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(buffers)));
    doc.on("error", reject);
  });
}
