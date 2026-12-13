export function formatMoney(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}

export function formatPriceDelta(cents: number): string {
  return cents === 0 ? '' : `+${formatMoney(cents)}`
}

export function formatCount(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

export function formatItems(count: number): string {
  return formatCount(count, 'item', 'items')
}
