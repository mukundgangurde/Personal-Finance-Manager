function FinanceIcon({ name, className = "" }) {
  const iconPaths = {
    dashboard: (
      <>
        <rect x="3.75" y="3.75" width="6.25" height="6.25" rx="1.5" />
        <rect x="14" y="3.75" width="6.25" height="6.25" rx="1.5" />
        <rect x="3.75" y="14" width="6.25" height="6.25" rx="1.5" />
        <rect x="14" y="14" width="6.25" height="6.25" rx="1.5" />
      </>
    ),
    portfolio: (
      <>
        <path d="M4 19.25h16" />
        <path d="M6.5 16v-4.25M12 16V7.5M17.5 16V4.75" />
        <path d="m5.5 9.5 5.25-3.25 4.5 2 3.25-4" />
      </>
    ),
    expense: (
      <>
        <path d="M12 4.5v13" />
        <path d="m6.75 12.5 5.25 5.25 5.25-5.25" />
      </>
    ),
    income: (
      <>
        <path d="M12 19.5v-13" />
        <path d="m6.75 11.5 5.25-5.25 5.25 5.25" />
      </>
    ),
    transactions: (
      <>
        <path d="M7.5 5h10a2 2 0 0 1 2 2v12h-15V7a2 2 0 0 1 2-2Z" />
        <path d="M9 9h6M9 13h6M9 16.5h3" />
      </>
    ),
  }

  return (
    <svg
      aria-hidden="true"
      className={`finance-icon ${className}`.trim()}
      fill="none"
      focusable="false"
      viewBox="0 0 24 24"
    >
      <g
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      >
        {iconPaths[name] ?? iconPaths.portfolio}
      </g>
    </svg>
  )
}

export default FinanceIcon
