'use client'

import * as React from 'react'
import { useDoctors } from '@/hooks/useDoctors'
import { useSlots } from '@/hooks/useSlots'
import { DoctorSelector } from '@/components/DoctorSelector'
import { DatePicker } from '@/components/DatePicker'
import { SlotList } from '@/components/SlotList'
import { BookingModal } from '@/components/BookingModal'
import { useToast } from '@/components/ui/Toast'
import { getApiError } from '@/api/client'
import type { Slot } from '@/types/scheduling'

export default function HomePage() {
  const [selectedDoctorId, setSelectedDoctorId] = React.useState<number | null>(null)
  const [selectedDate, setSelectedDate] = React.useState(() => {
    return new Date().toISOString().split('T')[0]
  })
  const [bookingSlot, setBookingSlot] = React.useState<Slot | null>(null)
  const [isModalOpen, setIsModalOpen] = React.useState(false)

  const { showToast } = useToast()

  const {
    data: doctors,
    isLoading: isDoctorsLoading,
    isError: isDoctorsError,
    error: doctorsError,
  } = useDoctors()

  const {
    data: slots,
    isLoading: isSlotsLoading,
    isError: isSlotsError,
    error: slotsError,
  } = useSlots(selectedDoctorId, selectedDate)

  const handleBook = (slot: Slot) => {
    setBookingSlot(slot)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setBookingSlot(null)
  }

  const handleBookingSuccess = () => {
    showToast('Appointment booked successfully', 'success')
  }

  const handleBookingError = (message: string) => {
    showToast(message, 'error')
  }

  const doctorsErrorMessage = isDoctorsError
    ? getApiError(doctorsError).message
    : ''
  const slotsErrorMessage = isSlotsError
    ? getApiError(slotsError).message
    : ''

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00B5E2]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M8 21h8a2 2 0 0 0 2-2v-6.5a1 1 0 0 0-.3-.7l-6-6a1 1 0 0 0-1.4 0l-6 6a1 1 0 0 0-.3.7V19a2 2 0 0 0 2 2Z" />
                <path d="M10 21v-6h4v6" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">Med Schedule</h1>
              <p className="text-xs text-slate-500">Clinic Appointment Booking</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Book an Appointment
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Select a doctor and date to see available slots
          </p>
        </div>

        {/* Error Banner for Doctors */}
        {isDoctorsError && (
          <div className="mb-6 rounded-xl border border-red-100 bg-red-50 p-4 text-center">
            <p className="text-sm font-medium text-red-700">{doctorsErrorMessage}</p>
            <p className="mt-1 text-xs text-red-600">
              Unable to load doctors. Please try again later.
            </p>
          </div>
        )}

        {/* Filters */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <DoctorSelector
            doctors={doctors}
            selectedDoctorId={selectedDoctorId}
            onSelect={setSelectedDoctorId}
            isLoading={isDoctorsLoading}
            disabled={isDoctorsError}
          />
          <DatePicker
            value={selectedDate}
            onChange={setSelectedDate}
            disabled={isDoctorsError}
          />
        </div>

        {/* Slot List */}
        {selectedDoctorId && (
          <SlotList
            slots={slots}
            isLoading={isSlotsLoading}
            isError={isSlotsError}
            errorMessage={slotsErrorMessage}
            onBook={handleBook}
          />
        )}

        {/* Empty State when no doctor selected */}
        {!selectedDoctorId && !isDoctorsLoading && !isDoctorsError && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mx-auto mb-4 text-[#00B5E2]"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <p className="text-sm font-medium text-slate-700">
              Select a doctor and date to view available slots
            </p>
          </div>
        )}
      </main>

      {/* Booking Modal */}
      <BookingModal
        slot={bookingSlot}
        doctorId={selectedDoctorId}
        date={selectedDate}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSuccess={handleBookingSuccess}
        onError={handleBookingError}
      />
    </div>
  )
}
