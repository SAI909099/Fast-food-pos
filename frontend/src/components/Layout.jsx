import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import SubscriptionBanner from './SubscriptionBanner';

export default function Layout() {
  return (
    <div className="flex h-screen overflow-hidden gap-6" style={{ background: '#0F172A' }}>
      <Sidebar />
      <main className="flex-1 overflow-y-auto py-8 pr-8 pl-2">
        <SubscriptionBanner />
        <Outlet />
      </main>
    </div>
  );
}
