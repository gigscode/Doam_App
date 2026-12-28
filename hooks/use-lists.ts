'use client'

import useSWR from 'swr'
import { fetcher } from '@/lib/client'
import type { ListsPayload } from '@/lib/types'

export function useLists() {
  const { data, error, isLoading, mutate } = useSWR<ListsPayload>('/api/lists', fetcher, {
    revalidateOnFocus: true,
  })

  return {
    lists: data?.lists ?? [],
    error,
    isLoading,
    mutate,
  }
}
