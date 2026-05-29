import { useQuery } from '@tanstack/react-query'
import { fetchDoctors } from '@/api/doctors'

export function useDoctors() {
  return useQuery({
    queryKey: ['doctors'],
    queryFn: fetchDoctors,
    staleTime: 5 * 60_000,
  })
}
