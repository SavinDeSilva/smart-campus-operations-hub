/** Derive an in-app path from notification type + message (matches backend wording). */
export function pathForNotification(n) {
  const idMatch = n.message?.match(/#(\d+)/)
  const numericId = idMatch ? idMatch[1] : null

  switch (n.type) {
    case 'BOOKING':
      return '/bookings'
    case 'TICKET':
    case 'COMMENT':
      return numericId ? `/tickets/${numericId}` : '/tickets'
    case 'ANNOUNCEMENT':
    default:
      return '/notifications'
  }
}
