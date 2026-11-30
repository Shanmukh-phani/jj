import { useCallback, useEffect, useState } from 'react'
import { useDebouncedValue } from './useDebouncedValue.js'

export function useAdminList(fetcher, { initialFilters = {}, limit = 10 } = {}) {
  const [items, setItems] = useState([])
  const [pagination, setPagination] = useState(null)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(initialFilters)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const debouncedSearch = useDebouncedValue(search, 300)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await fetcher({
        page,
        limit,
        search: debouncedSearch || undefined,
        ...filters,
      })
      setItems(data.items || [])
      setPagination(data.pagination || null)
    } catch (err) {
      setError(err.message || 'Failed to load data')
      setItems([])
      setPagination(null)
    } finally {
      setLoading(false)
    }
  }, [fetcher, page, limit, debouncedSearch, filters])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, filters])

  return {
    items,
    pagination,
    search,
    setSearch,
    filters,
    setFilters,
    page,
    setPage,
    loading,
    error,
    reload: load,
  }
}
