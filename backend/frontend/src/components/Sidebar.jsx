import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { theme } from './ui/theme';
import api from '../api';
import {
  LayoutDashboard, Package, Sofa, ClipboardList,
  Tv, Calculator, BarChart3, Settings, LogOut,
  UtensilsCrossed, ChevronRight, ChevronDown, XCircle, ChefHat, PackageCheck, Archive as ArchiveIcon,
  Warehouse, Carrot, BookOpen, ShoppingCart, ArrowRightLeft, Trash2, Settings2, Monitor, FileText,
  Users
} from 'lucide-react';

const PAGE_PERMISSION_MAP = {
  '/': 'dashboard',
  '/mahsulotlar': 'mahsulotlar',
  '/stollar': 'stollar',
  '/buyurtma': 'buyurtma',
  '/oshxona': 'oshxona',
  '/topshirish': 'topshirish',
  '/arxiv': 'arxiv',
  '/buxgalteriya': 'buxgalteriya',
  '/hisobotlar': 'hisobotlar',
  '/ingredientlar': 'inventar',
  '/retseptlar': 'inventar',
  '/xaridlar': 'inventar',
  '/stock-harakatlar': 'inventar',
  '/chiqimlar': 'inventar',
  '/stock-tahrirlash': 'inventar',
  '/inventar-hisobotlar': 'inventar',
  '/mijoz-displey': 'mijoz-displey',
  '/bekor-qilish': 'bekor-qilish',
  '/chek-sozlamalar': 'chek-sozlamalar',
  '/xodimlar': 'xodimlar',
  '/sozlamalar': 'sozlamalar',
};

const topNav = [
  { path: '/', label: 'Bosh sahifa', icon: LayoutDashboard },
  { path: '/mahsulotlar', label: 'Mahsulotlar', icon: Package },
  { path: '/stollar', label: 'Stollar', icon: Sofa },
  { path: '/buyurtma', label: 'Buyurtmalar', icon: ClipboardList },
  { path: '/oshxona', label: 'Oshxona TV', icon: Tv },
  { path: '/topshirish', label: 'Topshirish', icon: PackageCheck },
  { path: '/arxiv', label: 'Arxiv', icon: ArchiveIcon },
];

const inventoryItems = [
  { path: '/ingredientlar', label: 'Ingredientlar', icon: Carrot },
  { path: '/retseptlar', label: 'Retseptlar', icon: BookOpen },
  { path: '/xaridlar', label: 'Xaridlar', icon: ShoppingCart },
  { path: '/stock-harakatlar', label: 'Stock harakatlari', icon: ArrowRightLeft },
  { path: '/chiqimlar', label: 'Chiqimlar', icon: Trash2 },
  { path: '/stock-tahrirlash', label: 'Stock tahrirlash', icon: Settings2 },
  { path: '/inventar-hisobotlar', label: 'Inventar hisobotlari', icon: BarChart3 },
];

const bottomNav = [
  { path: '/mijoz-displey', label: 'Mijoz displey', icon: Monitor },
  { path: '/bekor-qilish', label: 'Bekor qilish', icon: XCircle },
];

const accountingItems = [
  { path: '/buxgalteriya', label: 'Buxgalteriya', icon: Calculator },
  { path: '/hisobotlar', label: 'Hisobotlar', icon: BarChart3 },
];

const settingsItems = [
  { path: '/xodimlar', label: 'Xodimlar', icon: Users },
  { path: '/chek-sozlamalar', label: 'Chek sozlamalari', icon: FileText },
  { path: '/sozlamalar', label: 'Sozlamalar', icon: Settings },
];

function NavItem({ item }) {
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      className="group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 relative"
      style={({ isActive }) => ({
        color: isActive ? '#FFF' : theme.text.secondary,
        background: isActive ? 'linear-gradient(135deg, #FF5C35, #FF4517)' : 'transparent',
        boxShadow: isActive ? '0 4px 15px rgba(255,92,53,0.3)' : 'none',
      })}
    >
      {({ isActive }) => (
        <>
          {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-white" />}
          <div className="w-9 h-9 rounded-lg flex items-center justify-center transition-all" style={{ background: isActive ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)' }}>
            <item.icon size={18} />
          </div>
          <span className="flex-1">{item.label}</span>
          {isActive && <ChevronRight size={16} style={{ opacity: 0.6 }} />}
        </>
      )}
    </NavLink>
  );
}

function SubNavItem({ item }) {
  return (
    <NavLink
      to={item.path}
      className="group flex items-center gap-2.5 pl-12 pr-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative"
      style={({ isActive }) => ({
        color: isActive ? '#FFF' : theme.text.muted,
        background: isActive ? 'linear-gradient(135deg, #FF5C35, #FF4517)' : 'transparent',
        boxShadow: isActive ? '0 4px 15px rgba(255,92,53,0.3)' : 'none',
      })}
    >
      {({ isActive }) => (
        <>
          {isActive && <div className="absolute left-9 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-white" />}
          <div className="w-7 h-7 rounded-lg flex items-center justify-center transition-all" style={{ background: isActive ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.03)' }}>
            <item.icon size={14} />
          </div>
          <span className="flex-1">{item.label}</span>
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({ collapsed }) {
  const { user, restaurant, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [inventoryOpen, setInventoryOpen] = useState(() => inventoryItems.some(i => location.pathname.startsWith(i.path)));
  const [settingsOpen, setSettingsOpen] = useState(() => settingsItems.some(i => location.pathname.startsWith(i.path)));
  const [accountingOpen, setAccountingOpen] = useState(() => accountingItems.some(i => location.pathname.startsWith(i.path)));
  const [receiptLogo, setReceiptLogo] = useState(null);

  useEffect(() => {
    api.get('/receipt-settings/').then(r => {
      if (r.data?.logo) setReceiptLogo(r.data.logo);
    }).catch(() => {});
  }, [location.pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };
  const logoSrc = receiptLogo || restaurant?.logo;

  const roleLabels = { superadmin: 'Super Admin', owner: 'Ega', admin: 'Admin', kassir: 'Kassir', oshxona: 'Oshxona', buxgalter: 'Buxgalter' };

  const hasPermission = (path) => {
    if (!user) return false;
    if (user.role === 'superadmin' || user.role === 'owner' || user.role === 'admin') return true;
    const permKey = PAGE_PERMISSION_MAP[path];
    if (!permKey) return true;
    if (!user.permissions || Object.keys(user.permissions).length === 0) return true;
    return user.permissions[permKey] === true;
  };

  const filteredTopNav = topNav.filter(item => hasPermission(item.path));
  const filteredBottomNav = bottomNav.filter(item => hasPermission(item.path));
  const filteredInventoryItems = inventoryItems.filter(item => hasPermission(item.path));
  const filteredAccountingItems = accountingItems.filter(item => hasPermission(item.path));
  const filteredSettingsItems = settingsItems.filter(item => hasPermission(item.path));
  const isInventoryActive = inventoryItems.some(i => location.pathname.startsWith(i.path));
  const isSettingsActive = settingsItems.some(i => location.pathname.startsWith(i.path));
  const isAccountingActive = accountingItems.some(i => location.pathname.startsWith(i.path));

  if (collapsed) return null;

  return (
    <aside className="h-screen flex flex-col transition-all duration-300" style={{ width: '280px', background: theme.bg.sidebar, borderRight: `1px solid ${theme.border.default}` }}>
      {/* Logo */}
      <div className="px-5 py-5" style={{ borderBottom: `1px solid ${theme.border.default}` }}>
        <div className="flex items-center justify-end gap-3.5">
          <div className="text-right">
            <h1 className="text-lg font-extrabold text-white truncate max-w-[170px]">{restaurant?.name || 'SWIFT POS'}</h1>
            <p className="text-xs font-medium" style={{ color: theme.text.muted }}>POS TIZIMI</p>
          </div>
          {logoSrc ? (
            <img src={logoSrc} alt="" className="w-12 h-12 rounded-xl object-cover" />
          ) : (
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
              <UtensilsCrossed size={24} color="#FFF" />
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {filteredTopNav.map(item => <NavItem key={item.path} item={item} />)}

        {filteredBottomNav.map(item => <NavItem key={item.path} item={item} />)}

        {/* Accounting Sub-Category */}
        {filteredAccountingItems.length > 0 && (
          <div>
            <button onClick={() => setAccountingOpen(!accountingOpen)}
              className="w-full group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 relative"
            style={{ color: isAccountingActive && !accountingOpen ? '#FFF' : theme.text.secondary, background: isAccountingActive && !accountingOpen ? 'linear-gradient(135deg, #FF5C35, #FF4517)' : 'transparent' }}>
            {isAccountingActive && !accountingOpen && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-white" />}
            <div className="w-9 h-9 rounded-lg flex items-center justify-center transition-all" style={{ background: isAccountingActive && !accountingOpen ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)' }}>
              <Calculator size={18} />
            </div>
            <span className="flex-1 text-left">Buxgalteriya</span>
            <ChevronDown size={16} className="transition-transform duration-200" style={{ transform: accountingOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
          </button>
          {accountingOpen && (
            <div className="mt-1 space-y-0.5 animate-fade-in">
              {filteredAccountingItems.map(item => <SubNavItem key={item.path} item={item} />)}
            </div>
          )}
        </div>
        )}

        {/* Inventory Sub-Category */}
        {filteredInventoryItems.length > 0 && (
          <div>
            <button onClick={() => setInventoryOpen(!inventoryOpen)}
              className="w-full group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 relative"
              style={{ color: isInventoryActive && !inventoryOpen ? '#FFF' : theme.text.secondary, background: isInventoryActive && !inventoryOpen ? 'linear-gradient(135deg, #FF5C35, #FF4517)' : 'transparent' }}>
              {isInventoryActive && !inventoryOpen && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-white" />}
              <div className="w-9 h-9 rounded-lg flex items-center justify-center transition-all" style={{ background: isInventoryActive && !inventoryOpen ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)' }}>
                <Warehouse size={18} />
              </div>
              <span className="flex-1 text-left">Inventar</span>
              <ChevronDown size={16} className="transition-transform duration-200" style={{ transform: inventoryOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
            </button>
            {inventoryOpen && (
              <div className="mt-1 space-y-0.5 animate-fade-in">
                {filteredInventoryItems.map(item => <SubNavItem key={item.path} item={item} />)}
              </div>
            )}
          </div>
        )}

        {/* Settings Sub-Category */}
        {filteredSettingsItems.length > 0 && (
          <div>
            <button onClick={() => setSettingsOpen(!settingsOpen)}
              className="w-full group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 relative"
              style={{ color: isSettingsActive && !settingsOpen ? '#FFF' : theme.text.secondary, background: isSettingsActive && !settingsOpen ? 'linear-gradient(135deg, #FF5C35, #FF4517)' : 'transparent' }}>
              {isSettingsActive && !settingsOpen && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-white" />}
              <div className="w-9 h-9 rounded-lg flex items-center justify-center transition-all" style={{ background: isSettingsActive && !settingsOpen ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)' }}>
                <Settings size={18} />
              </div>
              <span className="flex-1 text-left">Sozlamalar</span>
              <ChevronDown size={16} className="transition-transform duration-200" style={{ transform: settingsOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
            </button>
            {settingsOpen && (
              <div className="mt-1 space-y-0.5 animate-fade-in">
                {filteredSettingsItems.map(item => <SubNavItem key={item.path} item={item} />)}
              </div>
            )}
          </div>
        )}
      </nav>

      {/* User */}
      <div className="px-4 py-4" style={{ borderTop: `1px solid ${theme.border.default}` }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.first_name} {user?.last_name}</p>
            <p className="text-xs" style={{ color: theme.text.muted }}>{roleLabels[user?.role] || user?.role}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all" style={{ color: theme.text.muted }}
          onMouseEnter={e => { e.currentTarget.style.color = theme.accent.danger; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = theme.text.muted; e.currentTarget.style.background = 'transparent'; }}>
          <LogOut size={18} /><span>Chiqish</span>
        </button>
      </div>
    </aside>
  );
}

