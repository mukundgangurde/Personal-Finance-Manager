const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export const getDateRange = (filter, fromDate, toDate, now = new Date()) => {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let start
  let end = today

  switch (filter) {
    case "today":
      start = today
      break
    case "yesterday":
      start = new Date(today)
      start.setDate(start.getDate() - 1)
      end = start
      break
    case "last-7-days":
      start = new Date(today)
      start.setDate(start.getDate() - 6)
      break
    case "current-month":
      start = new Date(today.getFullYear(), today.getMonth(), 1)
      break
    case "previous-month":
      start = new Date(today.getFullYear(), today.getMonth() - 1, 1)
      end = new Date(today.getFullYear(), today.getMonth(), 0)
      break
    case "current-year":
      start = new Date(today.getFullYear(), 0, 1)
      break
    case "previous-year":
      start = new Date(today.getFullYear() - 1, 0, 1)
      end = new Date(today.getFullYear() - 1, 11, 31)
      break
    case "custom":
      if (!fromDate || !toDate || fromDate > toDate) return null
      return { from: fromDate, to: toDate }
    default:
      return null
  }

  return { from: formatDate(start), to: formatDate(end) }
}

export const filterRecordsByDate = (records, range) => {
  if (!range) return []
  return records.filter((record) => record.date >= range.from && record.date <= range.to)
}
