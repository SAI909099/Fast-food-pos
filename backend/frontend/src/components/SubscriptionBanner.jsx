import { useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { AlertTriangle, Clock, Lock, RefreshCw } from 'lucide-react';

export default function SubscriptionBanner() {
  const { subscriptionStatus, subscriptionExpires, subscriptionDaysLeft, refreshSubscription, user, graceMessage, readonlyMessage, blockedMessage, paymentInfo } = useAuth();

  useEffect(() => {
    if (!user || user.role === 'superadmin') return;
    refreshSubscription();
  }, []);

  if (!subscriptionStatus || subscriptionStatus === 'active') return null;

  if (subscriptionStatus === 'grace') {
    return (
      <div className="mx-6 mt-4 px-5 py-3.5 rounded-xl border flex items-center gap-3"
        style={{ background: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(245, 158, 11, 0.15)' }}>
          <Clock className="w-5 h-5 text-amber-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-amber-400">
            {graceMessage || 'Obuna muddati tugash arafasida'}
          </p>
          <p className="text-xs text-amber-400/70 mt-0.5">
            Obunangiz {subscriptionExpires} da tugaydi.
            {subscriptionDaysLeft !== null && subscriptionDaysLeft !== undefined && (
              <> {subscriptionDaysLeft} kun qoldi.</>
            )}
          </p>
          {paymentInfo && (
            <p className="text-xs text-amber-400/90 mt-1 font-medium">{paymentInfo}</p>
          )}
        </div>
        <button onClick={refreshSubscription} className="p-2 rounded-lg hover:bg-white/10 text-amber-400/70 hover:text-amber-400 transition-all" title="Yangilash">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    );
  }

  if (subscriptionStatus === 'readonly') {
    return (
      <div className="mx-6 mt-4 px-5 py-3.5 rounded-xl border flex items-center gap-3"
        style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(239, 68, 68, 0.15)' }}>
          <AlertTriangle className="w-5 h-5 text-red-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-red-400">
            {readonlyMessage || 'Obuna muddati tugagan — Faqat o\'qish rejimi'}
          </p>
          <p className="text-xs text-red-400/70 mt-0.5">
            Yangi buyurtmalar, mahsulotlar va o'zgarishlar bloklangan. Obunani yangilang.
          </p>
          {paymentInfo && (
            <p className="text-xs text-red-400/90 mt-1 font-medium">{paymentInfo}</p>
          )}
        </div>
        <button onClick={refreshSubscription} className="p-2 rounded-lg hover:bg-white/10 text-red-400/70 hover:text-red-400 transition-all" title="Yangilash">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    );
  }

  if (subscriptionStatus === 'blocked') {
    return (
      <div className="mx-6 mt-4 px-5 py-3.5 rounded-xl border flex items-center gap-3"
        style={{ background: 'rgba(239, 68, 68, 0.15)', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(239, 68, 68, 0.2)' }}>
          <Lock className="w-5 h-5 text-red-400" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-red-400">
            {blockedMessage || 'Tizim bloklangan'}
          </p>
          <p className="text-xs text-red-400/70 mt-0.5">
            Obunangiz muddati tugagan. Tizimdan foydalanish uchun obunani yangilang.
          </p>
          {paymentInfo && (
            <p className="text-xs text-red-400/90 mt-1 font-medium">{paymentInfo}</p>
          )}
        </div>
        <button onClick={refreshSubscription} className="p-2 rounded-lg hover:bg-white/10 text-red-400/70 hover:text-red-400 transition-all" title="Yangilash">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return null;
}
