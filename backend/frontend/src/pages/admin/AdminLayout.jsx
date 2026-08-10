import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';

export default function AdminLayout() {
  return (
    <div className="flex h-screen overflow-hidden gap-6" style={{ background: '#0F172A' }}>
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto py-8 pr-8 pl-2">
        <Outlet />
      </main>
    </div>
  );
}
