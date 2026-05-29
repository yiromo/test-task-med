'use client'

import { SlotCard } from './SlotCard'
import type { Slot } from '@/types/scheduling'

interface SlotListProps {
  slots: Slot[] | undefined
  isLoading: boolean
  isError: boolean
  errorMessage: string
  onBook: (slot: Slot) => void
}

export function SlotList({
  slots,
  isLoading,
  isError,
  errorMessage,
  onBook,
}: SlotListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Available Slots</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-[88px] animate-pulse rounded-xl border border-slate-100 bg-slate-50"
            />
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-center">
        <p className="text-sm font-medium text-red-700">{errorMessage}</p>
        <p className="mt-1 text-xs text-red-600">
          Please try again later.
        </p>
      </div>
    )
  }

  if (!slots || slots.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mx-auto mb-3 text-slate-400"
        >
          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
          <line x1="16" x2="16" y1="2" y2="6" />
          <line x1="8" x2="8" y1="2" y2="6" />
          <line x1="3" x2="21" y1="10" y2="10" />
        </svg>
        <p className="text-sm font-medium text-slate-700">
          No slots available
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Please select a different doctor or date.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Available Slots</h2>
        <p className="text-sm text-slate-500">
          {slots.length} slot{slots.length !== 1 ? 's' : ''}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {slots.map((slot) => (
          <SlotCard key={slot.id} slot={slot} onBook={onBook} />
        ))}
      </div>
    </div>
  )
}
