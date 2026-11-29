import { useState } from "react"

const getToday = () => {
  const today = new Date()
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-")
}

const createEmptyRow = () => ({
  amount: "",
  category: "",
  date: getToday(),
  description: "",
  paymentMethod: "",
})

const createEditingRow = (expense) => ({
  amount: expense.amount ?? "",
  category: expense.category ?? "",
  date: expense.date ?? "",
  description: expense.description ?? "",
  paymentMethod: expense.paymentMethod ?? "",
})

function ExpenseForm({ isOpen, onClose, onSubmit, editingExpense }) {
  const [rows, setRows] = useState(() => [
    editingExpense ? createEditingRow(editingExpense) : createEmptyRow(),
  ])
  const maxExpenseDate = getToday()

  const updateRow = (index, field, value) => {
    setRows((previous) => previous.map((row, rowIndex) =>
      rowIndex === index ? { ...row, [field]: value } : row
    ))
  }

  const addRow = () => setRows((previous) => [...previous, createEmptyRow()])
  const removeRow = (index) => setRows((previous) => previous.filter((_, rowIndex) => rowIndex !== index))

  const handleSubmit = async (event) => {
    event.preventDefault()
    const expenses = rows.map((row) => ({ ...row, amount: Number(row.amount) }))
    await onSubmit(editingExpense ? expenses[0] : expenses)
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay">
      <div className="modal modal-large">
        <div className="modal-header">
          <div>
            <h2>{editingExpense ? "Edit Expense" : "Add Expenses"}</h2>
            <p>{editingExpense ? "Update your expense details" : "Record one or several expenses together"}</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="expense-entry-list">
            {rows.map((row, index) => (
              <section className="expense-entry-row" key={index}>
                <div className="expense-entry-heading">
                  <strong>Expense {index + 1}</strong>
                  {!editingExpense && rows.length > 1 && (
                    <button type="button" className="text-button delete-text-button" onClick={() => removeRow(index)}>
                      Remove
                    </button>
                  )}
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor={`expense-amount-${index}`}>Amount</label>
                    <div className="input-prefix">
                      <span>₹</span>
                      <input
                        id={`expense-amount-${index}`}
                        type="number"
                        value={row.amount}
                        onChange={(event) => updateRow(index, "amount", event.target.value)}
                        placeholder="0.00"
                        step="0.01"
                        min="0.01"
                        required
                      />
                    </div>
                    <div className="quick-amounts" aria-label={`Quick amount additions for expense ${index + 1}`}>
                      {[5, 10, 50, 100, 500, 1000].map((increment) => (
                        <button
                          key={increment}
                          type="button"
                          className="quick-amount-button"
                          onClick={() => updateRow(index, "amount", String(Number(row.amount || 0) + increment))}
                        >
                          +{increment}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor={`expense-date-${index}`}>Date</label>
                    <input
                      id={`expense-date-${index}`}
                      type="date"
                      value={row.date}
                      onChange={(event) => updateRow(index, "date", event.target.value)}
                      max={maxExpenseDate}
                      required
                    />
                    <small className="date-hint">An expense date cannot be in the future.</small>
                  </div>

                  <div className="form-group">
                    <label htmlFor={`expense-category-${index}`}>Category</label>
                    <select
                      id={`expense-category-${index}`}
                      value={row.category}
                      onChange={(event) => updateRow(index, "category", event.target.value)}
                      required
                    >
                      <option value="">Select category</option>
                      {["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Education", "Travel", "Other"]
                        .map((category) => <option key={category} value={category}>{category}</option>)}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor={`expense-payment-${index}`}>Payment Method</label>
                    <select
                      id={`expense-payment-${index}`}
                      value={row.paymentMethod}
                      onChange={(event) => updateRow(index, "paymentMethod", event.target.value)}
                      required
                    >
                      <option value="">Select payment method</option>
                      {["Cash", "UPI", "Debit Card", "Credit Card", "Bank Transfer"]
                        .map((method) => <option key={method} value={method}>{method}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor={`expense-description-${index}`}>Description</label>
                  <textarea
                    id={`expense-description-${index}`}
                    value={row.description}
                    onChange={(event) => updateRow(index, "description", event.target.value)}
                    placeholder="What was this expense for?"
                    rows="2"
                  />
                </div>
              </section>
            ))}
          </div>

          {!editingExpense && (
            <button type="button" className="btn btn-secondary add-expense-row-button" onClick={addRow}>
              + Add another expense
            </button>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editingExpense ? "Update Expense" : `Save ${rows.length} Expense${rows.length === 1 ? "" : "s"}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ExpenseForm
