import { useEffect, useState } from "react"
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

import {
  getDashboardSummary,
  getExpenses,
  getIncome,
  getInvestments,
} from "../services/api"
import ArrowIcon from "../components/ArrowIcon"
import FinanceIcon from "../components/FinanceIcon"
import { useTheme } from "../context/useTheme"

const CATEGORY_COLORS = ["#c05a5a", "#7656bb", "#41689b", "#19805f", "#d18b36", "#4b8fa6", "#bb658c", "#6f8a48"]

function BreakdownChart({ title, subtitle, data, loading, error, formatCurrency, tooltipStyle }) {
  const total = data.reduce((sum, item) => sum + item.amount, 0)
  const compactTotal = new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(total)

  return (
    <article className="dashboard-chart-card">
      <div className="dashboard-chart-heading">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      {loading ? (
        <div className="dashboard-breakdown-empty">
          <div className="loading-spinner"></div>
          <p>Loading breakdown...</p>
        </div>
      ) : error ? (
        <div className="dashboard-breakdown-empty">
          <p>{error}</p>
        </div>
      ) : data.length === 0 ? (
        <div className="dashboard-breakdown-empty">
          <p>No records to show yet.</p>
        </div>
      ) : (
        <div className="dashboard-breakdown-content">
          <div className="dashboard-breakdown-pie">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="54%"
                  outerRadius="84%"
                  paddingAngle={data.length > 1 ? 2 : 0}
                  stroke="none"
                >
                  {data.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(amount, name) => [formatCurrency(amount), name]}
                  contentStyle={tooltipStyle}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="dashboard-breakdown-total">
              <strong>₹{compactTotal}</strong>
              <span>Total</span>
            </div>
          </div>
          <div className="dashboard-breakdown-legend">
            {data.map((item, index) => (
              <div className="dashboard-breakdown-legend-item" key={item.name} title={item.name}>
                <span
                  className="dashboard-breakdown-swatch"
                  style={{ backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }}
                />
                <span className="dashboard-breakdown-name">{item.name}</span>
                <strong>{formatCurrency(item.amount)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}

function Dashboard() {

  const { theme } = useTheme()
  const [summary, setSummary] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [income, setIncome] = useState([])
  const [investments, setInvestments] = useState([])

  const [loading, setLoading] = useState(true)
  const [breakdownsLoading, setBreakdownsLoading] = useState(true)

  const [error, setError] = useState("")
  const [breakdownsError, setBreakdownsError] = useState("")


  useEffect(() => {
    let active = true

    const loadDashboard = async () => {

      try {

        const data = await getDashboardSummary()

        if (active) setSummary(data)

      } catch (err) {

        console.error(err)

        if (active) setError("Unable to load dashboard data.")

      } finally {

        if (active) setLoading(false)

      }
    }

    const loadBreakdowns = async () => {
      try {
        const [expenseData, incomeData, investmentData] = await Promise.all([
          getExpenses(),
          getIncome(),
          getInvestments(),
        ])
        if (active) {
          setExpenses(expenseData)
          setIncome(incomeData)
          setInvestments(investmentData)
        }
      } catch (err) {
        console.error(err)
        if (active) setBreakdownsError("Unable to load chart breakdowns.")
      } finally {
        if (active) setBreakdownsLoading(false)
      }
    }

    loadDashboard()
    loadBreakdowns()

    return () => {
      active = false
    }
  }, [])


  const formatCurrency = (amount) => {

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount || 0)

  }

  const groupRecords = (records, getName, getAmount) => Object.values(
    records.reduce((groups, record) => {
      const name = getName(record)?.trim() || "Uncategorized"
      const key = name.toLowerCase()
      groups[key] ??= { name, amount: 0 }
      groups[key].amount += Number(getAmount(record) || 0)
      return groups
    }, {})
  ).sort((first, second) => second.amount - first.amount)

  const expensesByCategory = groupRecords(
    expenses,
    (expense) => expense.category,
    (expense) => expense.amount
  )
  const incomeBySource = groupRecords(
    income,
    (item) => item.source,
    (item) => item.amount
  )
  const investmentsByType = groupRecords(
    investments,
    (investment) => investment.type,
    (investment) => investment.currentValue ?? investment.amountInvested
  )

  const chartTooltipStyle = {
    backgroundColor: theme === "dark" ? "#1a2535" : "#ffffff",
    border: `1px solid ${theme === "dark" ? "#3b485b" : "#e2e7ef"}`,
    borderRadius: 10,
    color: theme === "dark" ? "#e5eaf2" : "#273449",
    boxShadow: "0 8px 24px rgba(20, 32, 50, 0.12)",
  }


  if (loading) {

    return (
      <div className="page">

        <div className="dashboard-loading">

          <div className="loading-spinner"></div>

          <p>Loading your financial overview...</p>

        </div>

      </div>
    )

  }


  if (error) {

    return (
      <div className="page">

        <div className="error-message">
          {error}
        </div>

      </div>
    )

  }


  return (
    <div className="page">

      <div className="page-header">

        <div>

          <span className="page-kicker">YOUR MONEY, AT A GLANCE</span>
          <h1>Financial Overview</h1>

          <p>
            A clear view of your income, spending, and investments.
          </p>

        </div>

      </div>


      <div className="summary-grid">

        <div className="summary-card income-summary">

          <div className="summary-card-top">
            <span className="summary-label">
              Total Income
            </span>

            <span className="summary-icon income-icon">
              <ArrowIcon direction="up" />
            </span>
          </div>

          <h2>
            {formatCurrency(summary.totalIncome)}
          </h2>

          <p className="summary-description">
            Money received
          </p>

        </div>


        <div className="summary-card expense-summary">

          <div className="summary-card-top">

            <span className="summary-label">
              Total Expenses
            </span>

            <span className="summary-icon expense-icon">
              <ArrowIcon direction="down" />
            </span>

          </div>

          <h2>
            {formatCurrency(summary.totalExpense)}
          </h2>

          <p className="summary-description">
            Money spent
          </p>

        </div>


        <div className="summary-card balance-summary">

          <div className="summary-card-top">

            <span className="summary-label">
              Balance
            </span>

            <span className="summary-icon balance-icon">
              ₹
            </span>

          </div>

          <h2>
            {formatCurrency(summary.balance)}
          </h2>

          <p className="summary-description">
            Income minus expenses
          </p>

        </div>


        <div className="summary-card investment-summary">

          <div className="summary-card-top">

            <span className="summary-label">
              Total Invested
            </span>

            <span className="summary-icon investment-icon">
              <FinanceIcon name="portfolio" />
            </span>

          </div>

          <h2>
            {formatCurrency(summary.totalInvested)}
          </h2>

          <p className="summary-description">
            Principal invested
          </p>

        </div>

      </div>


      <div className="summary-grid secondary-grid">

        <div className="summary-card wide-card portfolio-summary">

          <div className="summary-card-top">

            <span className="summary-label">
              Current Investment Value
            </span>

            <span className="summary-icon investment-icon">
              <FinanceIcon name="portfolio" />
            </span>

          </div>

          <h2>
            {formatCurrency(
              summary.currentInvestmentValue
            )}
          </h2>

          <p className="summary-description">
            Current portfolio value
          </p>

        </div>


        <div className="summary-card wide-card returns-summary">

          <div className="summary-card-top">

            <span className="summary-label">
              Investment Profit / Loss
            </span>

            <span className="summary-icon profit-icon">
              <ArrowIcon direction="up-right" />
            </span>

          </div>

          <h2
            className={
              summary.investmentProfit >= 0
                ? "profit-positive"
                : "profit-negative"
            }
          >
            {summary.investmentProfit >= 0
              ? "+"
              : ""}
            {formatCurrency(
              summary.investmentProfit
            )}
          </h2>

          <p className="summary-description">
            Current value minus invested amount
          </p>

        </div>

      </div>

      <section className="dashboard-charts" aria-label="Financial charts">
        <BreakdownChart
          title="Expenses"
          subtitle="Breakdown by category"
          data={expensesByCategory}
          loading={breakdownsLoading}
          error={breakdownsError}
          formatCurrency={formatCurrency}
          tooltipStyle={chartTooltipStyle}
        />
        <BreakdownChart
          title="Income"
          subtitle="Breakdown by source"
          data={incomeBySource}
          loading={breakdownsLoading}
          error={breakdownsError}
          formatCurrency={formatCurrency}
          tooltipStyle={chartTooltipStyle}
        />
        <BreakdownChart
          title="Investments"
          subtitle="Current value by type"
          data={investmentsByType}
          loading={breakdownsLoading}
          error={breakdownsError}
          formatCurrency={formatCurrency}
          tooltipStyle={chartTooltipStyle}
        />
      </section>


      <div className="dashboard-info">

        <div className="info-card">

          <div className="info-icon">
            ✓
          </div>

          <div>

            <h3>
              Stay on top of your finances
            </h3>

            <p>
              Track your income, expenses and
              investments from one place.
            </p>

          </div>

        </div>

      </div>

    </div>
  )
}

export default Dashboard