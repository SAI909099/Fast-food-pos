import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PanelLeftClose, PanelLeft } from 'lucide-react';
import Sidebar from './Sidebar';
import SubscriptionBanner from './SubscriptionBanner';
import { theme } from './ui/theme';

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const isOrderPage = location.pathname === '/buyurtma' || location.pathname.startsWith('/buyurtma/');

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: theme.bg.primary }}>
      <Sidebar collapsed={collapsed} />
      <main className="flex-1 overflow-y-auto" style={{ padding: '72px 32px 32px 32px' }}>
        {!isOrderPage && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="fixed top-4 left-6 z-50 p-4 rounded-2xl transition-all duration-200 hover:scale-110 active:scale-95 shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #FF5C35, #FF4517)',
              boxShadow: '0 6px 20px rgba(255,92,53,0.5)'
            }}
          >
            {collapsed ? <PanelLeft size={28} className="text-white" /> : <PanelLeftClose size={28} className="text-white" />}
          </button>
        )}
        <SubscriptionBanner />
        <Outlet />
      </main>
    </div>
  );
}