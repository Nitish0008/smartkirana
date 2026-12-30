const LOOSE_UNITS = ['kg', 'L']

export function isLooseUnit(unit) {
  return LOOSE_UNITS.includes(unit)
}

export function roundQty(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.round(num * 1000) / 1000
}

export function roundMoney(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.round(num * 100) / 100
}

export function formatQty(qty, unit = 'pcs') {
  const clean = roundQty(qty)
  if (unit === 'kg' && clean > 0 && clean < 1) {
    return `${Math.round(clean * 1000)} g`
  }
  if (unit === 'L' && clean > 0 && clean < 1) {
    return `${Math.round(clean * 1000)} ml`
  }
  return `${clean} ${unit}`
}

export function formatWeightDetail(qty, unit = 'kg') {
  const clean = roundQty(qty)
  if (unit === 'kg') {
    const grams = Math.round(clean * 1000)
    return clean < 1 ? `${grams} g (${clean} kg)` : `${clean} kg (${grams} g)`
  }
  if (unit === 'L') {
    const ml = Math.round(clean * 1000)
    return clean < 1 ? `${ml} ml (${clean} L)` : `${clean} L (${ml} ml)`
  }
  return `${clean} ${unit}`
}

export function getQuickPresets(unit) {
  if (unit === 'kg') {
    return [
      { label: '250g', qty: 0.25 },
      { label: '500g', qty: 0.5 },
      { label: '750g', qty: 0.75 },
      { label: '1 kg', qty: 1 },
      { label: '2 kg', qty: 2 },
      { label: '5 kg', qty: 5 },
    ]
  }
  if (unit === 'L') {
    return [
      { label: '250ml', qty: 0.25 },
      { label: '500ml', qty: 0.5 },
      { label: '750ml', qty: 0.75 },
      { label: '1 L', qty: 1 },
      { label: '2 L', qty: 2 },
    ]
  }
  return []
}
