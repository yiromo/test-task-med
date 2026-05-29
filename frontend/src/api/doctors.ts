import { apiClient } from './client'
import type { Doctor } from '@/types/scheduling'

export async function fetchDoctors(): Promise<Doctor[]> {
  const response = await apiClient.get<Doctor[]>('/doctors/')
  return response.data
}
