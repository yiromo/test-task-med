import { apiClient } from './client'
import type { Slot } from '@/types/scheduling'

export async function fetchSlots(doctorId: number, date: string): Promise<Slot[]> {
  const response = await apiClient.get<Slot[]>(`/doctors/${doctorId}/slots/`, {
    params: { date },
  })
  return response.data
}
