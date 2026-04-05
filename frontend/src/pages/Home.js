import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Sparkles, Wifi } from 'lucide-react';
import { api } from '../apiClient';
import { cn } from '../lib/cn';

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

function Home() {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.post('/api/search', { address: '', capacity: 1 });
        const rooms = res.data.rooms || [];
        const byHotel = new Map();
        for (const r of rooms) {
          if (!byHotel.has(r.Hotel_ID)) {
            byHotel.set(r.Hotel_ID, {
              Hotel_ID: r.Hotel_ID,
              Hotel_Name: r.Hotel_Name,
              samplePrice: r.Price,
              view: r.View,
            });
          }
        }
        if (!cancelled) {
          setHotels([...byHotel.values()]);
          setError(null);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) setError("Couldn't reach the API. Start the backend with python app.py in backend/.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_70%_-10%,rgba(20,184,166,0.18),transparent),radial-gradient(ellipse_50%_40%_at_10%_20%,rgba(214,184,140,0.15),transparent)]"
        aria-hidden
      />

      <section className="mx-auto max-w-6xl px-4 pt-14 pb-10 sm:px-6 sm:pt-20 sm:pb-16">
        <motion.div
          className="max-w-3xl"
          initial="initial"
          animate="animate"
          transition={{ staggerChildren: 0.08 }}
        >
          <motion.p
            variants={fadeUp}
            transition={{ duration: 0.45 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-brand-50/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-800"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Canada-wide chains
          </motion.p>
          <motion.h1
            variants={fadeUp}
            transition={{ duration: 0.45 }}
            className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-stone-900 sm:text-5xl lg:text-6xl text-balance"
          >
            Stays that feel considered — not complicated.
          </motion.h1>
          <motion.p
            variants={fadeUp}
            transition={{ duration: 0.45 }}
            className="mt-6 max-w-xl text-lg text-stone-600 leading-relaxed"
          >
            Browse live availability, compare rooms by city and capacity, and complete bookings in a
            clean flow designed for demos and coursework.
          </motion.p>
          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.45 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Link
              to="/search"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-700 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
            >
              Find a room
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/customer-dashboard"
              className="inline-flex items-center rounded-xl border border-stone-200 bg-white px-6 py-3.5 text-sm font-semibold text-stone-800 shadow-sm transition hover:border-stone-300 hover:bg-sand-50"
            >
              View customers
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-stone-900 sm:text-3xl">
              Hotels with availability
            </h2>
            <p className="mt-1 text-stone-500">Pulled from your SQLite database via the Flask API.</p>
          </div>
          <Link
            to="/search"
            className="text-sm font-semibold text-brand-700 hover:text-brand-800 inline-flex items-center gap-1"
          >
            Open full search
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-2xl bg-gradient-to-br from-stone-200/60 to-stone-100/40"
              />
            ))}
          </div>
        )}

        {!loading && error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900"
          >
            <p className="font-medium">{error}</p>
          </motion.div>
        )}

        {!loading && !error && hotels.length === 0 && (
          <p className="rounded-2xl border border-dashed border-stone-300 bg-white/60 p-12 text-center text-stone-500">
            No available rooms match the default filter. Try adjusting search on the Search page.
          </p>
        )}

        {!loading && !error && hotels.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((h, i) => (
              <motion.article
                key={h.Hotel_ID}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.35 }}
                className={cn(
                  'group relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-6 shadow-card',
                  'transition hover:border-brand-200 hover:shadow-soft'
                )}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-brand-100/50 blur-2xl transition group-hover:bg-brand-200/40" />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-lg font-semibold leading-snug text-stone-900 pr-2">
                      {h.Hotel_Name}
                    </h3>
                    <span className="shrink-0 rounded-lg bg-brand-600 px-2.5 py-1 text-xs font-bold text-white">
                      ${Number(h.samplePrice).toFixed(0)}+
                    </span>
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-stone-500">
                    <MapPin className="h-3.5 w-3.5 text-brand-600" />
                    Hotel ID {h.Hotel_ID}
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-sm text-stone-600">
                    <Wifi className="h-4 w-4 text-stone-400" />
                    Sample room view: {h.view}
                  </p>
                  <Link
                    to={`/search?hotelId=${h.Hotel_ID}&hotelName=${encodeURIComponent(h.Hotel_Name)}`}
                    className="mt-5 inline-flex text-sm font-semibold text-brand-700 hover:underline"
                  >
                    Book this property →
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
