import React, { useState, useEffect } from 'react';
import { CalendarRange, Hash, XCircle, CheckCircle2, Wrench, Expand } from 'lucide-react';
import { api } from '../apiClient';
import { cn } from '../lib/cn';

function flagIsSet(v) {
  return v === true || v === 1 || v === '1';
}

function Booking({ room, customerId = '', onClose, defaultStartDate = '', defaultEndDate = '' }) {
  const [bookingData, setBookingData] = useState({
    customer_id: customerId || '',
    room_id: room.Room_ID,
    hotel_id: room.Hotel_ID,
    start_date: defaultStartDate || '',
    end_date: defaultEndDate || '',
    paid: false,
  });
  const [status, setStatus] = useState(null);

  useEffect(() => {
    setBookingData({
      customer_id: customerId || '',
      room_id: room.Room_ID,
      hotel_id: room.Hotel_ID,
      start_date: defaultStartDate || '',
      end_date: defaultEndDate || '',
      paid: false,
    });
    setStatus(null);
  }, [room.Room_ID, room.Hotel_ID, customerId, defaultStartDate, defaultEndDate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBookingData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleBooking = async () => {
    setStatus(null);
    try {
      const res = await api.post('/api/book', bookingData);
      setStatus({ type: 'ok', message: res.data.message || 'Booked successfully.' });
    } catch (error) {
      console.error('Error while booking the room:', error);
      setStatus({ type: 'err', message: 'Booking failed. Check IDs and dates, or try again.' });
    }
  };

  return (
    <div className="relative rounded-xl bg-white p-6 sm:p-8">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
          aria-label="Close booking panel"
        >
          <XCircle className="h-5 w-5" />
        </button>
      )}

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 pr-8">
        <div>
          <h2 className="font-display text-xl font-semibold text-stone-900">Complete booking</h2>
          <p className="mt-1 text-sm text-stone-500">
            {room.Hotel_Name} · Room {room.Room_ID}
          </p>
          {(flagIsSet(room.Expandable) || flagIsSet(room.Repairs_Need)) && (
            <div className="mt-2 flex flex-wrap gap-2">
              {flagIsSet(room.Expandable) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-900 ring-1 ring-teal-200/80">
                  <Expand className="h-3 w-3" strokeWidth={2.5} />
                  Expandable
                </span>
              )}
              {flagIsSet(room.Repairs_Need) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-950 ring-1 ring-amber-200/90">
                  <Wrench className="h-3 w-3" strokeWidth={2.5} />
                  Needs repairs
                </span>
              )}
            </div>
          )}
        </div>
        <div className="rounded-xl bg-sand-100 px-4 py-2 text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">From</p>
          <p className="text-lg font-bold text-brand-800">${Number(room.Price).toFixed(2)}</p>
        </div>
      </div>

      {status && (
        <div
          className={cn(
            'mb-6 flex items-start gap-3 rounded-xl px-4 py-3 text-sm',
            status.type === 'ok'
              ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200/80'
              : 'bg-red-50 text-red-900 ring-1 ring-red-200/80'
          )}
        >
          {status.type === 'ok' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0" />
          )}
          {status.message}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-stone-700">Customer ID (RS number)</label>
          <input
            type="text"
            name="customer_id"
            placeholder="e.g. 201"
            className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
            value={bookingData.customer_id}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-stone-700">
            <Hash className="h-4 w-4 text-brand-600" />
            Room ID
          </label>
          <input
            type="text"
            name="room_id"
            readOnly
            className="block w-full rounded-xl border-stone-200 bg-stone-50 text-stone-600"
            value={bookingData.room_id}
          />
        </div>
        <div>
          <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-stone-700">
            <Hash className="h-4 w-4 text-brand-600" />
            Hotel ID
          </label>
          <input
            type="text"
            name="hotel_id"
            readOnly
            className="block w-full rounded-xl border-stone-200 bg-stone-50 text-stone-600"
            value={bookingData.hotel_id}
          />
        </div>
        <div>
          <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-stone-700">
            <CalendarRange className="h-4 w-4 text-brand-600" />
            Check-in
          </label>
          <input
            type="date"
            name="start_date"
            className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
            value={bookingData.start_date}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-stone-700">
            <CalendarRange className="h-4 w-4 text-brand-600" />
            Check-out
          </label>
          <input
            type="date"
            name="end_date"
            className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
            value={bookingData.end_date}
            onChange={handleChange}
            required
          />
        </div>
        <div className="sm:col-span-2 flex items-center gap-3 rounded-xl border border-stone-200 bg-sand-50/80 px-4 py-3">
          <input
            type="checkbox"
            name="paid"
            id="paid"
            className="h-4 w-4 rounded border-stone-300 text-brand-600 focus:ring-brand-500"
            checked={bookingData.paid}
            onChange={handleChange}
          />
          <label htmlFor="paid" className="text-sm font-medium text-stone-700">
            Mark as paid (demo flag)
          </label>
        </div>
      </div>

      <button
        type="button"
        onClick={handleBooking}
        className="mt-8 w-full rounded-xl bg-brand-600 px-4 py-3.5 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 sm:w-auto sm:min-w-[200px]"
      >
        Confirm booking
      </button>
    </div>
  );
}

export default Booking;
