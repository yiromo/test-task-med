'use client'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import type { Slot } from '@/types/scheduling'

interface SlotCardProps {
  slot: Slot
  onBook: (slot: Slot) => void
}

export function SlotCard({ slot, onBook }: SlotCardProps) {
  const startTime = new Date(slot.start_time)
  const timeString = startTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })

  const isFree = slot.status === 'free'

  return (
    <div
      className={cn(
        'flex items-center justify-between rounded-xl border p-4 transition-all',
        isFree
          ? 'border-slate-200 bg-white hover:border-[#00B5E2]/30 hover:shadow-md'
          : 'border-slate-100 bg-slate-50'
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-lg text-sm font-semibold',
            isFree ? 'bg-[#00B5E2]/10 text-[#007AA5]' : 'bg-slate-100 text-slate-400'
          )}
        >
          {timeString}
        </div>
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-slate-900">
            {slot.duration_minutes} min
          </p>
          <span
            className={cn(
              'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
              isFree
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
                : 'bg-slate-100 text-slate-500 ring-1 ring-slate-500/10'
            )}
          >
            {isFree ? 'Free' : 'Booked'}
          </span>
        </div>
      </div>
      <Button
        size="sm"
        disabled={!isFree}
        onClick={() => onBook(slot)}
        className={cn(
          'min-w-[80px]',
          !isFree && 'opacity-0 pointer-events-none'
        )}
      >
        Book
      </Button>
    </div>
  )
}
