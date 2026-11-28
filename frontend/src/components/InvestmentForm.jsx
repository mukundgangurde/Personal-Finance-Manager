import { useState } from "react"

const TYPES = ["Gold", "Fixed Deposit", "Shares"]

const calculateMaturityDate = (date, years, months) => {
  if (!date) return ""
  const [year, month, day] = date.split("-").map(Number)
  const targetMonth = year * 12 + month - 1 + Number(years || 0) * 12 + Number(months || 0)
  const targetYear = Math.floor(targetMonth / 12)
  const monthIndex = targetMonth % 12
  const targetDay = Math.min(day, new Date(targetYear, monthIndex + 1, 0).getDate())
  return [
    targetYear,
    String(monthIndex + 1).padStart(2, "0"),
    String(targetDay).padStart(2, "0"),
  ].join("-")
}

const calculateMaturityValue = (amount, interestRate, years, months) => {
  const periodMonths = Number(years || 0) * 12 + Number(months || 0)
  if (!amount || !interestRate || periodMonths <= 0) return Number(amount || 0)
  return Number(amount) * Math.pow(1 + Number(interestRate) / 400, periodMonths / 3)
}

const getInitialForm = (investment, initialType) => investment
  ? {
      type: investment.type ?? "",
      name: investment.name ?? "",
      amountInvested: investment.amountInvested ?? "",
      currentValue: investment.currentValue ?? "",
      investmentDate: investment.investmentDate ?? "",
      maturityDate: investment.maturityDate ?? "",
      status: investment.status ?? "Active",
      description: investment.description ?? "",
      goldWeightGrams: investment.goldWeightGrams ?? "",
      holderName: investment.holderName ?? "",
      institution: investment.institution ?? "",
      interestRate: investment.interestRate ?? "",
      investmentPeriodYears: investment.investmentPeriodYears ?? "",
      investmentPeriodMonths: investment.investmentPeriodMonths ?? "",
      sharesCount: investment.sharesCount ?? "",
    }
  : {
      type: initialType ?? "Gold",
      name: "",
      amountInvested: "",
      currentValue: "",
      investmentDate: "",
      maturityDate: "",
      status: "Active",
      description: "",
      goldWeightGrams: "",
      holderName: "",
      institution: "",
      interestRate: "",
      investmentPeriodYears: "",
      investmentPeriodMonths: "",
      sharesCount: "",
    }

const getToday = () => {
  const today = new Date()
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-")
}

function InvestmentForm({ isOpen, onClose, onSubmit, editingInvestment, goldRate, initialType }) {
  const [form, setForm] = useState(() => getInitialForm(editingInvestment, initialType))
  const [maturityValueEdited, setMaturityValueEdited] = useState(() => {
    if (editingInvestment?.type !== "Fixed Deposit") return false
    const calculated = calculateMaturityValue(
      editingInvestment.amountInvested,
      editingInvestment.interestRate,
      editingInvestment.investmentPeriodYears,
      editingInvestment.investmentPeriodMonths,
    )
    return Boolean(editingInvestment.maturityValueManuallyEdited)
      || Math.abs(Number(editingInvestment.currentValue) - calculated) > 0.01
  })

  const updateField = (field, value) => setForm((previous) => ({ ...previous, [field]: value }))
  const maturityDate = calculateMaturityDate(
    form.investmentDate,
    form.investmentPeriodYears,
    form.investmentPeriodMonths,
  )
  const calculatedMaturityValue = calculateMaturityValue(
    form.amountInvested,
    form.interestRate,
    form.investmentPeriodYears,
    form.investmentPeriodMonths,
  )
  const goldCurrentValue = Number(form.goldWeightGrams || 0) * Number(goldRate || 0)
  const averagePurchasePrice = Number(form.sharesCount) > 0
    ? Number(form.amountInvested || 0) / Number(form.sharesCount)
    : 0
  const maxDate = getToday()
  const legacyType = form.type && (
    !TYPES.includes(form.type)
    || (editingInvestment?.type === "Gold" && editingInvestment.goldWeightGrams == null)
    || (editingInvestment?.type === "Fixed Deposit" && editingInvestment.investmentPeriodYears == null)
    || (editingInvestment?.type === "Shares" && editingInvestment.sharesCount == null)
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    const payload = {
      ...form,
      amountInvested: Number(form.amountInvested),
      currentValue: Number(
        form.type === "Gold" && !legacyType
          ? goldCurrentValue
          : form.type === "Fixed Deposit" && !legacyType && !maturityValueEdited
            ? calculatedMaturityValue
            : form.type === "Shares" && !legacyType
              ? editingInvestment
                ? form.currentValue
                : form.amountInvested
              : form.currentValue,
      ),
      investmentDate: form.investmentDate,
      maturityDate: form.type === "Fixed Deposit" && !legacyType
        ? maturityDate
        : form.maturityDate || null,
      goldWeightGrams: form.goldWeightGrams === "" ? null : Number(form.goldWeightGrams),
      interestRate: form.interestRate === "" ? null : Number(form.interestRate),
      investmentPeriodYears: form.investmentPeriodYears === "" ? null : Number(form.investmentPeriodYears),
      investmentPeriodMonths: form.investmentPeriodMonths === "" ? null : Number(form.investmentPeriodMonths),
      sharesCount: form.sharesCount === "" ? null : Number(form.sharesCount),
      maturityValueManuallyEdited: maturityValueEdited,
      status: legacyType ? form.status : "Active",
    }
    if (form.type === "Fixed Deposit" && !legacyType) payload.name = form.institution
    await onSubmit(payload)
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay">
      <div className="modal modal-large">
        <div className="modal-header">
          <div>
            <h2>{editingInvestment ? "Edit Investment" : "Add Investment"}</h2>
            <p>Record the details that match your investment type.</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="investment-type-heading">
            <span>Investment type</span>
            <strong>{legacyType ? `Legacy: ${form.type}` : form.type}</strong>
          </div>

          {form.type === "Gold" && !legacyType && (
            <>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="gold-name">Investment Name</label>
                  <input id="gold-name" value={form.name} onChange={(event) => updateField("name", event.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="gold-amount">Amount Invested</label>
                  <div className="input-prefix">
                    <span>₹</span>
                    <input id="gold-amount" type="number" step="0.01" min="0.01" value={form.amountInvested} onChange={(event) => updateField("amountInvested", event.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="gold-weight">Weight (grams)</label>
                  <input id="gold-weight" type="number" step="0.001" min="0.001" value={form.goldWeightGrams} onChange={(event) => updateField("goldWeightGrams", event.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="gold-date">Purchase Date</label>
                  <input id="gold-date" type="date" max={maxDate} value={form.investmentDate} onChange={(event) => updateField("investmentDate", event.target.value)} required />
                </div>
              </div>
              <p className="calculation-hint">
                Estimated current value: ₹{goldCurrentValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })} ({Number(form.goldWeightGrams || 0)} g × ₹{Number(goldRate || 0).toLocaleString("en-IN")}/g)
              </p>
            </>
          )}

          {form.type === "Fixed Deposit" && !legacyType && (
            <>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="fd-institution">Invested In (Bank/Institution)</label>
                  <input id="fd-institution" value={form.institution} onChange={(event) => updateField("institution", event.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="fd-holder">Holder Name</label>
                  <input id="fd-holder" value={form.holderName} onChange={(event) => updateField("holderName", event.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="fd-amount">Amount Deposited</label>
                  <div className="input-prefix">
                    <span>₹</span>
                    <input id="fd-amount" type="number" step="0.01" min="0.01" value={form.amountInvested} onChange={(event) => updateField("amountInvested", event.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="fd-rate">Interest Rate per Annum (%)</label>
                  <input id="fd-rate" type="number" min="0" max="100" step="0.01" value={form.interestRate} onChange={(event) => updateField("interestRate", event.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="fd-date">Investment Date</label>
                  <input id="fd-date" type="date" max={maxDate} value={form.investmentDate} onChange={(event) => updateField("investmentDate", event.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Investment Period</label>
                  <div className="period-inputs">
                    <label className="period-input">
                      <input aria-label="Period in years" type="number" min="0" max="100" value={form.investmentPeriodYears} onChange={(event) => updateField("investmentPeriodYears", event.target.value)} required />
                      <span>Years</span>
                    </label>
                    <label className="period-input">
                      <input aria-label="Period in months" type="number" min="0" max="11" value={form.investmentPeriodMonths} onChange={(event) => updateField("investmentPeriodMonths", event.target.value)} required />
                      <span>Months</span>
                    </label>
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="fd-maturity-date">Calculated Maturity Date</label>
                  <input id="fd-maturity-date" type="date" value={maturityDate} readOnly />
                </div>
                <div className="form-group">
                  <label htmlFor="fd-maturity-value">Estimated Maturity Value</label>
                  <div className="input-prefix">
                    <span>₹</span>
                    <input
                      id="fd-maturity-value"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={maturityValueEdited ? form.currentValue : calculatedMaturityValue.toFixed(2)}
                      onChange={(event) => {
                        setMaturityValueEdited(true)
                        updateField("currentValue", event.target.value)
                      }}
                      required
                    />
                  </div>
                  <small className="date-hint">Calculated with quarterly compounding. You can adjust the estimate.</small>
                </div>
              </div>
            </>
          )}

          {form.type === "Shares" && !legacyType && (
            <>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="shares-name">Company/Share Name</label>
                  <input id="shares-name" value={form.name} onChange={(event) => updateField("name", event.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="shares-holder">Holder Name</label>
                  <input id="shares-holder" value={form.holderName} onChange={(event) => updateField("holderName", event.target.value)} required />
                </div>
                <div className="form-group">
                  <label htmlFor="shares-amount">Amount Invested</label>
                  <div className="input-prefix">
                    <span>₹</span>
                    <input id="shares-amount" type="number" step="0.01" min="0.01" value={form.amountInvested} onChange={(event) => updateField("amountInvested", event.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="shares-count">Number of Shares</label>
                  <input id="shares-count" type="number" step="0.001" min="0.001" value={form.sharesCount} onChange={(event) => updateField("sharesCount", event.target.value)} required />
                  <small className="date-hint">Average purchase price: ₹{averagePurchasePrice.toLocaleString("en-IN", { maximumFractionDigits: 2 })} per share</small>
                </div>
                <div className="form-group">
                  <label htmlFor="shares-date">Purchase Date</label>
                  <input id="shares-date" type="date" max={maxDate} value={form.investmentDate} onChange={(event) => updateField("investmentDate", event.target.value)} required />
                </div>
              </div>
            </>
          )}

          {legacyType && (
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="legacy-name">Investment Name</label>
                <input id="legacy-name" value={form.name} onChange={(event) => updateField("name", event.target.value)} required />
              </div>
              <div className="form-group">
                <label htmlFor="legacy-amount">Amount Invested</label>
                <input id="legacy-amount" type="number" step="0.01" min="0.01" value={form.amountInvested} onChange={(event) => updateField("amountInvested", event.target.value)} required />
              </div>
              <div className="form-group">
                <label htmlFor="legacy-value">Current Value</label>
                <input id="legacy-value" type="number" step="0.01" min="0" value={form.currentValue} onChange={(event) => updateField("currentValue", event.target.value)} required />
              </div>
              <div className="form-group">
                <label htmlFor="legacy-date">Investment Date</label>
                <input id="legacy-date" type="date" max={maxDate} value={form.investmentDate} onChange={(event) => updateField("investmentDate", event.target.value)} required />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="investment-description">Description</label>
            <textarea id="investment-description" value={form.description} onChange={(event) => updateField("description", event.target.value)} rows="2" />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editingInvestment ? "Update Investment" : `Add ${form.type}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default InvestmentForm
