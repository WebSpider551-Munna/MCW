'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import AppWrapper from './AppWrapper';
import Sidebar from './Sidebar';
import Breadcrumbs from './Breadcrumbs';

export default function ConditionalWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === '/login';
  return isLogin ? (
    <>{children}</>
  ) : (
    <AppWrapper sidebar={<Sidebar />}> 
      <Breadcrumbs />
      {children}
    </AppWrapper>
  );
}
