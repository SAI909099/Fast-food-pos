import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import { UtensilsCrossed, Eye, EyeOff, AlertCircle, Lock, Phone, Mail, User, ArrowRight, Sparkles, HelpCircle, X, MessageCircle } from 'lucide-react';

function Background() {
  return (
    <div className="fixed inset-0 overflow-hidden" style={{ background: 'linear-gradient(135deg, #0F172A 0%, #222B3A 50%, #0F172A 100%)' }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 20% 50%, rgba(255,92,53,0.08) 0%, transparent 50%)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 80% 20%, rgba(245,158,11,0.06) 0%, transparent 50%)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 80%, rgba(255,92,53,0.05) 0%, transparent 50%)' }} />

      <div className="absolute top-20 left-[15%] w-72 h-72 rounded-full opacity-[0.07] blur-3xl animate-pulse" style={{ background: '#FF5C35', animationDuration: '4s' }} />
      <div className="absolute bottom-20 right-[10%] w-96 h-96 rounded-full opacity-[0.05] blur-3xl animate-pulse" style={{ background: '#F59E0B', animationDuration: '6s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-[0.03] blur-3xl" style={{ background: 'radial-gradient(circle, #FF5C35, transparent)' }} />

      {[...Array(20)].map((_, i) => (
        <div key={i} className="absolute w-1 h-1 rounded-full bg-white/10 animate-pulse" style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 3}s`,
          animationDuration: `${2 + Math.random() * 3}s`,
        }} />
      ))}

      <div className="absolute inset-0" style={{
        backgroundImage: `radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)`,
        backgroundSize: '40px 40px',
      }} />
    </div>
  );
}

function Logo() {
  return (
    <div className="relative mb-8 flex justify-center">
      <div className="relative">
        <div className="absolute -inset-3 rounded-full opacity-40 blur-lg" style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }} />
        <div className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-2xl" style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}>
          <UtensilsCrossed className="w-9 h-9 text-white" strokeWidth={2.2} />
        </div>
      </div>
    </div>
  );
}

function InputField({ label, icon: Icon, error, ...props }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-300" htmlFor={props.id || props.name}>
        {label}
      </label>
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B] transition-colors group-focus-within:text-amber-400">
          <Icon className="w-5 h-5" />
        </div>
        <input
          {...props}
          style={{ paddingLeft: '56px' }}
          className={`w-full h-[52px] pr-4 rounded-[14px] bg-white/[0.04] border text-white placeholder-slate-500 text-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/60 hover:border-white/15 ${
            error ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20' : 'border-white/[0.08]'
          }`}
        />
      </div>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}

function PasswordInput({ label, error, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-300" htmlFor={props.id || props.name}>
        {label}
      </label>
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B] transition-colors group-focus-within:text-amber-400">
          <Lock className="w-5 h-5" />
        </div>
        <input
          type={visible ? 'text' : 'password'}
          {...props}
          style={{ paddingLeft: '56px' }}
          className={`w-full h-[52px] pr-12 rounded-[14px] bg-white/[0.04] border text-white placeholder-slate-500 text-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/60 hover:border-white/15 ${
            error ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20' : 'border-white/[0.08]'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-slate-300 transition-colors focus:outline-none"
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          {visible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}

function BlockedScreen({ data, onBack }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="relative w-full max-w-[460px]" style={{ animation: 'fadeInUp 0.6s ease-out' }}>
        <div className="rounded-3xl p-10 border border-white/[0.08] shadow-2xl" style={{ background: 'rgba(30,41,59,0.75)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
          <div className="text-center mb-8">
            <div className="relative mb-6 flex justify-center">
              <div className="relative">
                <div className="absolute -inset-3 rounded-full opacity-40 blur-lg" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }} />
                <div className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-2xl" style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
                  <Lock className="w-9 h-9 text-white" strokeWidth={2.2} />
                </div>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">{data.blocked_message}</h1>
            <p className="text-[#94A3B8] text-sm">
              Obunangiz {data.subscription_expires || 'tugagan'} da tugagan.
            </p>
          </div>

          {data.payment_info && (
            <div className="p-4 rounded-2xl bg-amber-500/[0.08] border border-amber-500/20 mb-8">
              <p className="text-sm text-amber-400 text-center font-medium">
                {data.payment_info}
              </p>
            </div>
          )}

          <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06] mb-8">
            <p className="text-sm font-semibold text-white mb-4">Obunani yangilash uchun bog'laning:</p>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <Phone className="w-4 h-4 text-amber-400" />
                </div>
                <span>+998 90 123 45 67</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <Mail className="w-4 h-4 text-amber-400" />
                </div>
                <span>admin@pos.uz</span>
              </div>
            </div>
          </div>

          <button
            onClick={onBack}
            className="w-full h-[54px] rounded-[14px] font-semibold text-white transition-all duration-300 hover:shadow-lg hover:shadow-[#FF5C35]/25 hover:brightness-110 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
          >
            Qaytish
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [blockedData, setBlockedData] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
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
      <>
        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
        `}</style>
        <Background />
        <BlockedScreen data={blockedData} onBack={() => setBlockedData(null)} />
      </>
    );
  }

  return (
    <>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
      <Background />
      <div className="relative min-h-screen flex items-center justify-center p-4" style={{ zIndex: 1 }}>
        <div className="w-full max-w-[460px]" style={{ animation: 'fadeInUp 0.6s ease-out' }}>

          {/* Card */}
          <div className="rounded-3xl p-10 border border-white/[0.08] shadow-2xl" style={{ background: 'rgba(30,41,59,0.75)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>

            {/* Header */}
            <div className="text-center mb-10">
              <Logo />
              <h1 className="text-[36px] font-bold text-white tracking-tight leading-tight">SWIFT POS</h1>
              <p className="text-[#94A3B8] mt-2 text-sm font-medium">Restaurant Management System</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {error && (
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-500/[0.08] border border-red-500/20 text-red-400 text-sm" role="alert">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <InputField
                label="Foydalanuvchi nomi"
                icon={User}
                type="text"
                id="username"
                name="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Login kiriting"
                autoComplete="username"
                required
              />

              <PasswordInput
                label="Parol"
                id="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Parol kiriting"
                autoComplete="current-password"
                required
              />

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="relative w-full h-[54px] rounded-[14px] font-semibold text-white text-sm transition-all duration-300 hover:shadow-lg hover:shadow-[#FF5C35]/25 hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:active:scale-100 overflow-hidden group"
                  style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}
                >
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)', backgroundSize: '200% 100%', animation: 'shimmer 2s infinite' }} />
                  <span className="relative flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Yuklanmoqda...
                      </>
                    ) : (
                      <>
                        Kirish
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </span>
                </button>
              </div>
            </form>

            {/* Footer */}
            <div className="mt-8 text-center">
              <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
                <Sparkles className="w-3 h-3" />
                <span>Swift POS System</span>
                <span className="text-slate-700">•</span>
                <span>v1.0</span>
              </div>
            </div>

            <button
              onClick={() => setShowHelp(true)}
              className="absolute -bottom-16 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:shadow-lg hover:shadow-[#FF5C35]/30 hover:scale-105 active:scale-95"
              style={{ background: 'linear-gradient(135deg, #FF5C35, #F59E0B)' }}
            >
              <span className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                Yordam
              </span>
            </button>
          </div>

        </div>
      </div>

      {showHelp && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowHelp(false)}>
          <div className="bg-[#222B3A] rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-white/10" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Yordam</h3>
              <button onClick={() => setShowHelp(false)} className="p-1 rounded-full hover:bg-white/10 text-[#94A3B8] hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <a
                href="https://t.me/Sulaymonov_Abdulaziz"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-xl bg-[#0088cc]/10 border border-[#0088cc]/20 hover:bg-[#0088cc]/20 transition-colors"
              >
                <MessageCircle className="w-6 h-6 text-[#0088cc]" />
                <div>
                  <p className="font-semibold text-white">Yordam uchun</p>
                  <p className="text-sm text-[#94A3B8]">@Sulaymonov_Abdulaziz</p>
                </div>
              </a>
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <p className="text-sm text-amber-200">
                  Savollar va takliflar uchun aloqaga chiqing
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
