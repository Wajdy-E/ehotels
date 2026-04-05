import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Settings2, Trash2, Loader2 } from 'lucide-react';
import { api } from '../apiClient';
import { cn } from '../lib/cn';

const TABS = [
  { id: 'customers', label: 'Customers' },
  { id: 'employees', label: 'Employees' },
  { id: 'chains', label: 'Hotel chains' },
  { id: 'hotels', label: 'Hotels' },
  { id: 'rooms', label: 'Rooms' },
];

const idTypes = ['SSN', 'SIN', 'Driving Licence'];

function Msg({ m }) {
  if (!m) return null;
  return (
    <p
      className={cn(
        'mb-4 rounded-lg px-3 py-2 text-sm',
        m.type === 'ok' ? 'bg-emerald-100 text-emerald-900' : 'bg-red-100 text-red-900'
      )}
    >
      {m.text}
    </p>
  );
}

export default function DataManagement() {
  const [tab, setTab] = useState('customers');
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const [customers, setCustomers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [groups, setGroups] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [custForm, setCustForm] = useState({
    rs_number: '',
    first_name: '',
    last_name: '',
    identification_number: '',
    id_type: 'SIN',
    registration_date: '',
    address: '',
    user_id: '',
  });
  const [empForm, setEmpForm] = useState({
    rs_number: '',
    first_name: '',
    last_name: '',
    social_security_number: '',
    address: '',
    user_id: '',
  });
  const [chainForm, setChainForm] = useState({
    hotel_group_id: '',
    name: '',
    number_of_hotels: '',
    phone_number: '',
    email_address: '',
    address: '',
  });
  const [hotelForm, setHotelForm] = useState({
    hotel_id: '',
    hotel_group_id: '',
    name: '',
    phone_number: '',
    email_address: '',
    stars: 3,
    address: '',
    total_rooms: '',
    category: '',
    manager_rs_number: '',
  });
  const [roomForm, setRoomForm] = useState({
    room_id: '',
    hotel_id: '',
    price: '',
    capacity: '',
    view: '',
    amenities: '',
    expandable: false,
    repairs_need: false,
    availability_status: 'Available',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    setMsg(null);
    try {
      const [c, e, g, h, r] = await Promise.all([
        api.get('/api/customers'),
        api.get('/api/employees'),
        api.get('/api/hotel-groups'),
        api.get('/api/hotels'),
        api.get('/api/rooms'),
      ]);
      setCustomers(c.data.customers || []);
      setEmployees(e.data.employees || []);
      setGroups(g.data.groups || []);
      setHotels(h.data.hotels || []);
      setRooms(r.data.rooms || []);
    } catch (err) {
      console.error(err);
      setMsg({ type: 'err', text: 'Failed to load data.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const submitCustomer = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post('/api/customers', {
        rs_number: parseInt(custForm.rs_number, 10),
        first_name: custForm.first_name,
        last_name: custForm.last_name,
        identification_number: custForm.identification_number,
        id_type: custForm.id_type,
        registration_date: custForm.registration_date,
        address: custForm.address,
        user_id: custForm.user_id ? parseInt(custForm.user_id, 10) : null,
      });
      setMsg({ type: 'ok', text: 'Customer added.' });
      loadAll();
    } catch (ex) {
      setMsg({ type: 'err', text: ex.response?.data?.error || ex.message });
    }
  };

  const submitEmployee = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post('/api/employees', {
        rs_number: parseInt(empForm.rs_number, 10),
        first_name: empForm.first_name,
        last_name: empForm.last_name,
        social_security_number: empForm.social_security_number,
        address: empForm.address,
        user_id: empForm.user_id ? parseInt(empForm.user_id, 10) : null,
      });
      setMsg({ type: 'ok', text: 'Employee added.' });
      loadAll();
    } catch (ex) {
      setMsg({ type: 'err', text: ex.response?.data?.error || ex.message });
    }
  };

  const submitChain = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post('/api/hotel-groups', {
        hotel_group_id: parseInt(chainForm.hotel_group_id, 10),
        name: chainForm.name,
        number_of_hotels: parseInt(chainForm.number_of_hotels, 10),
        phone_number: chainForm.phone_number,
        email_address: chainForm.email_address,
        address: chainForm.address,
      });
      setMsg({ type: 'ok', text: 'Chain added.' });
      loadAll();
    } catch (ex) {
      setMsg({ type: 'err', text: ex.response?.data?.error || ex.message });
    }
  };

  const submitHotel = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post('/api/hotels', {
        hotel_id: parseInt(hotelForm.hotel_id, 10),
        hotel_group_id: parseInt(hotelForm.hotel_group_id, 10),
        name: hotelForm.name,
        phone_number: hotelForm.phone_number,
        email_address: hotelForm.email_address,
        stars: parseInt(hotelForm.stars, 10),
        address: hotelForm.address,
        total_rooms: parseInt(hotelForm.total_rooms, 10),
        category: hotelForm.category,
        manager_rs_number: parseInt(hotelForm.manager_rs_number, 10),
      });
      setMsg({ type: 'ok', text: 'Hotel added.' });
      loadAll();
    } catch (ex) {
      setMsg({ type: 'err', text: ex.response?.data?.error || ex.message });
    }
  };

  const submitRoom = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post('/api/rooms', {
        room_id: parseInt(roomForm.room_id, 10),
        hotel_id: parseInt(roomForm.hotel_id, 10),
        price: parseFloat(roomForm.price),
        capacity: parseInt(roomForm.capacity, 10),
        view: roomForm.view,
        amenities: roomForm.amenities,
        expandable: roomForm.expandable,
        repairs_need: roomForm.repairs_need,
        availability_status: roomForm.availability_status,
      });
      setMsg({ type: 'ok', text: 'Room added.' });
      loadAll();
    } catch (ex) {
      setMsg({ type: 'err', text: ex.response?.data?.error || ex.message });
    }
  };

  const delCustomer = async (id) => {
    if (!window.confirm(`Delete customer ${id}?`)) return;
    try {
      await api.delete(`/api/customers/${id}`);
      loadAll();
    } catch (ex) {
      alert(ex.response?.data?.error || ex.message);
    }
  };
  const delEmployee = async (id) => {
    if (!window.confirm(`Delete employee ${id}?`)) return;
    try {
      await api.delete(`/api/employees/${id}`);
      loadAll();
    } catch (ex) {
      alert(ex.response?.data?.error || ex.message);
    }
  };
  const delChain = async (id) => {
    if (!window.confirm(`Delete chain ${id}? This may cascade.`)) return;
    try {
      await api.delete(`/api/hotel-groups/${id}`);
      loadAll();
    } catch (ex) {
      alert(ex.response?.data?.error || ex.message);
    }
  };
  const delHotel = async (id) => {
    if (!window.confirm(`Delete hotel ${id}?`)) return;
    try {
      await api.delete(`/api/hotels/${id}`);
      loadAll();
    } catch (ex) {
      alert(ex.response?.data?.error || ex.message);
    }
  };
  const delRoom = async (hid, rid) => {
    if (!window.confirm(`Delete room ${rid} at hotel ${hid}?`)) return;
    try {
      await api.delete(`/api/rooms/${hid}/${rid}`);
      loadAll();
    } catch (ex) {
      alert(ex.response?.data?.error || ex.message);
    }
  };

  const inp = 'mt-1 block w-full rounded-xl border-stone-200 text-sm shadow-sm';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-800 text-white shadow-card">
        <Settings2 className="h-6 w-6" />
      </div>
      <h1 className="font-display text-3xl font-semibold text-stone-900">Data management</h1>
      <p className="mt-2 max-w-2xl text-stone-600">
        Insert / update / delete customers, employees, hotel chains, hotels, and rooms (course requirement). Use
        valid foreign keys (manager must exist, hotel must exist for rooms).
      </p>

      <div className="mt-8 flex flex-wrap gap-2 border-b border-stone-200 pb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'rounded-xl px-4 py-2 text-sm font-semibold transition',
              tab === t.id
                ? 'bg-brand-600 text-white shadow-soft'
                : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-sand-50'
            )}
          >
            {t.label}
          </button>
        ))}
        <button
          type="button"
          onClick={loadAll}
          className="ml-auto rounded-xl border border-stone-200 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-sand-50"
        >
          Refresh
        </button>
      </div>

      {loading && (
        <div className="mt-8 flex items-center gap-2 text-stone-500">
          <Loader2 className="h-5 w-5 animate-spin text-brand-600" /> Loading…
        </div>
      )}

      <div className="mt-8">
        <Msg m={msg} />

        {tab === 'customers' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <form onSubmit={submitCustomer} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-stone-900">Add customer</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-stone-600">RS number (PK)</label>
                  <input required className={inp} value={custForm.rs_number} onChange={(e) => setCustForm({ ...custForm, rs_number: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">User ID (optional)</label>
                  <input className={inp} value={custForm.user_id} onChange={(e) => setCustForm({ ...custForm, user_id: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">First name</label>
                  <input required className={inp} value={custForm.first_name} onChange={(e) => setCustForm({ ...custForm, first_name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Last name</label>
                  <input required className={inp} value={custForm.last_name} onChange={(e) => setCustForm({ ...custForm, last_name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">ID number</label>
                  <input required className={inp} value={custForm.identification_number} onChange={(e) => setCustForm({ ...custForm, identification_number: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">ID type</label>
                  <select className={inp} value={custForm.id_type} onChange={(e) => setCustForm({ ...custForm, id_type: e.target.value })}>
                    {idTypes.map((x) => (
                      <option key={x} value={x}>
                        {x}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Registration date</label>
                  <input required type="date" className={inp} value={custForm.registration_date} onChange={(e) => setCustForm({ ...custForm, registration_date: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-stone-600">Address</label>
                  <input required className={inp} value={custForm.address} onChange={(e) => setCustForm({ ...custForm, address: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Add customer
              </button>
            </form>
            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-card">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-sand-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-3 py-2">RS</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {customers.map((c) => (
                    <tr key={c.RS_Number}>
                      <td className="px-3 py-2 font-mono text-xs">{c.RS_Number}</td>
                      <td className="px-3 py-2">
                        {c.First_Name} {c.Last_Name}
                      </td>
                      <td className="px-3 py-2 text-xs">
                        {c.Identification_Number} ({c.ID_Type})
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button type="button" onClick={() => delCustomer(c.RS_Number)} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {tab === 'employees' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <form onSubmit={submitEmployee} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-stone-900">Add employee</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-stone-600">RS number</label>
                  <input required className={inp} value={empForm.rs_number} onChange={(e) => setEmpForm({ ...empForm, rs_number: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">SSN/SIN (unique)</label>
                  <input required className={inp} value={empForm.social_security_number} onChange={(e) => setEmpForm({ ...empForm, social_security_number: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">First name</label>
                  <input required className={inp} value={empForm.first_name} onChange={(e) => setEmpForm({ ...empForm, first_name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Last name</label>
                  <input required className={inp} value={empForm.last_name} onChange={(e) => setEmpForm({ ...empForm, last_name: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-stone-600">Address</label>
                  <input required className={inp} value={empForm.address} onChange={(e) => setEmpForm({ ...empForm, address: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">User ID (optional)</label>
                  <input className={inp} value={empForm.user_id} onChange={(e) => setEmpForm({ ...empForm, user_id: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Add employee
              </button>
            </form>
            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-card">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-sand-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-3 py-2">RS</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">SSN</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {employees.map((em) => (
                    <tr key={em.RS_Number}>
                      <td className="px-3 py-2 font-mono text-xs">{em.RS_Number}</td>
                      <td className="px-3 py-2">
                        {em.First_Name} {em.Last_Name}
                      </td>
                      <td className="px-3 py-2 text-xs">{em.Social_Security_Number}</td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => delEmployee(em.RS_Number)}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {tab === 'chains' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <form onSubmit={submitChain} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-stone-900">Add hotel chain</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-stone-600">Chain ID</label>
                  <input required className={inp} value={chainForm.hotel_group_id} onChange={(e) => setChainForm({ ...chainForm, hotel_group_id: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600"># hotels</label>
                  <input required className={inp} value={chainForm.number_of_hotels} onChange={(e) => setChainForm({ ...chainForm, number_of_hotels: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-stone-600">Name</label>
                  <input required className={inp} value={chainForm.name} onChange={(e) => setChainForm({ ...chainForm, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Phone</label>
                  <input className={inp} value={chainForm.phone_number} onChange={(e) => setChainForm({ ...chainForm, phone_number: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Email</label>
                  <input className={inp} value={chainForm.email_address} onChange={(e) => setChainForm({ ...chainForm, email_address: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-stone-600">HQ address</label>
                  <input className={inp} value={chainForm.address} onChange={(e) => setChainForm({ ...chainForm, address: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Add chain
              </button>
            </form>
            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-card">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-sand-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {groups.map((g) => (
                    <tr key={g.Hotel_Group_ID}>
                      <td className="px-3 py-2 font-mono text-xs">{g.Hotel_Group_ID}</td>
                      <td className="px-3 py-2">{g.Name}</td>
                      <td className="px-3 py-2 text-right">
                        <button type="button" onClick={() => delChain(g.Hotel_Group_ID)} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {tab === 'hotels' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <form onSubmit={submitHotel} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-stone-900">Add hotel</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-stone-600">Hotel ID</label>
                  <input required className={inp} value={hotelForm.hotel_id} onChange={(e) => setHotelForm({ ...hotelForm, hotel_id: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Chain</label>
                  <select required className={inp} value={hotelForm.hotel_group_id} onChange={(e) => setHotelForm({ ...hotelForm, hotel_group_id: e.target.value })}>
                    <option value="">Select</option>
                    {groups.map((g) => (
                      <option key={g.Hotel_Group_ID} value={g.Hotel_Group_ID}>
                        {g.Name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-stone-600">Name</label>
                  <input required className={inp} value={hotelForm.name} onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Stars (1–5)</label>
                  <input required type="number" min={1} max={5} className={inp} value={hotelForm.stars} onChange={(e) => setHotelForm({ ...hotelForm, stars: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Total rooms</label>
                  <input required className={inp} value={hotelForm.total_rooms} onChange={(e) => setHotelForm({ ...hotelForm, total_rooms: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Category</label>
                  <input required className={inp} placeholder="Luxury, Standard…" value={hotelForm.category} onChange={(e) => setHotelForm({ ...hotelForm, category: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Manager RS #</label>
                  <select required className={inp} value={hotelForm.manager_rs_number} onChange={(e) => setHotelForm({ ...hotelForm, manager_rs_number: e.target.value })}>
                    <option value="">Select</option>
                    {employees.map((em) => (
                      <option key={em.RS_Number} value={em.RS_Number}>
                        {em.RS_Number} — {em.First_Name} {em.Last_Name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Phone</label>
                  <input className={inp} value={hotelForm.phone_number} onChange={(e) => setHotelForm({ ...hotelForm, phone_number: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Email</label>
                  <input className={inp} value={hotelForm.email_address} onChange={(e) => setHotelForm({ ...hotelForm, email_address: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-stone-600">Address / area</label>
                  <input required className={inp} value={hotelForm.address} onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Add hotel
              </button>
            </form>
            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-card">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-sand-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">Hotel</th>
                    <th className="px-3 py-2">Chain</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {hotels.map((h) => (
                    <tr key={h.Hotel_ID}>
                      <td className="px-3 py-2 font-mono text-xs">{h.Hotel_ID}</td>
                      <td className="px-3 py-2">{h.Name}</td>
                      <td className="px-3 py-2 text-xs">{h.Chain_Name}</td>
                      <td className="px-3 py-2 text-right">
                        <button type="button" onClick={() => delHotel(h.Hotel_ID)} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {tab === 'rooms' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <form onSubmit={submitRoom} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-card">
              <h2 className="font-display text-lg font-semibold text-stone-900">Add room</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-stone-600">Hotel</label>
                  <select required className={inp} value={roomForm.hotel_id} onChange={(e) => setRoomForm({ ...roomForm, hotel_id: e.target.value })}>
                    <option value="">Select</option>
                    {hotels.map((h) => (
                      <option key={h.Hotel_ID} value={h.Hotel_ID}>
                        {h.Hotel_ID} — {h.Name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Room ID</label>
                  <input required className={inp} value={roomForm.room_id} onChange={(e) => setRoomForm({ ...roomForm, room_id: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Price / night</label>
                  <input required type="number" step="0.01" className={inp} value={roomForm.price} onChange={(e) => setRoomForm({ ...roomForm, price: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Capacity</label>
                  <input required type="number" min={1} className={inp} value={roomForm.capacity} onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">View</label>
                  <input className={inp} value={roomForm.view} onChange={(e) => setRoomForm({ ...roomForm, view: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Amenities</label>
                  <input className={inp} value={roomForm.amenities} onChange={(e) => setRoomForm({ ...roomForm, amenities: e.target.value })} />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-600">Status</label>
                  <select className={inp} value={roomForm.availability_status} onChange={(e) => setRoomForm({ ...roomForm, availability_status: e.target.value })}>
                    <option value="Available">Available</option>
                    <option value="Booked">Booked</option>
                    <option value="Rented">Rented</option>
                  </select>
                </div>
                <div className="flex items-center gap-4 pt-6">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={roomForm.expandable} onChange={(e) => setRoomForm({ ...roomForm, expandable: e.target.checked })} />
                    Expandable
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={roomForm.repairs_need} onChange={(e) => setRoomForm({ ...roomForm, repairs_need: e.target.checked })} />
                    Needs repair
                  </label>
                </div>
              </div>
              <button type="submit" className="mt-4 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Add room
              </button>
            </form>
            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-card">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-sand-50 text-xs font-semibold uppercase text-stone-500">
                  <tr>
                    <th className="px-3 py-2">Hotel</th>
                    <th className="px-3 py-2">Room</th>
                    <th className="px-3 py-2">Price</th>
                    <th className="px-3 py-2">Cap</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {rooms.map((r) => (
                    <tr key={`${r.Hotel_ID}-${r.Room_ID}`}>
                      <td className="px-3 py-2 text-xs">{r.Hotel_Name}</td>
                      <td className="px-3 py-2 font-mono text-xs">{r.Room_ID}</td>
                      <td className="px-3 py-2">{r.Price}</td>
                      <td className="px-3 py-2">{r.Capacity}</td>
                      <td className="px-3 py-2 text-xs">{r.Availability_Status}</td>
                      <td className="px-3 py-2 text-right">
                        <button type="button" onClick={() => delRoom(r.Hotel_ID, r.Room_ID)} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}