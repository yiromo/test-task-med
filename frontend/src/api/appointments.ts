import { apiClient } from './client'
import type { BookingRequest, Appointment } from '@/types/scheduling'

export async function bookAppointment(payload: BookingRequest): Promise<Appointment> {
  const response = await apiClient.post<Appointment>('/appointments/', payload)
  return response.data
}
