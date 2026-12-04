const currencyFormatter = new Intl.NumberFormat(
  'en-IN',
  {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }
)

export function formatCurrency(amount) {
  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount)
  ) {
    return '—'
  }

  return currencyFormatter.format(amount)
}