type NamedUser = { firstName?: string; lastName?: string; email?: string }

const firstChar = (text: string | undefined) => Array.from(text?.trim() ?? '')[0] ?? ''

export function userInitials(user: NamedUser) {
  const letters = firstChar(user.firstName) + firstChar(user.lastName) || firstChar(user.email) || '?'
  return letters.toLocaleUpperCase()
}

const DIGIT_COUNT = 8

function hslToRgb(hue: number, saturation: number, lightness: number) {
  const a = saturation * Math.min(lightness, 1 - lightness)
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12
    return lightness - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [channel(0), channel(8), channel(4)]
}

const toHex = (value: number) =>
  Math.round(value * 255)
    .toString(16)
    .padStart(2, '0')

function hash(text: string) {
  let value = 0x811c9dc5
  for (const char of text) {
    value ^= char.charCodeAt(0)
    value = Math.imul(value, 0x01000193)
  }
  value ^= value >>> 16
  value = Math.imul(value, 0x85ebca6b)
  value ^= value >>> 13
  value = Math.imul(value, 0xc2b2ae35)
  value ^= value >>> 16
  return value >>> 0
}

const SATURATIONS = [0.5, 0.6, 0.7]
const LIGHTNESSES = [0.36, 0.44, 0.52]

export function avatarBackground(keycloakId: string | undefined) {
  const digits = (keycloakId?.match(/\d/g) ?? []).reverse().slice(0, DIGIT_COUNT)
  while (digits.length < DIGIT_COUNT) digits.push('5')
  const value = hash(digits.join(''))
  const hue = value % 360
  const saturation = SATURATIONS[Math.floor(value / 360) % SATURATIONS.length]
  const lightness = LIGHTNESSES[Math.floor(value / 1080) % LIGHTNESSES.length]
  return `#${hslToRgb(hue, saturation, lightness).map(toHex).join('')}`
}

export const avatarColors = (keycloakId: string | undefined) => ({ backgroundColor: avatarBackground(keycloakId) })
