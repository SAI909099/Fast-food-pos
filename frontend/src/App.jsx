import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Tables from './pages/Tables';
import Order from './pages/Order';
import Receipt from './pages/Receipt';
import KitchenTV from './pages/KitchenTV';
import Accounting from './pages/Accounting';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import CancelOrder from './pages/CancelOrder';
import KitchenRouting from './pages/KitchenRouting';
import OrderPickup from './pages/OrderPickup';
import Archive from './pages/Archive';
import Ingredients from './pages/Ingredients';
import Recipes from './pages/Recipes';
import Purchases from './pages/Purchases';
import StockMovements from './pages/StockMovements';
import Waste from './pages/Waste';
import StockAdjustments from './pages/StockAdjustments';
import InventoryReports from './pages/InventoryReports';
import CustomerDisplay from './pages/CustomerDisplay';
import ReceiptSettingsPage from './pages/ReceiptSettings';
import PrinterSettings from './pages/PrinterSettings';
import Layout from './components/Layout';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRestaurants from './pages/admin/AdminRestaurants';
import AdminUsers from './pages/admin/AdminUsers';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSubscriptions from './pages/admin/AdminSubscriptions';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin"></div></div>;
  return user ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'superadmin') return <Navigate to="/" />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === 'superadmin' ? '/admin-panel' : '/'} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />

      <Route path="/admin-panel" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="restoranlar" element={<AdminRestaurants />} />
        <Route path="foydalanuvchilar" element={<AdminUsers />} />
        <Route path="analitika" element={<AdminAnalytics />} />
        <Route path="obunalar" element={<AdminSubscriptions />} />
      </Route>

      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="mahsulotlar" element={<Products />} />
        <Route path="stollar" element={<Tables />} />
        <Route path="buyurtma/:tableId?" element={<Order />} />
        <Route path="chek/:orderId?" element={<Receipt />} />
        <Route path="oshxona" element={<KitchenTV />} />
        <Route path="buxgalteriya" element={<Accounting />} />
        <Route path="hisobotlar" element={<Reports />} />
        <Route path="bekor-qilish" element={<CancelOrder />} />
        <Route path="oshxona-yonalish" element={<KitchenRouting />} />
        <Route path="topshirish" element={<OrderPickup />} />
        <Route path="arxiv" element={<Archive />} />
        <Route path="ingredientlar" element={<Ingredients />} />
        <Route path="retseptlar" element={<Recipes />} />
        <Route path="xaridlar" element={<Purchases />} />
        <Route path="stock-harakatlar" element={<StockMovements />} />
        <Route path="chiqimlar" element={<Waste />} />
        <Route path="stock-tahrirlash" element={<StockAdjustments />} />
        <Route path="inventar-hisobotlar" element={<InventoryReports />} />
        <Route path="mijoz-displey" element={<CustomerDisplay />} />
        <Route path="chek-sozlamalar" element={<ReceiptSettingsPage />} />
        <Route path="printer-sozlamalari" element={<PrinterSettings />} />
        <Route path="sozlamalar" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
