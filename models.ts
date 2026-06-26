export type Item = {
  id: string;
  name: string;
  description: string;
  unitPrice: number;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
};

export type InvoiceLine = {
  itemId: string;
  quantity: number;
  unitPrice: number;
};

export type Invoice = {
  id: string;
  reference: string;
  customerId: string;
  createdAt: string;
  dueDate: string;
  lines: InvoiceLine[];
  total: number;
  status: "draft" | "submitted" | "paid";
};

export type Note = {
  id: string;
  invoiceId: string;
  type: "debit" | "credit";
  reason: string;
  amount: number;
  createdAt: string;
};

export type StoreData = {
  items: Item[];
  customers: Customer[];
  invoices: Invoice[];
  notes: Note[];
};
