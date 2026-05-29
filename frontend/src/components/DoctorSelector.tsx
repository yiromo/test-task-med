'use client'

import { cn } from '@/lib/utils'
import type { Doctor } from '@/types/scheduling'

interface DoctorSelectorProps {
  doctors: Doctor[] | undefined
  selectedDoctorId: number | null
  onSelect: (doctorId: number | null) => void
  isLoading: boolean
  disabled?: boolean
}

export function DoctorSelector({
  doctors,
  selectedDoctorId,
  onSelect,
  isLoading,
  disabled = false,
}: DoctorSelectorProps) {
  return (
    <div className="space-y-2">
      <label
        htmlFor="doctor-select"
        className="text-sm font-medium text-slate-700"
      >
        Select Doctor
      </label>
      <div className="relative">
        <select
          id="doctor-select"
          value={selectedDoctorId ?? ''}
          onChange={(e) => {
            const value = e.target.value
            onSelect(value ? Number(value) : null)
          }}
          disabled={isLoading || disabled}
          className={cn(
            'flex h-11 w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 pr-10 text-sm text-slate-900 ring-offset-white',
            'focus:border-[#00B5E2] focus:outline-none focus:ring-2 focus:ring-[#00B5E2]/20',
            'disabled:cursor-not-allowed disabled:opacity-50 transition-all',
            'cursor-pointer'
          )}
        >
          <option value="">{isLoading ? 'Loading doctors...' : 'Choose a doctor'}</option>
          {doctors?.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} — {doctor.specialization}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>
    </div>
  )
}
