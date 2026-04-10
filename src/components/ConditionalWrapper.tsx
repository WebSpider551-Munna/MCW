'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import AppWrapper from './AppWrapper';
import Sidebar from './Sidebar';
import Breadcrumbs from './Breadcrumbs';

export default function ConditionalWrapper({ 
  children, 
  username 
}: { 
  children: React.ReactNode, 
  username?: string 
}) {
  const pathname = usePathname();
  const isLogin = pathname === '/login';
  return isLogin ? (
    <>{children}</>
  ) : (
    <AppWrapper sidebar={<Sidebar />} username={username}> 
      <Breadcrumbs />
      {children}
    </AppWrapper>
  );
}
