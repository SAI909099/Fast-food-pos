import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import { UtensilsCrossed, Eye, EyeOff, AlertCircle, Lock, Phone, Mail } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [blockedData, setBlockedData] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userData = await login(username, password);
      if (userData.subscription_status === 'blocked') {
        try {
          const subRes = await api.get('/auth/subscription/');
          setBlockedData({
            subscription_expires: userData.subscription_expires,
            blocked_message: subRes.data.blocked_message || 'Tizim bloklangan',
            payment_info: subRes.data.payment_info || '',
          });
        } catch {
          setBlockedData({
            subscription_expires: userData.subscription_expires,
            blocked_message: 'Tizim bloklangan',
            payment_info: '',
          });
        }
        setLoading(false);
        return;
      }
      if (userData.is_superadmin) {
        navigate('/admin-panel');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  if (blockedData) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#0F172A' }}>
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #E11D48, transparent)' }}></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #F59E0B, transparent)' }}></div>
        </div>

        <div className="relative w-full max-w-md animate-fade-in">
          <div className="rounded-3xl p-8 shadow-2xl border border-slate-700/50" style={{ background: '#1E293B' }}>
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}>
                <Lock className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white">{blockedData.blocked_message}</h1>
              <p className="text-slate-400 mt-2">
                Obunangiz {blockedData.subscription_expires || 'tugagan'} da tugagan.
              </p>
            </div>

            {blockedData.payment_info && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-6">
                <p className="text-sm text-amber-400 text-center font-medium">
                  {blockedData.payment_info}
                </p>
              </div>
            )}

            <div className="space-y-4 mb-8">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <p className="text-sm font-medium text-white mb-3">Obunani yangilash uchun bog'laning:</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Phone className="w-4 h-4 text-amber-400" />
                    <span>+998 90 123 45 67</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Mail className="w-4 h-4 text-amber-400" />
                    <span>admin@pos.uz</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setBlockedData(null)}
              className="w-full py-3.5 rounded-xl font-semibold text-white transition-all duration-200 hover:shadow-lg hover:shadow-rose-500/25"
              style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}
            >
              Qaytish
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#0F172A' }}>
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #E11D48, transparent)' }}></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #F59E0B, transparent)' }}></div>
      </div>

      <div className="relative w-full max-w-md animate-fade-in">
        <div className="rounded-3xl p-8 shadow-2xl border border-slate-700/50" style={{ background: '#1E293B' }}>
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #E11D48, #F59E0B)' }}>
              <UtensilsCrossed className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">FAST FOOD</h1>
            <p className="text-slate-400 mt-1">Restoran boshqaruv tizimi</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Foydalanuvchi nomi</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all"
                placeholder="Login kiriting"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Parol</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 transition-all"
                  placeholder="Parol kiriting"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-white transition-all duration-200 hover:shadow-lg hover:shadow-rose-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg, #E11D48, #BE123C)' }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Yuklanmoqda...
                </span>
              ) : 'Kirish'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/register" className="text-sm text-slate-400 hover:text-rose-400 transition-colors">
              Hisobingiz yo'qmi? <span className="font-semibold text-rose-400">Ro'yxatdan o'tish</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
