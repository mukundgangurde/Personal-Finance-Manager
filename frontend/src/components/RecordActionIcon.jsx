function RecordActionIcon({ action }) {
  if (action === "delete") {
    return (
      <svg aria-hidden="true" className="record-action-icon" fill="none" viewBox="0 0 24 24">
        <path d="M4.5 7h15M9 7V4.5h6V7m2.5 0-.8 12H7.3L6.5 7m3.5 3.5v5m4-5v5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" className="record-action-icon" fill="none" viewBox="0 0 24 24">
      <path d="m14 5 5 5M4.5 19.5l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.7 15.8l-1.2 3.7Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
    </svg>
  )
}

export default RecordActionIcon
