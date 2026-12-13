'use client';

import { useRouter } from 'next/navigation';
import { AdminLoginGate } from '@/components/admin/AdminLoginGate';

export default function AdminLoginPage() {
  const router = useRouter();

  return (
    <AdminLoginGate
      onAuthenticated={() => {
        router.replace('/admin');
        router.refresh();
      }}
    />
  );
}