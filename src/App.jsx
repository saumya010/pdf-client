import { useState } from "react";
import { createPdf } from "./api.js";
import { CURRENCIES } from "./currencies.js";
import "./App.css";

const emptyItem = () => ({ id: crypto.randomUUID(), label: "", price: "" });

const App = () => {
  const [name, setName] = useState("");
  const [receiptId, setReceiptId] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [taxRate, setTaxRate] = useState("0");
  const [items, setItems] = useState([emptyItem()]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateItem = (id, field, value) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);

  const removeItem = (id) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  };

  const symbol = CURRENCIES[currency]?.symbol ?? "$";
  const safeTaxRate = Math.max(0, Number(taxRate) || 0);
  const subtotal = items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
  const taxAmount = subtotal * (safeTaxRate / 100);
  const total = subtotal + taxAmount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        name,
        receiptId,
        currency,
        taxRate: safeTaxRate,
        items: items
          .filter((item) => item.label.trim())
          .map((item) => ({ label: item.label.trim(), price: Number(item.price) || 0 })),
      };
      const pdfBlob = await createPdf(payload);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `receipt-${receiptId || "draft"}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="appHeader">
        <h1>Receipt Generator</h1>
        <p>Fill in the details, preview instantly, download a PDF</p>
      </header>

      <div className="page">
        <form className="formPanel" onSubmit={handleSubmit}>
          <label className="field">
            <span>Customer name</span>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>

          <label className="field">
            <span>Receipt ID</span>
            <input type="text" value={receiptId} onChange={(e) => setReceiptId(e.target.value)} required />
          </label>

          <div className="fieldRow">
            <label className="field">
              <span>Currency</span>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {Object.entries(CURRENCIES).map(([code, { label }]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Tax rate (%)</span>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
              />
            </label>
          </div>

          <div className="itemsHeader">
            <span>Items</span>
            <button type="button" className="addItemBtn" onClick={addItem}>
              + Add item
            </button>
          </div>

          {items.map((item, index) => (
            <div className="itemRow" key={item.id}>
              <input
                type="text"
                placeholder={`Item ${index + 1}`}
                value={item.label}
                onChange={(e) => updateItem(item.id, "label", e.target.value)}
              />
              <input
                type="number"
                placeholder="Price"
                step="0.01"
                min="0"
                value={item.price}
                onChange={(e) => updateItem(item.id, "price", e.target.value)}
              />
              <button
                type="button"
                className="removeItemBtn"
                onClick={() => removeItem(item.id)}
                disabled={items.length === 1}
                aria-label="Remove item"
              >
                ×
              </button>
            </div>
          ))}

          {error && <p className="formError">{error}</p>}

          <button type="submit" className="submitBtn" disabled={loading}>
            {loading ? "Generating…" : "Download PDF"}
          </button>
        </form>

        <div className="previewPanel">
          <div className="previewCard">
            <div className="previewTop">
              <span className="previewTitle">Receipt</span>
              <span>{new Date().toLocaleDateString()}</span>
            </div>
            <div className="previewInfo">
              <span>Customer: {name || "—"}</span>
              <span>Receipt #: {receiptId || "—"}</span>
            </div>
            <table className="previewTable">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {items
                  .filter((item) => item.label.trim())
                  .map((item) => (
                    <tr key={item.id}>
                      <td>{item.label}</td>
                      <td>
                        {symbol}
                        {(Number(item.price) || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                {items.every((item) => !item.label.trim()) && (
                  <tr>
                    <td colSpan={2} className="previewEmpty">
                      Add items to see them here
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            <div className="previewSummary">
              <div className="previewSummaryRow">
                <span>Subtotal</span>
                <span>
                  {symbol}
                  {subtotal.toFixed(2)}
                </span>
              </div>
              <div className="previewSummaryRow">
                <span>Tax ({safeTaxRate}%)</span>
                <span>
                  {symbol}
                  {taxAmount.toFixed(2)}
                </span>
              </div>
              <div className="previewSummaryRow previewTotal">
                <span>Total</span>
                <span>
                  {symbol}
                  {total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default App;
