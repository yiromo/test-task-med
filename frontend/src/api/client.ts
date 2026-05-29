import axios, { AxiosError } from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api/v1'
const CLINIC_ID = process.env.NEXT_PUBLIC_CLINIC_ID || '1'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Clinic-Id': CLINIC_ID,
  },
})

export interface ApiErrorResponse {
  detail?: string
  message?: string
  error_code?: string
  [key: string]: unknown
}

export function getApiError(error: unknown): { message: string; status: number } {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorResponse>
    const status = axiosError.response?.status || 500
    const data = axiosError.response?.data
    const message =
      data?.detail ||
      data?.message ||
      axiosError.message ||
      'An unexpected error occurred'
    return { message, status }
  }
  if (error instanceof Error) {
    return { message: error.message, status: 500 }
  }
  return { message: 'An unexpected error occurred', status: 500 }
}
