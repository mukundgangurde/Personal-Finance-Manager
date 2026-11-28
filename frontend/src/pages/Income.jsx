import { useEffect, useState } from "react"
import ArrowIcon from "../components/ArrowIcon"
import FinanceIcon from "../components/FinanceIcon"
import RecordActionIcon from "../components/RecordActionIcon"

import IncomeForm from "../components/IncomeForm"

import {
  getIncome,
  addIncome,
  updateIncome,
  deleteIncome,
} from "../services/api"
import DateRangeFilter from "../components/DateRangeFilter"
import { filterRecordsByDate, getDateRange } from "../utils/dateFilters"


function Income() {

  const [income, setIncome] = useState([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState("")

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [editingIncome, setEditingIncome] = useState(null)

  const [dateFilter, setDateFilter] = useState("current-month")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")

  useEffect(() => {
    let active = true
    getIncome()
      .then((data) => {
        if (active) setIncome(data)
      })
      .catch((err) => {
        console.error(err)
        if (active) setError("Unable to load income.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])


  const handleAdd = () => {

    setEditingIncome(null)

    setIsModalOpen(true)

  }


  const handleEdit = (item) => {

    setEditingIncome(item)

    setIsModalOpen(true)

  }


  const handleSubmit = async (data) => {

    try {

      if (editingIncome) {

        const updated = await updateIncome(
          editingIncome.id,
          data
        )

        setIncome((previous) =>
          previous.map((item) =>
            item.id === editingIncome.id
              ? updated
              : item
          )
        )

      } else {

        const created = await addIncome(data)

        setIncome((previous) => [
          created,
          ...previous,
        ])

      }

      setIsModalOpen(false)
      setEditingIncome(null)

    } catch (err) {

      console.error(err)

      setError(
        err?.status === 400
          ? "Income date cannot be in the future."
          : "Failed to save income."
      )

    }
  }


  const handleDelete = async (id) => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this income?"
    )

    if (!confirmed) {
      return
    }


    try {

      await deleteIncome(id)

      setIncome((previous) =>
        previous.filter((item) => item.id !== id)
      )

    } catch (err) {

      console.error(err)

      alert("Failed to delete income.")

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
  const filteredIncome = filterRecordsByDate(income, dateRange)
  const totalIncome = filteredIncome.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  )


  return (
    <div className="page">

      <div className="page-header-row">

        <div>

          <span className="page-kicker">MONEY COMING IN</span>
          <h1>Income</h1>

          <p>
            Keep your earnings and income sources in view.
          </p>

        </div>


        <button
          className="btn btn-primary"
          onClick={handleAdd}
        >
          + Add Income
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
          <span className="page-stat-icon income-stat-icon">
            <FinanceIcon name="income" />
          </span>
          <span className="page-stat-copy">
            <span>Total income</span>
            <strong>{formatCurrency(totalIncome)}</strong>
          </span>
        </div>
        <div className="page-stat-card">
          <span className="page-stat-icon neutral-stat-icon">
            <FinanceIcon name="transactions" />
          </span>
          <span className="page-stat-copy">
            <span>Recorded transactions</span>
            <strong>{filteredIncome.length}</strong>
          </span>
        </div>
      </div>

      <div className="content-card">

        <div className="card-header">

          <div>

            <h2>Income History</h2>

            <p>
              Your recorded income, in one place
            </p>

          </div>

        </div>


        {loading ? (

          <div className="empty-state">
            <div className="loading-spinner"></div>
            <p>Loading income...</p>
          </div>

        ) : filteredIncome.length === 0 ? (

          <div className="empty-state">

            <div className="empty-icon"><ArrowIcon direction="up" /></div>

            <h3>No income recorded</h3>

            <p>
              {dateFilter === "custom" && (!fromDate || !toDate)
                ? "Choose both dates to view income in this range."
                : "No income found for this date range."}
            </p>

            <button
              className="btn btn-primary"
              onClick={handleAdd}
            >
              + Add Income
            </button>

          </div>

        ) : (

          <div className="table-wrapper">

            <table>

              <thead>

                <tr>
                  <th>Date</th>
                  <th>Source</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>

              </thead>


              <tbody>

                {filteredIncome.map((item) => (

                  <tr key={item.id}>

                    <td>
                      {item.date}
                    </td>

                    <td>
                      <span className="badge income-badge">
                        {item.source}
                      </span>
                    </td>

                    <td>
                      <span className="description-cell">
                        {item.description || "—"}
                      </span>
                    </td>

                    <td className="amount income-amount">
                      + {formatCurrency(item.amount)}
                    </td>

                    <td>

                      <div className="action-buttons">

                        <button
                          className="icon-btn"
                          title="Edit"
                          aria-label={`Edit ${item.source} income`}
                          onClick={() =>
                            handleEdit(item)
                          }
                        >
                          <RecordActionIcon action="edit" />
                        </button>

                        <button
                          className="icon-btn delete-btn"
                          title="Delete"
                          aria-label={`Delete ${item.source} income`}
                          onClick={() =>
                            handleDelete(item.id)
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
        <IncomeForm
          key={editingIncome?.id ?? "new-income"}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setEditingIncome(null)
          }}
          onSubmit={handleSubmit}
          editingIncome={editingIncome}
        />
      )}

    </div>
  )
}

export default Income