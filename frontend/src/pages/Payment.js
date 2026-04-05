import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Loader2, Wallet } from 'lucide-react';
import { api } from '../apiClient';

function rentKey(r) {
  return `${r.Customer_RS_Number}|${r.Employee_RS_Number}|${r.Room_ID}|${r.Hotel_ID}|${r.Start_Date}`;
}

function Payment() {
  const [rents, setRents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedKey, setSelectedKey] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loadErr, setLoadErr] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadErr(null);
      try {
        const res = await api.get('/api/rents');
        const list = res.data?.rents ?? [];
        if (!cancelled) {
          setRents(list);
          setSelectedKey((prev) => prev || (list.length ? rentKey(list[0]) : ''));
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setLoadErr('Could not load active rentals. Is the Flask API running?');
          setRents([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = rents.find((r) => rentKey(r) === selectedKey) ?? null;

  const handlePayment = async () => {
    setFeedback(null);
    if (!selected) {
      setFeedback({ type: 'err', message: 'Select a rental to attach this payment to.' });
      return;
    }
    const amt = parseFloat(amount);
    if (Number.isNaN(amt) || amt < 0) {
      setFeedback({ type: 'err', message: 'Enter a valid amount.' });
      return;
    }
    if (!paymentMethod) {
      setFeedback({ type: 'err', message: 'Choose a payment method.' });
      return;
    }

    try {
      await api.post('/api/payment', {
        amount: amt,
        payment_method: paymentMethod,
        rent_customer_id: selected.Customer_RS_Number,
        rent_employee_id: selected.Employee_RS_Number,
        rent_room_id: selected.Room_ID,
        rent_hotel_id: selected.Hotel_ID,
        rent_start_date: selected.Start_Date,
      });
      setFeedback({ type: 'ok', message: 'Payment recorded against this rental.' });
      setAmount('');
      setPaymentMethod('');
    } catch (error) {
      console.error('Payment error:', error);
      const msg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'Payment failed. Check composite rent keys and try again.';
      setFeedback({ type: 'err', message: String(msg) });
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-card">
          <CreditCard className="h-6 w-6" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-stone-900">Payment</h1>
        <p className="mt-2 text-stone-600">
          Record a payment for an active stay. Rentals are loaded from <code className="text-sm">Rents</code>; the
          backend links the transaction to the composite key for that row.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="mt-10 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-card sm:p-8"
      >
        {loading && (
          <div className="mb-6 flex items-center gap-2 text-sm text-stone-600">
            <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
            Loading rentals…
          </div>
        )}

        {loadErr && (
          <div className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950 ring-1 ring-amber-200">
            {loadErr}
          </div>
        )}

        {!loading && !loadErr && rents.length === 0 && (
          <p className="mb-6 text-sm text-stone-600">
            No rentals in <code className="text-sm">Rents</code> yet. Check in a reservation from the staff hub or add a
            walk-in rental first.
          </p>
        )}

        {feedback && (
          <div
            className={`mb-6 rounded-xl px-4 py-3 text-sm ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
                : 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
            }`}
          >
            {feedback.message}
          </div>
        )}

        {rents.length > 0 && (
          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">Rental</label>
              <select
                className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                value={selectedKey}
                onChange={(e) => {
                  setSelectedKey(e.target.value);
                  setFeedback(null);
                }}
              >
                {rents.map((r) => (
                  <option key={rentKey(r)} value={rentKey(r)}>
                    {r.Customer_Name} · {r.Hotel_Name} · room {r.Room_ID} ·{' '}
                    {r.Start_Date}
                    {r.Finish_Date ? ` → ${r.Finish_Date}` : ''}
                  </option>
                ))}
              </select>
              {selected && (
                <p className="mt-2 text-xs text-stone-500">
                  Customer RS {selected.Customer_RS_Number}, employee RS {selected.Employee_RS_Number}, hotel{' '}
                  {selected.Hotel_ID}, room {selected.Room_ID}.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-stone-700">
                <Wallet className="h-4 w-4 text-brand-600" />
                Amount
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setFeedback(null);
                }}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">Method</label>
              <select
                className="block w-full rounded-xl border-stone-200 shadow-sm focus:border-brand-500 focus:ring-brand-500"
                value={paymentMethod}
                onChange={(e) => {
                  setPaymentMethod(e.target.value);
                  setFeedback(null);
                }}
                required
              >
                <option value="">Select method</option>
                <option value="Credit Card">Credit card</option>
                <option value="Debit Card">Debit card</option>
                <option value="PayPal">PayPal</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handlePayment}
          disabled={loading || !rents.length}
          className="mt-8 w-full rounded-xl bg-stone-900 px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Submit payment
        </button>
      </motion.div>
    </div>
  );
}

export default Payment;
