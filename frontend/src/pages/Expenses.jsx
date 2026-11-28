import { useEffect, useState } from "react"
import ArrowIcon from "../components/ArrowIcon"
import FinanceIcon from "../components/FinanceIcon"
import RecordActionIcon from "../components/RecordActionIcon"

import ExpenseForm from "../components/ExpenseForm"

import {
  getExpenses,
  addExpenses,
  updateExpense,
  deleteExpense,
} from "../services/api"
import DateRangeFilter from "../components/DateRangeFilter"
import { filterRecordsByDate, getDateRange } from "../utils/dateFilters"


function Expenses() {

  const [expenses, setExpenses] = useState([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState("")

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [editingExpense, setEditingExpense] = useState(null)

  const [dateFilter, setDateFilter] = useState("current-month")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")

  useEffect(() => {
    let active = true
    getExpenses()
      .then((data) => {
        if (active) setExpenses(data)
      })
      .catch((err) => {
        console.error(err)
        if (active) setError("Unable to load expenses.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])


  const handleAdd = () => {

    setEditingExpense(null)

    setIsModalOpen(true)

  }


  const handleEdit = (expense) => {

    setEditingExpense(expense)

    setIsModalOpen(true)

  }


  const handleSubmit = async (expense) => {

    try {

      if (editingExpense) {

        const updated = await updateExpense(
          editingExpense.id,
          expense
        )

        setExpenses((previous) =>
          previous.map((item) =>
            item.id === editingExpense.id
              ? updated
              : item
          )
        )

      } else {

        const created = await addExpenses(expense)

        setExpenses((previous) => [...created, ...previous])

      }

      setIsModalOpen(false)
      setEditingExpense(null)

    } catch (err) {

      console.error(err)

      setError(
        err?.status === 400
          ? "Expense date cannot be in the future."
          : "Failed to save expense."
      )

    }
  }


  const handleDelete = async (id) => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    )

    if (!confirmed) {
      return
    }


    try {

      await deleteExpense(id)

      setExpenses((previous) =>
        previous.filter((expense) => expense.id !== id)
      )

    } catch (err) {

      console.error(err)

      alert("Failed to delete expense.")

    }
  }


  const formatCurrency = (amount) => {

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0)

  }

  const dateRange = getDateRange(dateFilter, fromDate, toDate)
  const filteredExpenses = filterRecordsByDate(expenses, dateRange)
  const filteredTotalExpenses = filteredExpenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  )
  return (
    <div className="page">

      <div className="page-header-row">

        <div>
          <span className="page-kicker">OUTGOING MONEY</span>
          <h1>Expenses</h1>

          <p>
            Keep everyday spending organized and easy to review.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleAdd}
        >
          + Add Expense
        </button>

      </div>


      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <DateRangeFilter
        value={dateFilter}
        onChange={setDateFilter}
        fromDate={fromDate}
        toDate={toDate}
        onFromDateChange={setFromDate}
        onToDateChange={setToDate}
      />

      <div className="page-stat-strip">
        <div className="page-stat-card">
          <span className="page-stat-icon expense-stat-icon">
            <FinanceIcon name="expense" />
          </span>
          <span className="page-stat-copy">
            <span>Total expenses</span>
            <strong>{formatCurrency(filteredTotalExpenses)}</strong>
          </span>
        </div>
        <div className="page-stat-card">
          <span className="page-stat-icon neutral-stat-icon">
            <FinanceIcon name="transactions" />
          </span>
          <span className="page-stat-copy">
            <span>Recorded transactions</span>
            <strong>{filteredExpenses.length}</strong>
          </span>
        </div>
      </div>

      <div className="content-card">

        <div className="card-header">

          <div>
            <h2>Expense History</h2>

            <p>
              Your recorded spending, in one place
            </p>
          </div>

        </div>


        {loading ? (

          <div className="empty-state">
            <div className="loading-spinner"></div>
            <p>Loading expenses...</p>
          </div>

        ) : filteredExpenses.length === 0 ? (

          <div className="empty-state">

            <div className="empty-icon"><ArrowIcon direction="down" /></div>

            <h3>No expenses yet</h3>

            <p>
              {dateFilter === "custom" && (!fromDate || !toDate)
                ? "Choose both dates to view expenses in this range."
                : "No expenses found for this date range."}
            </p>

            <button
              className="btn btn-primary"
              onClick={handleAdd}
            >
              + Add Expense
            </button>

          </div>

        ) : (

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Payment</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>


              <tbody>

                {filteredExpenses.map((expense) => (

                  <tr key={expense.id}>

                    <td>
                      {expense.date}
                    </td>

                    <td>
                      <span className="badge">
                        {expense.category}
                      </span>
                    </td>

                    <td>
                      <span className="description-cell">
                        {expense.description || "—"}
                      </span>
                    </td>

                    <td>
                      {expense.paymentMethod}
                    </td>

                    <td className="amount expense-amount">
                      - {formatCurrency(expense.amount)}
                    </td>

                    <td>

                      <div className="action-buttons">

                        <button
                          className="icon-btn"
                          title="Edit"
                          aria-label={`Edit ${expense.category} expense`}
                          onClick={() =>
                            handleEdit(expense)
                          }
                        >
                          <RecordActionIcon action="edit" />
                        </button>

                        <button
                          className="icon-btn delete-btn"
                          title="Delete"
                          aria-label={`Delete ${expense.category} expense`}
                          onClick={() =>
                            handleDelete(expense.id)
                          }
                        >
                          <RecordActionIcon action="delete" />
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {isModalOpen && (
        <ExpenseForm
          key={editingExpense?.id ?? "new-expense"}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setEditingExpense(null)
          }}
          onSubmit={handleSubmit}
          editingExpense={editingExpense}
        />
      )}

    </div>
  )
}

export default Expenses