import { useEffect, useMemo, useState } from "react"
import ArrowIcon from "../components/ArrowIcon"
import FinanceIcon from "../components/FinanceIcon"
import RecordActionIcon from "../components/RecordActionIcon"

import InvestmentForm from "../components/InvestmentForm"

import {
  getInvestments,
  getGoldRate,
  updateGoldRate,
  addInvestment,
  updateInvestment,
  deleteInvestment,
} from "../services/api"


function Investments() {

  const [investments, setInvestments] = useState([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState("")

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [editingInvestment, setEditingInvestment] =
    useState(null)
  const [newInvestmentType, setNewInvestmentType] = useState("Gold")
  const [investmentFilter, setInvestmentFilter] = useState("All")
  const [sortConfig, setSortConfig] = useState({ key: "name", direction: "asc" })
  const [goldRate, setGoldRate] = useState("")
  const [savingGoldRate, setSavingGoldRate] = useState(false)


  useEffect(() => {
    let active = true
    Promise.allSettled([getInvestments(), getGoldRate()])
      .then(([investmentsResult, goldRateResult]) => {
        if (!active) return

        if (investmentsResult.status === "fulfilled") {
          setInvestments(investmentsResult.value)
        } else {
          console.error("Unable to load investments.", investmentsResult.reason)
          setError(`Unable to load investments: ${investmentsResult.reason?.message ?? "Unknown error"}`)
        }

        if (goldRateResult.status === "fulfilled") {
          const rate = goldRateResult.value.ratePerGram
          setGoldRate(rate > 0 ? String(rate) : "")
        } else {
          console.error("Unable to load the saved gold rate.", goldRateResult.reason)
          if (investmentsResult.status === "fulfilled") {
            setError(`Investments loaded, but the gold rate could not be loaded: ${goldRateResult.reason?.message ?? "Unknown error"}`)
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])


  const handleAdd = (type) => {

    setEditingInvestment(null)
    setNewInvestmentType(type)
    if (type === "Gold") setInvestmentFilter("Gold")

    setIsModalOpen(true)

  }


  const handleEdit = (investment) => {

    setEditingInvestment(investment)
    setNewInvestmentType(null)

    setIsModalOpen(true)

  }


  const handleSubmit = async (data) => {

    try {

      if (editingInvestment) {

        const updated = await updateInvestment(
          editingInvestment.id,
          data
        )

        setInvestments((previous) =>
          previous.map((item) =>
            item.id === editingInvestment.id
              ? updated
              : item
          )
        )

      } else {

        const created = await addInvestment(data)

        setInvestments((previous) => [
          created,
          ...previous,
        ])

      }

      setIsModalOpen(false)
      setEditingInvestment(null)

    } catch (err) {

      console.error(err)

      setError(
        err?.status === 400
          ? err.message
          : "Failed to save investment."
      )
    }
  }

  const handleGoldRateSave = async (event) => {
    event.preventDefault()
    const rate = Number(goldRate)
    if (!Number.isFinite(rate) || rate <= 0) {
      setError("Enter a gold rate greater than zero.")
      return
    }

    try {
      setSavingGoldRate(true)
      setError("")
      const savedRate = await updateGoldRate(rate)
      setGoldRate(String(savedRate.ratePerGram))
      setInvestments((previous) => previous.map((investment) =>
        investment.type === "Gold" && Number.isFinite(Number(investment.goldWeightGrams))
          ? { ...investment, currentValue: Number((investment.goldWeightGrams * savedRate.ratePerGram).toFixed(2)) }
          : investment
      ))
    } catch (err) {
      console.error(err)
      setError("Unable to save the gold market rate.")
    } finally {
      setSavingGoldRate(false)
    }
  }


  const handleDelete = async (id) => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this investment?"
    )

    if (!confirmed) {
      return
    }


    try {

      await deleteInvestment(id)

      setInvestments((previous) =>
        previous.filter((item) => item.id !== id)
      )

    } catch (err) {

      console.error(err)

      alert("Failed to delete investment.")

    }
  }


  const formatCurrency = (amount) => {

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0)

  }


  const calculateProfit = (investment) => {

    return (
      Number(investment.currentValue || 0) -
      Number(investment.amountInvested || 0)
    )

  }

  const filteredInvestments = investmentFilter === "All"
    ? investments
    : investments.filter((investment) => investment.type === investmentFilter)

  const sortedInvestments = useMemo(() => {
    const sorted = [...filteredInvestments]
    const direction = sortConfig.direction === "asc" ? 1 : -1

    sorted.sort((first, second) => {
      const getValue = (investment) => {
        switch (sortConfig.key) {
          case "type":
            return investment.type ?? ""
          case "amountInvested":
            return Number(investment.amountInvested || 0)
          case "maturityDate":
            return investment.maturityDate || ""
          case "currentValue":
            return Number(investment.currentValue || 0)
          case "profit":
            return Number(investment.currentValue || 0) - Number(investment.amountInvested || 0)
          default:
            return investment.name ?? ""
        }
      }

      const firstValue = getValue(first)
      const secondValue = getValue(second)
      if (sortConfig.key === "maturityDate") {
        if (!firstValue && secondValue) return 1
        if (firstValue && !secondValue) return -1
      }
      if (typeof firstValue === "number") return (firstValue - secondValue) * direction
      return String(firstValue).localeCompare(String(secondValue), undefined, {
        numeric: true,
        sensitivity: "base",
      }) * direction
    })

    return sorted
  }, [filteredInvestments, sortConfig])

  const handleSort = (key) => {
    setSortConfig((previous) => ({
      key,
      direction: previous.key === key && previous.direction === "asc" ? "desc" : "asc",
    }))
  }

  const renderSortHeader = (label, key) => (
    <button
      type="button"
      className="investment-sort-button"
      onClick={() => handleSort(key)}
      aria-label={`Sort by ${label}${sortConfig.key === key ? `, ${sortConfig.direction === "asc" ? "ascending" : "descending"}` : ""}`}
    >
      {label}
      <svg
        className={`investment-sort-icon${sortConfig.key === key ? " active" : ""}${sortConfig.key === key && sortConfig.direction === "desc" ? " descending" : ""}`}
        viewBox="0 0 16 16"
        aria-hidden="true"
      >
        <path d="M5 6.5 8 3.5l3 3" />
        <path d="m5 9.5 3 3 3-3" />
      </svg>
    </button>
  )

  const totalInvested = filteredInvestments.reduce(
    (total, investment) => total + Number(investment.amountInvested || 0),
    0
  )

  const totalCurrentValue = filteredInvestments.reduce(
    (total, investment) => total + Number(investment.currentValue || 0),
    0
  )


  return (
    <div className="page">

      <div className="page-header-row">

        <div>

          <span className="page-kicker">YOUR PORTFOLIO</span>
          <h1>Investments</h1>

          <p>
            Compare what you invested with the current values you record.
          </p>

        </div>


        <div className="investment-add-actions" aria-label="Add an investment">
          <button className="btn btn-primary" onClick={() => handleAdd("Gold")}>+ Add Gold</button>
          <button className="btn btn-primary" onClick={() => handleAdd("Fixed Deposit")}>+ Add FD</button>
          <button className="btn btn-primary" onClick={() => handleAdd("Shares")}>+ Add Shares</button>
        </div>

      </div>


      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="investment-toolbar">
        <div className="investment-filter-bar" role="group" aria-label="Filter investment portfolio">
          {["All", "Gold", "Fixed Deposit", "Shares"].map((type) => (
            <button
              key={type}
              type="button"
              className={`investment-filter-button${investmentFilter === type ? " active" : ""}`}
              aria-pressed={investmentFilter === type}
              onClick={() => setInvestmentFilter(type)}
            >
              {type === "Fixed Deposit" ? "FD" : type}
              <span>
                {type === "All"
                  ? investments.length
                  : investments.filter((investment) => investment.type === type).length}
              </span>
            </button>
          ))}
        </div>

        {(investmentFilter === "All" || investmentFilter === "Gold") && (
          <form className="gold-rate-card gold-rate-compact" onSubmit={handleGoldRateSave}>
            <label className="gold-rate-input">
              <span>Gold rate / gram (₹)</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={goldRate}
                onChange={(event) => setGoldRate(event.target.value)}
                placeholder="Enter rate"
                required
              />
            </label>
            <button className="btn btn-secondary" type="submit" disabled={savingGoldRate}>
              {savingGoldRate ? "Saving..." : "Save"}
            </button>
          </form>
        )}
      </div>

      <div className="page-stat-strip investment-stat-strip">
        <div className="page-stat-card">
          <span className="page-stat-icon investment-stat-icon">
            <FinanceIcon name="portfolio" />
          </span>
          <span className="page-stat-copy">
            <span>{investmentFilter === "All" ? "Total invested" : `${investmentFilter} invested`}</span>
            <strong>{formatCurrency(totalInvested)}</strong>
          </span>
        </div>
        <div className="page-stat-card">
          <span className="page-stat-icon portfolio-stat-icon"><ArrowIcon direction="up-right" /></span>
          <span className="page-stat-copy">
            <span>{investmentFilter === "All" ? "Current portfolio value" : `${investmentFilter} current value`}</span>
            <strong>{formatCurrency(totalCurrentValue)}</strong>
          </span>
        </div>
        <div className="page-stat-card">
          <span className="page-stat-icon neutral-stat-icon">
            <FinanceIcon name="transactions" />
          </span>
          <span className="page-stat-copy">
            <span>Investments recorded</span>
            <strong>{filteredInvestments.length}</strong>
          </span>
        </div>
      </div>

      <div className="content-card">

        <div className="card-header">

          <div>

            <h2>Investment Portfolio</h2>

            <p>
              Your recorded investment portfolio
            </p>

          </div>

        </div>


        {loading ? (

          <div className="empty-state">

            <div className="loading-spinner"></div>

            <p>Loading investments...</p>

          </div>

        ) : investments.length === 0 ? (

          <div className="empty-state">

            <div className="empty-icon">
              <FinanceIcon name="portfolio" />
            </div>

            <h3>No investments yet</h3>

            <p>
              Start building your portfolio by adding
              an investment.
            </p>

            <button
              className="btn btn-primary"
              onClick={() => handleAdd("Gold")}
            >
              + Add Gold
            </button>

          </div>

        ) : filteredInvestments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <FinanceIcon name="portfolio" />
            </div>
            <h3>No {investmentFilter === "Fixed Deposit" ? "FD" : investmentFilter} investments yet</h3>
            <p>Add an investment of this type to see it in this portfolio view.</p>
            {investmentFilter !== "All" && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleAdd(investmentFilter)}
              >
                + Add {investmentFilter === "Fixed Deposit" ? "FD" : investmentFilter}
              </button>
            )}
          </div>
        ) : (

          <div className="table-wrapper">

            <table className="investment-table">

              <thead>

                <tr>
                  <th aria-sort={sortConfig.key === "name" ? (sortConfig.direction === "asc" ? "ascending" : "descending") : "none"}>
                    {renderSortHeader("Name", "name")}
                  </th>
                  <th aria-sort={investmentFilter === "All" && sortConfig.key === "type" ? (sortConfig.direction === "asc" ? "ascending" : "descending") : "none"}>
                    {investmentFilter === "All" ? renderSortHeader("Type", "type") : "Type"}
                  </th>
                  <th aria-sort={sortConfig.key === "amountInvested" ? (sortConfig.direction === "asc" ? "ascending" : "descending") : "none"}>
                    {renderSortHeader("Invested", "amountInvested")}
                  </th>
                  {investmentFilter === "Fixed Deposit" && (
                    <th aria-sort={sortConfig.key === "maturityDate" ? (sortConfig.direction === "asc" ? "ascending" : "descending") : "none"}>
                      {renderSortHeader("Maturity Date", "maturityDate")}
                    </th>
                  )}
                  <th aria-sort={sortConfig.key === "currentValue" ? (sortConfig.direction === "asc" ? "ascending" : "descending") : "none"}>
                    {renderSortHeader("Current Value", "currentValue")}
                  </th>
                  <th aria-sort={sortConfig.key === "profit" ? (sortConfig.direction === "asc" ? "ascending" : "descending") : "none"}>
                    {renderSortHeader("Profit / Loss", "profit")}
                  </th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>

              </thead>


              <tbody>

                {sortedInvestments.map((investment) => {

                  const profit =
                    calculateProfit(investment)

                  return (

                    <tr key={investment.id}>

                      <td>
                        <strong>
                          {investment.name}
                        </strong>
                        <small className="investment-detail">
                          {investment.type === "Gold" && investment.goldWeightGrams != null
                            ? `${investment.goldWeightGrams} g`
                            : investment.type === "Fixed Deposit" && investment.investmentPeriodYears != null
                              ? `Matures ${investment.maturityDate}`
                              : investment.type === "Shares" && investment.sharesCount != null
                                ? `${investment.sharesCount} shares · Avg. ${formatCurrency(Number(investment.amountInvested) / Number(investment.sharesCount))}/share`
                                : investment.holderName || ""}
                        </small>
                      </td>

                      <td>
                        <span className="badge">
                          {investment.type}
                        </span>
                      </td>

                      <td className="amount">
                        {formatCurrency(
                          investment.amountInvested
                        )}
                      </td>

                      {investmentFilter === "Fixed Deposit" && (
                        <td>{investment.maturityDate || "—"}</td>
                      )}

                      <td className="amount">
                        {formatCurrency(
                          investment.currentValue
                        )}
                      </td>

                      <td
                        className={
                          profit >= 0
                            ? "profit-positive"
                            : "profit-negative"
                        }
                      >
                        {profit >= 0 ? "+" : ""}
                        {formatCurrency(profit)}
                      </td>

                      <td>

                        <span
                          className={`status-badge ${
                            investment.status
                              ?.toLowerCase()
                              .replace(/\s+/g, "-")
                          }`}
                        >
                          {investment.status}
                        </span>

                      </td>

                      <td>

                        <div className="action-buttons">

                          <button
                            className="icon-btn"
                            title="Edit"
                            aria-label={`Edit ${investment.name}`}
                            onClick={() =>
                              handleEdit(investment)
                            }
                          >
                            <RecordActionIcon action="edit" />
                          </button>

                          <button
                            className="icon-btn delete-btn"
                            title="Delete"
                            aria-label={`Delete ${investment.name}`}
                            onClick={() =>
                              handleDelete(
                                investment.id
                              )
                            }
                          >
                            <RecordActionIcon action="delete" />
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                })}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {isModalOpen && (
        <InvestmentForm
          key={editingInvestment?.id ?? `new-${newInvestmentType}`}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setEditingInvestment(null)
          }}
          onSubmit={handleSubmit}
          editingInvestment={editingInvestment}
          goldRate={goldRate}
          initialType={newInvestmentType}
        />
      )}

    </div>
  )
}

export default Investments