/**
 * hooks/useDebounce.ts — RAAH Admin
 * Delays updating a value until after the specified delay.
 * Used for search inputs to avoid firing API calls on every keystroke.
 *
 * Usage:
 *   const debouncedSearch = useDebounce(searchInput, 400)
 *   useEffect(() => { fetchData(debouncedSearch) }, [debouncedSearch])
 */

import { useState, useEffect } from "react"

export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}