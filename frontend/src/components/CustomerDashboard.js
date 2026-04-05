import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Users } from 'lucide-react';
import { api } from '../apiClient';

function CustomerDashboard() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get('/api/customers');
        if (!cancelled) {
          setCustomers(res.data.customers || []);
          setError(null);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) setError('Could not load customers. Is the API running?');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-card">
            <Users className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-stone-900">Customers</h1>
          <p className="mt-1 text-stone-600">Registered guests in the eHotels database.</p>
        </div>
        <p className="text-sm text-stone-500">
          <span className="font-semibold text-stone-800">{customers.length}</span> records
        </p>
      </div>

      <div className="mt-10 overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-card">
        {loading && (
          <div className="flex items-center justify-center gap-2 py-20 text-stone-500">
            <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
            Loading…
          </div>
        )}
        {!loading && error && (
          <p className="p-8 text-center text-red-700">{error}</p>
        )}
        {!loading && !error && customers.length === 0 && (
          <p className="p-8 text-center text-stone-500">No customers found.</p>
        )}
        {!loading && !error && customers.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
              <thead className="bg-sand-50/80 text-xs font-semibold uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-5 py-4">ID</th>
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4 hidden md:table-cell">Address</th>
                  <th className="px-5 py-4">ID type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {customers.map((customer, i) => (
                  <motion.tr
                    key={customer.RS_Number}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-brand-50/40"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-medium text-brand-800">
                      {customer.RS_Number}
                    </td>
                    <td className="px-5 py-4 font-medium text-stone-900">
                      {customer.First_Name} {customer.Last_Name}
                    </td>
                    <td className="px-5 py-4 text-stone-600 hidden md:table-cell max-w-xs truncate">
                      {customer.Address}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                        {customer.ID_Type}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default CustomerDashboard;
