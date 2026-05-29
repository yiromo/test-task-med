export interface Doctor {
  id: number
  name: string
  specialization: string
}

export type SlotStatus = 'free' | 'busy'

export interface Slot {
  id: number
  start_time: string
  duration_minutes: number
  status: SlotStatus
}

export interface BookingRequest {
  slot_id: number
  patient_name: string
  patient_phone: string
}

export interface Appointment {
  id: number
  slot_id: number
  patient_name: string
  patient_phone: string
  created_at: string
}

export interface ApiError {
  detail: string
  status: number
}
