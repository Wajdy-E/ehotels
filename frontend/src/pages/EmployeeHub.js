import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Briefcase, DoorOpen, KeyRound, Loader2, LogIn } from 'lucide-react';
import { api } from '../apiClient';
import { cn } from '../lib/cn';

function EmployeeHub() {
  const [employees, setEmployees] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roomData, setRoomData] = useState({ room_id: '', hotel_id: '', status: 'Available' });
  const [roomMsg, setRoomMsg] = useState(null);

  const [checkIn, setCheckIn] = useState({
    customer_id: '',
    room_id: '',
    hotel_id: '',
    start_date: '',
    employee_id: '',
  });
  const [checkInMsg, setCheckInMsg] = useState(null);

  const [walkIn, setWalkIn] = useState({
    customer_id: '',
    employee_id: '',
    room_id: '',
    hotel_id: '',
    start_date: '',
    end_date: '',
  });
  const [walkMsg, setWalkMsg] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [eRes, rRes] = await Promise.all([
        api.get('/api/reference/employees'),
        api.get('/api/reservations'),
      ]);
      setEmployees(eRes.data.employees || []);
      setReservations(rRes.data.reservations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onCheckIn = async (e) => {
    e.preventDefault();
    setCheckInMsg(null);
    try {
      const res = await api.post('/api/checkin', {
        customer_id: parseInt(checkIn.customer_id, 10),
        room_id: parseInt(checkIn.room_id, 10),
        hotel_id: parseInt(checkIn.hotel_id, 10),
        start_date: checkIn.start_date,
        employee_id: parseInt(checkIn.employee_id, 10),
      });
      setCheckInMsg({ type: 'ok', text: res.data.message || 'Done.' });
      refresh();
    } catch (ex) {
      const msg = ex.response?.data?.error || ex.message;
      setCheckInMsg({ type: 'err', text: String(msg) });
    }
  };

  const onWalkIn = async (e) => {
    e.preventDefault();
    setWalkMsg(null);
    try {
      const res = await api.post('/api/rent', {
        customer_id: parseInt(walkIn.customer_id, 10),
        employee_id: parseInt(walkIn.employee_id, 10),
        room_id: parseInt(walkIn.room_id, 10),
        hotel_id: parseInt(walkIn.hotel_id, 10),
        start_date: walkIn.start_date,
        end_date: walkIn.end_date,
      });
      setWalkMsg({ type: 'ok', text: res.data.message || 'Rented.' });
      refresh();
    } catch (ex) {
      const msg = ex.response?.data?.error || ex.message;
      setWalkMsg({ type: 'err', text: String(msg) });
    }
  };

  const onRoomStatus = async () => {
    setRoomMsg(null);
    try {
      const res = await api.put('/api/update-room-status', {
        room_id: parseInt(roomData.room_id, 10),
        hotel_id: parseInt(roomData.hotel_id, 10),
        status: roomData.status,
      });
      setRoomMsg({ type: 'ok', text: res.data.message || 'Updated.' });
    } catch (ex) {
      const msg = ex.response?.data?.error || ex.message;
      setRoomMsg({ type: 'err', text: String(msg) });
    }
  };

  const fillCheckIn = (r) => {
    setCheckIn({
      customer_id: String(r.Customer_RS_Number),
      room_id: String(r.Room_ID),
      hotel_id: String(r.Hotel_ID),
      start_date: r.Start_Date,
      employee_id: checkIn.employee_id || (employees[0] ? String(employees[0].RS_Number) : ''),
    });
    window.scrollTo({ top: document.getElementById('checkin-panel')?.offsetTop ?? 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-white shadow-card">
            <Briefcase className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-stone-900">Employee workspace</h1>
          <p className="mt-2 max-w-2xl text-stone-600">
            Check-in converts a booking to a rental. Walk-in creates a rental immediately.             Record payments under{' '}
            <Link to="/payment" className="font-semibold text-brand-700 hover:underline">
              Payment
            </Link>
            .
          </p>
        </div>
        <Link
          to="/sql-views"
          className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-800 shadow-sm hover:bg-sand-50"
        >
          SQL views
        </Link>
      </div>

      {loading ? (
        <div className="mt-10 flex items-center gap-2 text-stone-500">
          <Loader2 className="h-5 w-5 animate-spin text-brand-600" /> Loading…
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-card"
          >
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-stone-900">
              <KeyRound className="h-5 w-5 text-brand-600" />
              Active reservations
            </h2>
            <p className="mt-1 text-sm text-stone-500">Select “Prepare check-in” to fill the form below.</p>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-sand-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-3 py-2">Customer</th>
                    <th className="px-3 py-2">Hotel</th>
                    <th className="px-3 py-2">Room</th>
                    <th className="px-3 py-2">Start</th>
                    <th className="px-3 py-2">End</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {reservations.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-3 py-6 text-center text-stone-500">
                        No reservations.
                      </td>
                    </tr>
                  )}
                  {reservations.map((r) => (
                    <tr key={`${r.Customer_RS_Number}-${r.Room_ID}-${r.Hotel_ID}-${r.Start_Date}`}>
                      <td className="px-3 py-2">
                        {r.First_Name} {r.Last_Name} <span className="text-stone-400">({r.Customer_RS_Number})</span>
                      </td>
                      <td className="px-3 py-2">{r.Hotel_Name}</td>
                      <td className="px-3 py-2 font-mono text-xs">
                        {r.Room_ID} @ {r.Hotel_ID}
                      </td>
                      <td className="px-3 py-2">{r.Start_Date}</td>
                      <td className="px-3 py-2">{r.Finish_Date}</td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => fillCheckIn(r)}
                          className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
                        >
                          Prepare check-in
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.section>

          <motion.section
            id="checkin-panel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-brand-200 bg-brand-50/40 p-6 shadow-card"
          >
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-stone-900">
              <LogIn className="h-5 w-5 text-brand-600" />
              Check-in: booking → rental
            </h2>
            {checkInMsg && (
              <p
                className={cn(
                  'mt-3 rounded-lg px-3 py-2 text-sm',
                  checkInMsg.type === 'ok' ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'
                )}
              >
                {checkInMsg.text}
              </p>
            )}
            <form onSubmit={onCheckIn} className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-stone-600">Staff (checks guest in)</label>
                <select
                  required
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={checkIn.employee_id}
                  onChange={(e) => setCheckIn({ ...checkIn, employee_id: e.target.value })}
                >
                  <option value="">Select employee</option>
                  {employees.map((em) => (
                    <option key={em.RS_Number} value={em.RS_Number}>
                      {em.First_Name} {em.Last_Name} ({em.RS_Number})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600">Customer RS #</label>
                <input
                  required
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={checkIn.customer_id}
                  onChange={(e) => setCheckIn({ ...checkIn, customer_id: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600">Room ID</label>
                <input
                  required
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={checkIn.room_id}
                  onChange={(e) => setCheckIn({ ...checkIn, room_id: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600">Hotel ID</label>
                <input
                  required
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={checkIn.hotel_id}
                  onChange={(e) => setCheckIn({ ...checkIn, hotel_id: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-stone-600">Reservation start date (must match)</label>
                <input
                  required
                  type="date"
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={checkIn.start_date}
                  onChange={(e) => setCheckIn({ ...checkIn, start_date: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"
                >
                  Complete check-in
                </button>
              </div>
            </form>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-card"
          >
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-stone-900">
              <DoorOpen className="h-5 w-5 text-brand-600" />
              Walk-in rental (no booking)
            </h2>
            {walkMsg && (
              <p
                className={cn(
                  'mt-3 rounded-lg px-3 py-2 text-sm',
                  walkMsg.type === 'ok' ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'
                )}
              >
                {walkMsg.text}
              </p>
            )}
            <form onSubmit={onWalkIn} className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-stone-600">Employee</label>
                <select
                  required
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={walkIn.employee_id}
                  onChange={(e) => setWalkIn({ ...walkIn, employee_id: e.target.value })}
                >
                  <option value="">Select</option>
                  {employees.map((em) => (
                    <option key={em.RS_Number} value={em.RS_Number}>
                      {em.First_Name} {em.Last_Name} ({em.RS_Number})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600">Customer RS #</label>
                <input
                  required
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={walkIn.customer_id}
                  onChange={(e) => setWalkIn({ ...walkIn, customer_id: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600">Room ID</label>
                <input
                  required
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={walkIn.room_id}
                  onChange={(e) => setWalkIn({ ...walkIn, room_id: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600">Hotel ID</label>
                <input
                  required
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={walkIn.hotel_id}
                  onChange={(e) => setWalkIn({ ...walkIn, hotel_id: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600">Start</label>
                <input
                  required
                  type="date"
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={walkIn.start_date}
                  onChange={(e) => setWalkIn({ ...walkIn, start_date: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600">End</label>
                <input
                  required
                  type="date"
                  className="mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm"
                  value={walkIn.end_date}
                  onChange={(e) => setWalkIn({ ...walkIn, end_date: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700"
                >
                  Create rental
                </button>
              </div>
            </form>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-card"
          >
            <h2 className="font-display text-xl font-semibold text-stone-900">Room housekeeping status</h2>
            {roomMsg && (
              <p
                className={cn(
                  'mt-3 rounded-lg px-3 py-2 text-sm',
                  roomMsg.type === 'ok' ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'
                )}
              >
                {roomMsg.text}
              </p>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <input
                placeholder="Room ID"
                className="rounded-xl border-stone-200 text-sm shadow-sm"
                value={roomData.room_id}
                onChange={(e) => setRoomData({ ...roomData, room_id: e.target.value })}
              />
              <input
                placeholder="Hotel ID"
                className="rounded-xl border-stone-200 text-sm shadow-sm"
                value={roomData.hotel_id}
                onChange={(e) => setRoomData({ ...roomData, hotel_id: e.target.value })}
              />
              <select
                className="rounded-xl border-stone-200 text-sm shadow-sm"
                value={roomData.status}
                onChange={(e) => setRoomData({ ...roomData, status: e.target.value })}
              >
                <option value="Available">Available</option>
                <option value="Booked">Booked</option>
                <option value="Rented">Rented</option>
              </select>
            </div>
            <button
              type="button"
              onClick={onRoomStatus}
              className="mt-4 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 hover:bg-sand-50"
            >
              Update status
            </button>
          </motion.section>
        </div>
      )}
    </div>
  );
}

export default EmployeeHub;
