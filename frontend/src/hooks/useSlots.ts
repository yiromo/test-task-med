import { useQuery } from '@tanstack/react-query'
import { fetchSlots } from '@/api/slots'

export function useSlots(doctorId: number | null, date: string | null) {
  return useQuery({
    queryKey: ['slots', doctorId, date],
    queryFn: () => {
      if (!doctorId || !date) {
        throw new Error('Doctor ID and date are required')
      }
      return fetchSlots(doctorId, date)
    },
    enabled: !!doctorId && !!date,
    staleTime: 30_000,
  })
}
