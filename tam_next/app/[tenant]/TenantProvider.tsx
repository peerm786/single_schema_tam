// providers/tenant-provider.tsx

'use client';

import { createContext, useContext } from 'react';

const TenantContext = createContext<string | null>(null);

export function TenantProvider({
  tenant,
  children,
}: {
  tenant: string;
  children: React.ReactNode;
}) {
  return (
    <TenantContext.Provider value={tenant}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const tenant = useContext(TenantContext);

  if (!tenant) {
    throw new Error('Tenant context missing');
  }

  return tenant;
}