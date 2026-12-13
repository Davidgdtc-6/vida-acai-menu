const base = import.meta.env.BASE_URL || '/'

export function assetUrl(path: string): string {
  return `${base}${path.replace(/^\//, '')}`
}

export function imageUrl(key: string, width: number): string {
  return assetUrl(`images/${key}-${width}.webp`)
}

export function imageSrcSet(key: string, widths: number[]): string {
  return widths.map((width) => `${imageUrl(key, width)} ${width}w`).join(', ')
}
