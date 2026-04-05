import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Database, Loader2 } from 'lucide-react';
import { api } from '../apiClient';

function SqlViews() {
  const [areaRows, setAreaRows] = useState([]);
  const [capRows, setCapRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const [a, b] = await Promise.all([
          api.get('/api/views/available-by-area'),
          api.get('/api/views/room-capacity'),
        ]);
        if (!c) {
          setAreaRows(a.data.rows || []);
          setCapRows(b.data.rows || []);
          setErr(null);
        }
      } catch (e) {
        console.error(e);
        if (!c) setErr('Could not load views from the API.');
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-card">
        <Database className="h-6 w-6" />
      </div>
      <h1 className="font-display text-3xl font-semibold text-stone-900">SQL views (2f)</h1>
      <p className="mt-2 max-w-2xl text-stone-600">
        Live data from <code className="rounded bg-stone-100 px-1.5 py-0.5 text-sm">Available_Rooms_Per_Area</code> and{' '}
        <code className="rounded bg-stone-100 px-1.5 py-0.5 text-sm">Room_Capacity_Aggregate</code> as required by the
        project handout.
      </p>

      {loading && (
        <div className="mt-10 flex items-center gap-2 text-stone-500">
          <Loader2 className="h-5 w-5 animate-spin text-brand-600" /> Loading…
        </div>
      )}
      {err && <p className="mt-10 text-red-700">{err}</p>}

      {!loading && !err && (
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card"
          >
            <div className="border-b border-stone-100 bg-sand-50 px-5 py-3">
              <h2 className="font-display text-lg font-semibold text-stone-900">View 1 · Available rooms per area</h2>
              <p className="text-xs text-stone-500">Counts by hotel address / area</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-stone-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Address / area</th>
                    <th className="px-4 py-3 text-right">Available rooms</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {areaRows.map((r) => (
                    <tr key={r.Address} className="hover:bg-brand-50/30">
                      <td className="px-4 py-3 text-stone-800">{r.Address}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-brand-800">
                        {r.Available_Rooms}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-card"
          >
            <div className="border-b border-stone-100 bg-sand-50 px-5 py-3">
              <h2 className="font-display text-lg font-semibold text-stone-900">View 2 · Total capacity by hotel</h2>
              <p className="text-xs text-stone-500">Sum of room capacities per property</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-stone-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Hotel</th>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3 text-right">Total capacity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {capRows.map((r) => (
                    <tr key={r.Hotel_ID} className="hover:bg-brand-50/30">
                      <td className="px-4 py-3 font-medium text-stone-900">{r.Hotel_Name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-stone-500">{r.Hotel_ID}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-brand-800">
                        {r.Total_Capacity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.section>
        </div>
      )}
    </div>
  );
}

export default SqlViews;
