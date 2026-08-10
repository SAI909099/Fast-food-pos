import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from './api';

const AuthContext = createContext(null);

function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

function isAfter5AM() {
  const now = new Date();
  const hours = now.getHours();
  return hours >= 5;
}

function needsDailyLogin() {
  const loginTime = localStorage.getItem('login_time');
  if (!loginTime) return true;

  const loginDate = new Date(parseInt(loginTime));
  const now = new Date();

  const loginDayStart = new Date(loginDate);
  loginDayStart.setHours(5, 0, 0, 0);

  const today5AM = new Date(now);
  today5AM.setHours(5, 0, 0, 0);

  const tomorrow5AM = new Date(today5AM);
  tomorrow5AM.setDate(tomorrow5AM.getDate() + 1);

  if (now >= tomorrow5AM) {
    return true;
  }

  if (now >= today5AM && loginDate < loginDayStart) {
    return true;
  }

  return false;
}

function logoutAll() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
  localStorage.removeItem('login_time');
  window.location.href = '/login';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subStatus, setSubStatus] = useState(null);
  const [subExpires, setSubExpires] = useState(null);
  const [subDaysLeft, setSubDaysLeft] = useState(null);
  const [graceMessage, setGraceMessage] = useState('');
  const [readonlyMessage, setReadonlyMessage] = useState('');
  const [blockedMessage, setBlockedMessage] = useState('');
  const [paymentInfo, setPaymentInfo] = useState('');

  useEffect(() => {
    const accessToken = localStorage.getItem('access_token');
    const refreshToken = localStorage.getItem('refresh_token');

    if (!accessToken || !refreshToken) {
      setLoading(false);
      return;
    }

    if (isTokenExpired(accessToken) || needsDailyLogin()) {
      logoutAll();
      return;
    }

    const stored = localStorage.getItem('user');
    if (stored) {
      const userData = JSON.parse(stored);
      setUser(userData);
      if (userData.restaurant_name) {
        setRestaurant({
          id: userData.restaurant,
          name: userData.restaurant_name,
          logo: userData.restaurant_logo,
        });
      }
      setSubStatus(userData.subscription_status || null);
      setSubExpires(userData.subscription_expires || null);
      setSubDaysLeft(userData.subscription_days_left || null);
    }
    setLoading(false);
  }, []);

  const refreshSubscription = useCallback(async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      const res = await api.get('/auth/subscription/');
      setSubStatus(res.data.subscription_status);
      setSubExpires(res.data.subscription_expires);
      setSubDaysLeft(res.data.subscription_days_left);
      setGraceMessage(res.data.grace_message || '');
      setReadonlyMessage(res.data.readonly_message || '');
      setBlockedMessage(res.data.blocked_message || '');
      setPaymentInfo(res.data.payment_info || '');
      if (user) {
        const updatedUser = {
          ...user,
          subscription_status: res.data.subscription_status,
          subscription_expires: res.data.subscription_expires,
          subscription_days_left: res.data.subscription_days_left,
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
      }
    } catch (err) {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    if (!user || user.role === 'superadmin') return;
    refreshSubscription();
    const interval = setInterval(refreshSubscription, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user?.id]);

  const login = async (username, password) => {
    const res = await api.post('/auth/login/', { username, password });
    localStorage.setItem('access_token', res.data.access);
    localStorage.setItem('refresh_token', res.data.refresh);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    localStorage.setItem('login_time', Date.now());
    setUser(res.data.user);
    setSubStatus(res.data.user.subscription_status || null);
    setSubExpires(res.data.user.subscription_expires || null);
    setSubDaysLeft(res.data.user.subscription_days_left || null);
    if (res.data.user.restaurant_name) {
      setRestaurant({
        id: res.data.user.restaurant,
        name: res.data.user.restaurant_name,
        logo: res.data.user.restaurant_logo,
      });
    }
    return res.data.user;
  };

  const register = async (data) => {
    const res = await api.post('/auth/register/', data);
    localStorage.setItem('access_token', res.data.access);
    localStorage.setItem('refresh_token', res.data.refresh);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    localStorage.setItem('login_time', Date.now());
    setUser(res.data.user);
    setSubStatus(res.data.user.subscription_status || null);
    setSubExpires(res.data.user.subscription_expires || null);
    setSubDaysLeft(res.data.user.subscription_days_left || null);
    if (res.data.user.restaurant_name) {
      setRestaurant({
        id: res.data.user.restaurant,
        name: res.data.user.restaurant_name,
        logo: res.data.user.restaurant_logo,
      });
    }
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
    setRestaurant(null);
    setSubStatus(null);
    setSubExpires(null);
    setSubDaysLeft(null);
    setGraceMessage('');
    setReadonlyMessage('');
    setBlockedMessage('');
    setPaymentInfo('');
  };

  const updateRestaurant = (data) => {
    setRestaurant(prev => ({ ...prev, ...data }));
    if (user) {
      const updatedUser = { ...user, restaurant_name: data.name || user.restaurant_name, restaurant_logo: data.logo || user.restaurant_logo };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
  };

  const isSuperAdmin = user?.role === 'superadmin';
  const subscriptionStatus = subStatus;
  const isReadOnly = subscriptionStatus === 'readonly';
  const isBlocked = subscriptionStatus === 'blocked';
  const isGrace = subscriptionStatus === 'grace';
  const subscriptionExpires = subExpires;
  const subscriptionDaysLeft = subDaysLeft;

  return (
    <AuthContext.Provider value={{
      user, restaurant, login, register, logout, loading, updateRestaurant,
      isSuperAdmin, subscriptionStatus, isReadOnly, isBlocked, isGrace,
      subscriptionExpires, subscriptionDaysLeft, refreshSubscription,
      graceMessage, readonlyMessage, blockedMessage, paymentInfo,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
