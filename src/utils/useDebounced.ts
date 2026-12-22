import { useEffect, useState } from 'react'

export function useDebounced(value: string, delayMs = 300) {
  const [settled, setSettled] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return value && settled
}
