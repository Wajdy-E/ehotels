import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search as SearchIcon,
  MapPin,
  Users,
  Loader2,
  Hotel,
  X,
  ChevronDown,
  ChevronUp,
  Wrench,
  Expand,
} from 'lucide-react';
import { api } from '../apiClient';
import Booking from '../components/Booking';
import { cn } from '../lib/cn';

function roomRowKey(room) {
  return `${room.Hotel_ID}-${room.Room_ID}`;
}

/** SQLite / API may send 0/1 or true/false */
function flagIsSet(v) {
  return v === true || v === 1 || v === '1';
}

function normalizeCriteria(c, hotelIdFromUrl) {
  const cap = parseInt(c.capacity, 10);
  const payload = {
    address: (c.address || '').trim(),
    capacity: Number.isFinite(cap) && cap > 0 ? cap : 1,
    start_date: (c.start_date || '').trim(),
    end_date: (c.end_date || '').trim(),
    hotel_group_id: c.hotel_group_id === '' || c.hotel_group_id == null ? '' : c.hotel_group_id,
    category: (c.category || '').trim(),
    min_price: (c.min_price || '').toString().trim(),
    max_price: (c.max_price || '').toString().trim(),
    min_total_rooms: (c.min_total_rooms || '').toString().trim(),
    max_total_rooms: (c.max_total_rooms || '').toString().trim(),
  };
  if (hotelIdFromUrl != null) {
    payload.hotel_id = hotelIdFromUrl;
  }
  return payload;
}

function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const hotelIdFocus = searchParams.get('hotelId');
  const hotelNameFocus = searchParams.get('hotelName');

  const focusedHotelId = useMemo(() => {
    if (!hotelIdFocus) return null;
    const n = parseInt(hotelIdFocus, 10);
    return Number.isFinite(n) ? n : null;
  }, [hotelIdFocus]);

  const [criteria, setCriteria] = useState({
    address: '',
    capacity: 1,
    start_date: '',
    end_date: '',
    hotel_group_id: '',
    category: '',
    min_price: '',
    max_price: '',
    min_total_rooms: '',
    max_total_rooms: '',
  });

  const [chains, setChains] = useState([]);
  const [categories, setCategories] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [expandedRoomKey, setExpandedRoomKey] = useState(null);
  const [loading, setLoading] = useState(false);

  const bookingPanelRef = useRef(null);

  const focusHotelLabel =
    hotelNameFocus?.trim() ||
    rooms.find((r) => r.Hotel_ID === focusedHotelId)?.Hotel_Name ||
    (focusedHotelId != null ? `Hotel #${focusedHotelId}` : '');

  const clearPropertyFocus = useCallback(() => {
    setSearchParams({});
    setSelectedRoom(null);
  }, [setSearchParams]);

  const runSearch = useCallback(async (payload) => {
    setLoading(true);
    try {
      const res = await api.post('/api/search', payload);
      setRooms(res.data.rooms || []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      setRooms([]);
      alert('Could not load rooms. Is the Flask backend running on port 5000?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cRes, catRes] = await Promise.all([
          api.get('/api/reference/chains'),
          api.get('/api/reference/categories'),
        ]);
        if (!cancelled) {
          setChains(cRes.data.chains || []);
          setCategories(catRes.data.categories || []);
        }
      } catch (e) {
        console.error(e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const searchPayload = useMemo(
    () => normalizeCriteria(criteria, focusedHotelId),
    [criteria, focusedHotelId]
  );

  useEffect(() => {
    const t = window.setTimeout(() => runSearch(searchPayload), 320);
    return () => window.clearTimeout(t);
  }, [searchPayload, runSearch]);

  useEffect(() => {
    setSelectedRoom(null);
  }, [focusedHotelId]);

  useEffect(() => {
    if (!selectedRoom) return undefined;
    const timer = window.setTimeout(() => {
      bookingPanelRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 320);
    return () => window.clearTimeout(timer);
  }, [selectedRoom]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-10">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
          Search stays
        </h1>
        <p className="mt-2 max-w-2xl text-stone-600">
          Set <strong>check-in / check-out</strong> to filter by real availability (no overlapping bookings or
          rentals). Adjust any field — results refresh automatically. Chain, category, price, and hotel size
          filters follow the project specification.
        </p>
      </header>

      {focusedHotelId != null && (
        <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-brand-200 bg-brand-50/90 px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-800">Selected property</p>
            <p className="mt-1 font-display text-lg font-semibold text-stone-900">{focusHotelLabel}</p>
            <p className="mt-0.5 text-sm text-stone-600">
              Showing this hotel only ({rooms.length} {rooms.length === 1 ? 'room' : 'rooms'}).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={clearPropertyFocus}
              className="inline-flex items-center gap-2 rounded-xl border border-brand-300 bg-white px-4 py-2.5 text-sm font-semibold text-brand-900 shadow-sm transition hover:bg-brand-50"
            >
              <X className="h-4 w-4" />
              Show all properties
            </button>
            <Link
              to="/"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-600 underline-offset-4 hover:text-stone-900 hover:underline"
            >
              Back to home
            </Link>
          </div>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-4 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-card max-h-[calc(100vh-6rem)] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">All criteria</h2>
              {loading && <Loader2 className="h-5 w-5 shrink-0 animate-spin text-brand-600" />}
            </div>

            <div className="space-y-4 border-b border-stone-100 pb-4">
              <p className="text-xs font-semibold text-stone-500">Dates (optional)</p>
              <label className="block text-sm font-medium text-stone-700">Check-in</label>
              <input
                type="date"
                className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                value={criteria.start_date}
                onChange={(e) => setCriteria({ ...criteria, start_date: e.target.value })}
              />
              <label className="block text-sm font-medium text-stone-700">Check-out</label>
              <input
                type="date"
                className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                value={criteria.end_date}
                onChange={(e) => setCriteria({ ...criteria, end_date: e.target.value })}
              />
              <p className="text-xs text-stone-500">
                Leave both empty to show only rooms currently marked <strong>Available</strong> (no date overlap
                check).
              </p>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                <MapPin className="h-4 w-4 text-brand-600" />
                Area / address contains
              </label>
              <input
                type="text"
                placeholder="e.g. Montreal, Toronto…"
                className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                value={criteria.address}
                onChange={(e) => setCriteria({ ...criteria, address: e.target.value })}
              />
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                <Users className="h-4 w-4 text-brand-600" />
                Min. capacity (guests)
              </label>
              <input
                type="number"
                min={1}
                className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                value={criteria.capacity}
                onChange={(e) => setCriteria({ ...criteria, capacity: e.target.value })}
              />
            </div>

            <div className="space-y-4">
              <label className="text-sm font-medium text-stone-700">Hotel chain</label>
              <select
                className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                value={criteria.hotel_group_id}
                onChange={(e) => setCriteria({ ...criteria, hotel_group_id: e.target.value })}
              >
                <option value="">Any chain</option>
                {chains.map((c) => (
                  <option key={c.Hotel_Group_ID} value={c.Hotel_Group_ID}>
                    {c.Name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-4">
              <label className="text-sm font-medium text-stone-700">Hotel category</label>
              <select
                className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                value={criteria.category}
                onChange={(e) => setCriteria({ ...criteria, category: e.target.value })}
              >
                <option value="">Any category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-stone-600">Min price / night</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className="mt-1 block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                  value={criteria.min_price}
                  onChange={(e) => setCriteria({ ...criteria, min_price: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600">Max price / night</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className="mt-1 block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                  value={criteria.max_price}
                  onChange={(e) => setCriteria({ ...criteria, max_price: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-stone-600">Min rooms in hotel</label>
                <input
                  type="number"
                  min={1}
                  className="mt-1 block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                  value={criteria.min_total_rooms}
                  onChange={(e) => setCriteria({ ...criteria, min_total_rooms: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-600">Max rooms in hotel</label>
                <input
                  type="number"
                  min={1}
                  className="mt-1 block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                  value={criteria.max_total_rooms}
                  onChange={(e) => setCriteria({ ...criteria, max_total_rooms: e.target.value })}
                />
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => runSearch(searchPayload)}
              className={cn(
                'flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-white transition',
                'bg-brand-600 hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
                loading && 'cursor-wait opacity-90'
              )}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <SearchIcon className="h-5 w-5" />}
              Search now
            </button>
          </div>
        </aside>

        <div className="lg:col-span-8 space-y-6">
          <p className="text-sm text-stone-600">
            <span className="font-semibold text-stone-900">{rooms.length}</span> rooms match
          </p>

          {rooms.length === 0 && !loading && (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 py-16 text-center text-stone-500">
              No rooms match. Try widening dates, price, or area — or{' '}
              <button type="button" onClick={clearPropertyFocus} className="font-semibold text-brand-700 underline">
                clear property focus
              </button>
              .
            </div>
          )}

          <ul className="space-y-4">
            {rooms.map((room) => {
              const rkey = roomRowKey(room);
              const expanded = expandedRoomKey === rkey;
              const expandable = flagIsSet(room.Expandable);
              const needsRepairs = flagIsSet(room.Repairs_Need);
              return (
              <motion.li
                layout
                key={rkey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  'overflow-hidden rounded-2xl border bg-white shadow-card transition',
                  selectedRoom?.Room_ID === room.Room_ID && selectedRoom?.Hotel_ID === room.Hotel_ID
                    ? 'border-brand-400 ring-2 ring-brand-200'
                    : 'border-stone-200/90 hover:border-brand-200'
                )}
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex gap-4">
                    <div className="hidden sm:flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Hotel className="h-7 w-7" />
                    </div>
                    <div>
                      <p className="font-display text-lg font-semibold text-stone-900">{room.Hotel_Name}</p>
                      <p className="mt-0.5 text-sm text-stone-500">
                        {room.Chain_Name ? `${room.Chain_Name} · ` : ''}
                        {room.Category ? `${room.Category} · ` : ''}
                        Room {room.Room_ID} · {room.Capacity} guests · {room.View}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {expandable && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-900 ring-1 ring-teal-200/80">
                            <Expand className="h-3 w-3" strokeWidth={2.5} />
                            Expandable
                          </span>
                        )}
                        {needsRepairs && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-950 ring-1 ring-amber-200/90">
                            <Wrench className="h-3 w-3" strokeWidth={2.5} />
                            Needs repairs
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs text-stone-400">
                        Hotel #{room.Hotel_ID}
                        {room.Total_Rooms != null ? ` · ${room.Total_Rooms} rooms in building` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-stretch gap-3 sm:items-end">
                    <p className="text-2xl font-bold tabular-nums text-brand-800">
                      ${Number(room.Price).toFixed(2)}
                      <span className="text-sm font-normal text-stone-500"> / night</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedRoom(room)}
                      className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2"
                    >
                      Book this room
                    </button>
                  </div>
                </div>

                <div className="border-t border-stone-100 bg-stone-50/40 px-5 py-2">
                  <button
                    type="button"
                    className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium text-stone-700 transition hover:bg-white/80 hover:text-stone-900"
                    aria-expanded={expanded}
                    onClick={() => setExpandedRoomKey(expanded ? null : rkey)}
                  >
                    {expanded ? (
                      <>
                        Hide room details
                        <ChevronUp className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Room details
                        <ChevronDown className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-t border-stone-100"
                    >
                      <div className="space-y-3 bg-white px-5 py-4 text-sm text-stone-600">
                        {room.Hotel_Address ? (
                          <p>
                            <span className="font-medium text-stone-800">Address · </span>
                            {room.Hotel_Address}
                          </p>
                        ) : null}
                        {room.Amenities ? (
                          <p>
                            <span className="font-medium text-stone-800">Amenities · </span>
                            {room.Amenities}
                          </p>
                        ) : (
                          <p className="text-stone-400">No amenities listed for this room.</p>
                        )}
                        <p className="text-xs text-stone-500">
                          Status ·{' '}
                          <span className="font-medium text-stone-700">
                            {room.Availability_Status || '—'}
                          </span>
                          {expandable ? ' · Expandable layout' : ''}
                          {needsRepairs ? ' · Flagged for maintenance' : ''}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
              );
            })}
          </ul>

          <div
            ref={bookingPanelRef}
            id="complete-booking"
            className="scroll-mt-28 md:scroll-mt-32"
          >
            <AnimatePresence mode="wait">
              {selectedRoom && (
                <motion.div
                  key="booking"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50/80 to-white p-1 shadow-soft">
                    <Booking
                      room={selectedRoom}
                      onClose={() => setSelectedRoom(null)}
                      defaultStartDate={criteria.start_date}
                      defaultEndDate={criteria.end_date}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Search;
