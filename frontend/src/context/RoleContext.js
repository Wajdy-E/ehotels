import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const RoleContext = createContext({
  role: 'customer',
  setRole: () => {},
  isEmployee: false,
  isCustomer: true,
});

const STORAGE_KEY = 'ehotels-role';

export function RoleProvider({ children }) {
  const [role, setRoleState] = useState(() => {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === 'employee' ? 'employee' : 'customer';
    } catch {
      return 'customer';
    }
  });

  const setRole = useCallback((next) => {
    const r = next === 'employee' ? 'employee' : 'customer';
    setRoleState(r);
    try {
      localStorage.setItem(STORAGE_KEY, r);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(
    () => ({
      role,
      setRole,
      isEmployee: role === 'employee',
      isCustomer: role === 'customer',
    }),
    [role, setRole]
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  return useContext(RoleContext);
}
