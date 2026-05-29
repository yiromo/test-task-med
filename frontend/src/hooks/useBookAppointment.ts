import { useMutation, useQueryClient } from '@tanstack/react-query'
import { bookAppointment } from '@/api/appointments'
import { getApiError } from '@/api/client'
import type { BookingRequest, Appointment } from '@/types/scheduling'

interface UseBookAppointmentOptions {
  doctorId: number | null
  date: string | null
  onSuccess?: (data: Appointment) => void
  onError?: (message: string, status: number) => void
}

export function useBookAppointment({
  doctorId,
  date,
  onSuccess,
  onError,
}: UseBookAppointmentOptions) {
  const queryClient = useQueryClient()

  return useMutation<Appointment, unknown, BookingRequest>({
    mutationFn: bookAppointment,
    onSuccess: (data) => {
      if (doctorId && date) {
        queryClient.invalidateQueries({ queryKey: ['slots', doctorId, date] })
      }
      onSuccess?.(data)
    },
    onError: (error) => {
      const { message, status } = getApiError(error)
      onError?.(message, status)
    },
  })
}
