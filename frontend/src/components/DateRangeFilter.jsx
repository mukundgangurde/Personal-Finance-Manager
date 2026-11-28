const FILTER_OPTIONS = [
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["last-7-days", "Last 7 Days"],
  ["current-month", "Current Month"],
  ["previous-month", "Previous Month"],
  ["current-year", "Current Year"],
  ["previous-year", "Previous Year"],
  ["custom", "Custom Date Range"],
]

function DateRangeFilter({ value, onChange, fromDate, toDate, onFromDateChange, onToDateChange }) {
  const invalidRange = value === "custom" && fromDate && toDate && fromDate > toDate

  return (
    <div className="date-filter">
      <label className="date-filter-select">
        <span>Date range</span>
        <span className="date-filter-control">
          <select
            id="date-range-filter"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-label="Select date range"
          >
            {FILTER_OPTIONS.map(([option, label]) => (
              <option key={option} value={option}>{label}</option>
            ))}
          </select>
          <svg className="date-filter-chevron" viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </label>
      {value === "custom" && (
        <div className="date-filter-custom">
          <label>
            <span>From</span>
            <input type="date" value={fromDate} max={toDate || undefined} onChange={(event) => onFromDateChange(event.target.value)} />
          </label>
          <label>
            <span>To</span>
            <input type="date" value={toDate} min={fromDate || undefined} onChange={(event) => onToDateChange(event.target.value)} />
          </label>
          {invalidRange && <small className="date-filter-error">The start date must be on or before the end date.</small>}
        </div>
      )}
    </div>
  )
}

export default DateRangeFilter
