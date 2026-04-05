import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, DoorOpen } from 'lucide-react';
import { api } from '../apiClient';

function EmployeeDashboard() {
  const [roomData, setRoomData] = useState({
    room_id: '',
    hotel_id: '',
    status: 'Available',
  });
  const [message, setMessage] = useState(null);

  const handleUpdate = async () => {
    setMessage(null);
    try {
      const res = await api.put('/api/update-room-status', roomData);
      setMessage({ type: 'ok', text: res.data.message || 'Updated.' });
    } catch (e) {
      console.error(e);
      setMessage({ type: 'err', text: 'Update failed. Check room/hotel IDs and API.' });
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-white shadow-card">
        <Briefcase className="h-6 w-6" />
      </div>
      <h1 className="font-display text-3xl font-semibold text-stone-900">Staff tools</h1>
      <p className="mt-2 text-stone-600">Update room availability after housekeeping or check-in.</p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-10 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-card sm:p-8"
      >
        {message && (
          <div
            className={`mb-6 rounded-xl px-4 py-3 text-sm ${
              message.type === 'ok'
                ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
                : 'bg-red-50 text-red-900 ring-1 ring-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="space-y-5">
          <div>
            <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-stone-700">
              <DoorOpen className="h-4 w-4 text-brand-600" />
              Room ID
            </label>
            <input
              type="text"
              className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
              value={roomData.room_id}
              onChange={(e) => setRoomData({ ...roomData, room_id: e.target.value })}
              placeholder="e.g. 2"
            />
          </div>
          <div>
            <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-stone-700">
              <DoorOpen className="h-4 w-4 text-brand-600" />
              Hotel ID
            </label>
            <input
              type="text"
              className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
              value={roomData.hotel_id}
              onChange={(e) => setRoomData({ ...roomData, hotel_id: e.target.value })}
              placeholder="e.g. 1001"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">New status</label>
            <select
              className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
              value={roomData.status}
              onChange={(e) => setRoomData({ ...roomData, status: e.target.value })}
            >
              <option value="Available">Available</option>
              <option value="Booked">Booked</option>
              <option value="Rented">Rented</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleUpdate}
          className="mt-8 w-full rounded-xl bg-brand-600 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          Update room status
        </button>
      </motion.div>
    </div>
  );
}

export default EmployeeDashboard;
