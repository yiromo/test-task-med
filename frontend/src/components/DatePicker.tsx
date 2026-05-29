'use client'

import { cn } from '@/lib/utils'

interface DatePickerProps {
  value: string
  onChange: (date: string) => void
  disabled?: boolean
}

export function DatePicker({ value, onChange, disabled = false }: DatePickerProps) {
  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-2">
      <label
        htmlFor="date-picker"
        className="text-sm font-medium text-slate-700"
      >
        Select Date
      </label>
      <input
        id="date-picker"
        type="date"
        value={value}
        min={today}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={cn(
          'flex h-11 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900',
          'focus:border-[#00B5E2] focus:outline-none focus:ring-2 focus:ring-[#00B5E2]/20',
          'disabled:cursor-not-allowed disabled:opacity-50 transition-all'
        )}
      />
    </div>
  )
}
