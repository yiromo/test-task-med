'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { useBookAppointment } from '@/hooks/useBookAppointment'
import type { Slot } from '@/types/scheduling'

const bookingSchema = z.object({
  patient_name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(255, 'Name must be less than 255 characters'),
  patient_phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(
      /^\+?[1-9]\d{6,14}$/,
      'Please enter a valid international phone number (e.g. +77001234567)'
    ),
})

type BookingFormData = z.infer<typeof bookingSchema>

interface BookingModalProps {
  slot: Slot | null
  doctorId: number | null
  date: string | null
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  onError: (message: string) => void
}

export function BookingModal({
  slot,
  doctorId,
  date,
  isOpen,
  onClose,
  onSuccess,
  onError,
}: BookingModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    mode: 'onBlur',
  })

  const mutation = useBookAppointment({
    doctorId,
    date,
    onSuccess: () => {
      reset()
      onSuccess()
      onClose()
    },
    onError: (message, status) => {
      if (status === 409) {
        onError('This slot was just booked by someone else. Please choose another.')
      } else {
        onError(message)
      }
    },
  })

  React.useEffect(() => {
    if (isOpen) {
      reset()
    }
  }, [isOpen, reset])

  const onSubmit = (data: BookingFormData) => {
    if (!slot) return
    mutation.mutate({
      slot_id: slot.id,
      patient_name: data.patient_name,
      patient_phone: data.patient_phone,
    })
  }

  const timeString = slot
    ? new Date(slot.start_time).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    : ''

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-slate-900">
            Book Appointment
          </DialogTitle>
        </DialogHeader>
        {slot && (
          <div className="mb-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
            <p className="font-medium text-slate-900">{timeString}</p>
            <p className="mt-0.5 text-slate-500">{slot.duration_minutes} min</p>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="patient_name">Patient Name</Label>
            <Input
              id="patient_name"
              placeholder="Enter your full name"
              {...register('patient_name')}
              aria-invalid={errors.patient_name ? 'true' : 'false'}
            />
            {errors.patient_name && (
              <p className="text-xs text-red-600">{errors.patient_name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="patient_phone">Phone Number</Label>
            <Input
              id="patient_phone"
              type="tel"
              placeholder="+77001234567"
              {...register('patient_phone')}
              aria-invalid={errors.patient_phone ? 'true' : 'false'}
            />
            {errors.patient_phone && (
              <p className="text-xs text-red-600">{errors.patient_phone.message}</p>
            )}
          </div>

          {mutation.isError && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {mutation.error as string}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="h-4 w-4 animate-spin"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Booking...
                </span>
              ) : (
                'Book Appointment'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
