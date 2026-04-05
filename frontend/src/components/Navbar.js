import React, { useMemo, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Menu,
  X,
  Hotel,
  Search,
  Users,
  Briefcase,
  CreditCard,
  Database,
  ClipboardList,
} from 'lucide-react';
import { cn } from '../lib/cn';
import { useRole } from '../context/RoleContext';

const navLinkClass = ({ isActive }) =>
  cn(
    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-brand-600 text-white shadow-soft'
      : 'text-stone-600 hover:bg-sand-100 hover:text-stone-900'
  );

function Navbar() {
  const [open, setOpen] = useState(false);
  const { role, setRole, isCustomer, isEmployee } = useRole();

  const items = useMemo(() => {
    if (isEmployee) {
      return [
        { to: '/', label: 'Home', icon: Hotel },
        { to: '/employee-hub', label: 'Staff hub', icon: Briefcase },
        { to: '/sql-views', label: 'SQL views', icon: Database },
        { to: '/manage-data', label: 'Data', icon: ClipboardList },
        { to: '/payment', label: 'Payment', icon: CreditCard },
      ];
    }
    return [
      { to: '/', label: 'Home', icon: Hotel },
      { to: '/search', label: 'Search', icon: Search },
      { to: '/customer-dashboard', label: 'My bookings', icon: Users },
    ];
  }, [isEmployee]);

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/90 bg-white/75 backdrop-blur-md shadow-sm">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 text-stone-900"
          onClick={() => setOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft">
            <Hotel className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">eHotels</span>
        </Link>

        <div className="hidden md:flex flex-1 items-center justify-end gap-3">
          <div
            className="mr-2 flex rounded-lg border border-stone-200 bg-sand-50/80 p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Demo role"
          >
            <button
              type="button"
              className={cn(
                'rounded-md px-2.5 py-1.5 transition-colors',
                isCustomer ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'
              )}
              onClick={() => setRole('customer')}
            >
              Guest
            </button>
            <button
              type="button"
              className={cn(
                'rounded-md px-2.5 py-1.5 transition-colors',
                isEmployee ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'
              )}
              onClick={() => setRole('employee')}
            >
              Staff
            </button>
          </div>
          <div className="flex items-center gap-1">
            {items.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={navLinkClass} end={to === '/'}>
                <Icon className="h-4 w-4 shrink-0 opacity-90" />
                {label}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <div className="flex rounded-lg border border-stone-200 bg-sand-50/80 p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              className={cn(
                'rounded-md px-2 py-1',
                role === 'customer' ? 'bg-white shadow-sm' : 'text-stone-500'
              )}
              onClick={() => setRole('customer')}
            >
              Guest
            </button>
            <button
              type="button"
              className={cn(
                'rounded-md px-2 py-1',
                role === 'employee' ? 'bg-white shadow-sm' : 'text-stone-500'
              )}
              onClick={() => setRole('employee')}
            >
              Staff
            </button>
          </div>

          <button
            type="button"
            className="rounded-lg p-2 text-stone-700 hover:bg-sand-100"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1 shadow-soft">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={navLinkClass}
              end={to === '/'}
              onClick={() => setOpen(false)}
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
}

export default Navbar;
