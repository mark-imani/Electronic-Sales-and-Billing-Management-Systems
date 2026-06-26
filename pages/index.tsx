import { useEffect, useState } from "react";

type Item = {
  id: string;
  name: string;
  description: string;
  unitPrice: number;
};

type Customer = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
};

type InvoiceLine = {
  itemId: string;
  quantity: number;
  unitPrice: number;
};

type Invoice = {
  id: string;
  reference: string;
  customerId: string;
  createdAt: string;
  dueDate: string;
  lines: InvoiceLine[];
  total: number;
  status: string;
  customer?: Customer | null;
};

type Note = {
  id: string;
  invoiceId: string;
  type: "debit" | "credit";
  reason: string;
  amount: number;
  createdAt: string;
};

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [message, setMessage] = useState<string>("");
  const [newItem, setNewItem] = useState({ name: "", description: "", unitPrice: 0 });
  const [newCustomer, setNewCustomer] = useState({ name: "", email: "", phone: "", address: "" });
  const [invoiceData, setInvoiceData] = useState({ customerId: "", dueDate: "", itemId: "", quantity: 1 });
  const [noteData, setNoteData] = useState({ invoiceId: "", type: "debit", reason: "", amount: 0 });

  useEffect(() => {
    fetchItems();
    fetchCustomers();
    fetchInvoices();
    fetchNotes();
  }, []);

  const fetchItems = async () => {
    const res = await fetch("/api/items");
    setItems(await res.json());
  };

  const fetchCustomers = async () => {
    const res = await fetch("/api/customers");
    setCustomers(await res.json());
  };

  const fetchInvoices = async () => {
    const res = await fetch("/api/invoices");
    setInvoices(await res.json());
  };

  const fetchNotes = async () => {
    const res = await fetch("/api/notes");
    setNotes(await res.json());
  };

  const submitItem = async () => {
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newItem.name,
        description: newItem.description,
        unitPrice: Number(newItem.unitPrice),
      }),
    });
    if (res.ok) {
      setMessage("Item created successfully.");
      setNewItem({ name: "", description: "", unitPrice: 0 });
      fetchItems();
    }
  };

  const submitCustomer = async () => {
    const res = await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCustomer),
    });
    if (res.ok) {
      setMessage("Customer created successfully.");
      setNewCustomer({ name: "", email: "", phone: "", address: "" });
      fetchCustomers();
    }
  };

  const createInvoice = async () => {
    if (!invoiceData.customerId || !invoiceData.itemId) {
      setMessage("Select customer and item before creating invoice.");
      return;
    }

    const item = items.find((item) => item.id === invoiceData.itemId);
    if (!item) return;

    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: invoiceData.customerId,
        dueDate: invoiceData.dueDate || new Date().toISOString().split("T")[0],
        lines: [
          {
            itemId: invoiceData.itemId,
            quantity: Number(invoiceData.quantity),
            unitPrice: item.unitPrice,
          },
        ],
      }),
    });

    if (res.ok) {
      setMessage("Invoice created.");
      fetchInvoices();
      fetchNotes();
    }
  };

  const createNote = async () => {
    if (!noteData.invoiceId || !noteData.reason || noteData.amount <= 0) {
      setMessage("Select an invoice and enter note details.");
      return;
    }

    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(noteData),
    });

    if (res.ok) {
      setMessage("Note created.");
      setNoteData({ invoiceId: "", type: "debit", reason: "", amount: 0 });
      fetchNotes();
    }
  };

  const submitToKra = async (invoiceId: string) => {
    await fetch("/api/etims", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invoiceId }),
    });
    setMessage("Submitted invoice to KRA e-TIMS.");
    fetchInvoices();
  };

  const sendEmail = async (invoiceId: string) => {
    await fetch("/api/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invoiceId, subject: "Your invoice", message: "Please see attached invoice." }),
    });
    setMessage("Email sent to customer.");
  };

  return (
    <main style={{ padding: 28, fontFamily: "Arial, sans-serif", maxWidth: 1100, margin: "0 auto" }}>
      <h1>KRA Sales Invoicing</h1>
      <p>Create sales items, customers, invoices, debit/credit notes, and submit to KRA e-TIMS.</p>

      <section style={{ marginBottom: 24 }}>
        <h2>Register Item</h2>
        <input placeholder="Name" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} />
        <input placeholder="Description" value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} />
        <input type="number" placeholder="Price" value={newItem.unitPrice} onChange={(e) => setNewItem({ ...newItem, unitPrice: Number(e.target.value) })} />
        <button onClick={submitItem}>Create Item</button>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>Register Customer</h2>
        <input placeholder="Name" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} />
        <input placeholder="Email" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} />
        <input placeholder="Phone" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} />
        <input placeholder="Address" value={newCustomer.address} onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })} />
        <button onClick={submitCustomer}>Create Customer</button>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>Create Invoice</h2>
        <select value={invoiceData.customerId} onChange={(e) => setInvoiceData({ ...invoiceData, customerId: e.target.value })}>
          <option value="">Select customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>{customer.name}</option>
          ))}
        </select>
        <select value={invoiceData.itemId} onChange={(e) => setInvoiceData({ ...invoiceData, itemId: e.target.value })}>
          <option value="">Select item</option>
          {items.map((item) => (
            <option key={item.id} value={item.id}>{item.name} - KES {item.unitPrice}</option>
          ))}
        </select>
        <input type="date" value={invoiceData.dueDate} onChange={(e) => setInvoiceData({ ...invoiceData, dueDate: e.target.value })} />
        <input type="number" min={1} value={invoiceData.quantity} onChange={(e) => setInvoiceData({ ...invoiceData, quantity: Number(e.target.value) })} />
        <button onClick={createInvoice}>Create Invoice</button>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>Debit / Credit Note</h2>
        <select value={noteData.invoiceId} onChange={(e) => setNoteData({ ...noteData, invoiceId: e.target.value })}>
          <option value="">Select invoice</option>
          {invoices.map((invoice) => (
            <option key={invoice.id} value={invoice.id}>{invoice.reference}</option>
          ))}
        </select>
        <select value={noteData.type} onChange={(e) => setNoteData({ ...noteData, type: e.target.value as "debit" | "credit" })}>
          <option value="debit">Debit Note</option>
          <option value="credit">Credit Note</option>
        </select>
        <input placeholder="Reason" value={noteData.reason} onChange={(e) => setNoteData({ ...noteData, reason: e.target.value })} />
        <input type="number" min={0} placeholder="Amount" value={noteData.amount} onChange={(e) => setNoteData({ ...noteData, amount: Number(e.target.value) })} />
        <button onClick={createNote}>Create Note</button>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h2>Notes</h2>
        {notes.length === 0 ? <p>No notes yet.</p> : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ borderBottom: "1px solid #ddd" }}>Type</th>
                <th>Invoice</th>
                <th>Amount</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {notes.map((note) => (
                <tr key={note.id}>
                  <td style={{ padding: 8, borderBottom: "1px solid #eee" }}>{note.type}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #eee" }}>{note.invoiceId}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #eee" }}>KES {note.amount.toFixed(2)}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #eee" }}>{note.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h2>Invoices</h2>
        {invoices.length === 0 ? <p>No invoices yet.</p> : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ borderBottom: "1px solid #ddd" }}>Reference</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td style={{ padding: 8, borderBottom: "1px solid #eee" }}>{invoice.reference}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #eee" }}>{invoice.customer?.name || invoice.customerId}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #eee" }}>KES {invoice.total.toFixed(2)}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #eee" }}>{invoice.status}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #eee" }}>
                    <button onClick={() => submitToKra(invoice.id)}>Submit to KRA</button>
                    <button onClick={() => sendEmail(invoice.id)} style={{ marginLeft: 8 }}>Send Email</button>
                    <a href={`/api/pdf?invoiceId=${invoice.id}`} style={{ marginLeft: 8 }}>Print</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {message && <div style={{ marginTop: 24, padding: 12, background: "#eef", borderRadius: 6 }}>{message}</div>}
    </main>
  );
}
