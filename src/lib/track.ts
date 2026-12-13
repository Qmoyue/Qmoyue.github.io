export const trackNumber = (n: number) => String(n).padStart(2, '0')
export const loop = (index: number, length: number) => ((index % length) + length) % length
