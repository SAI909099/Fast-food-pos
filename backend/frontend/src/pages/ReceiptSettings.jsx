import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../AuthContext';
import api from '../api';
import {
  Settings, FileText, Layout, Printer, Eye, Upload, Save, X,
  Check, ChevronDown
} from 'lucide-react';

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center justify-between p-3 rounded-xl bg-[#0F172A] cursor-pointer group hover:bg-[#131C2E] transition-colors">
      <span className="text-sm text-slate-300 group-hover:text-white transition-colors">{label}</span>
      <div className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-[#FF5C35]' : 'bg-white/10'}`}
        onClick={(e) => { e.preventDefault(); onChange(!checked); }}>
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform shadow-md ${checked ? 'left-6' : 'left-1'}`} />
      </div>
    </label>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = 'text' }) {
  return (
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none placeholder:text-slate-600" />
  );
}

function TextArea({ value, onChange, rows = 3 }) {
  return (
    <textarea value={value} onChange={e => onChange(e.target.value)} rows={rows}
      className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none resize-none" />
  );
}

function Select({ value, onChange, children }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="w-full h-11 px-4 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#FF5C35] focus:outline-none appearance-none cursor-pointer">
      {children}
    </select>
  );
}

function ReceiptPreview({ settings, restaurant }) {
  const s = settings || {};
  const now = new Date();
  return (
    <div className="mx-auto bg-white rounded-lg shadow-2xl overflow-hidden" style={{ width: `${(s.paper_width || 80) * 4}px`, fontFamily: 'monospace', fontSize: `${s.font_size || 12}px`, lineHeight: `${(s.line_spacing || 4) + 14}px` }}>
      <div className="p-4 text-black">
        {/* Logo - Big and centered with space below */}
        {s.show_logo && s.logo && (
          <div className="text-center" style={{ marginBottom: '20px' }}><img src={s.logo} alt="" style={{ display: 'block', margin: '0 auto', maxHeight: '120px' }} /></div>
        )}

        {/* Restaurant Name */}
        {s.show_restaurant_name && restaurant?.name && (
          <div className="text-center font-bold" style={{ fontSize: '16px', marginBottom: '4px' }}>{restaurant.name}</div>
        )}

        {/* Branch Name */}
        {s.show_branch && s.branch_name && (
          <div className="text-center" style={{ fontSize: '12px', marginBottom: '4px' }}>{s.branch_name}</div>
        )}

        {/* Address */}
        {s.show_address && s.address && (
          <div className="text-center" style={{ fontSize: '11px', marginBottom: '4px' }}>{s.address}</div>
        )}

        {/* Phone */}
        {s.show_phone && s.phone && (
          <div className="text-center" style={{ fontSize: '11px', marginBottom: '8px' }}>{s.phone}</div>
        )}

        {/* Order Info */}
        <div style={{ fontSize: '12px', marginBottom: '10px' }}>
          {s.show_receipt_number && (
            <div style={{ marginBottom: '6px', textAlign: 'center' }}>
              <div style={{ display: 'inline-block', border: '2px solid #000', borderRadius: '6px', padding: '4px 16px', background: '#F0F0F0' }}>
                <span style={{ fontWeight: 'bold', letterSpacing: '1px' }}>Chek: 0001</span>
              </div>
            </div>
          )}
          {s.show_cashier && <div style={{ marginBottom: '2px' }}>Kassir: Nodira</div>}
          {s.show_table_number && <div style={{ marginBottom: '2px' }}>Stol: 5</div>}
          {s.show_guest_count && <div style={{ marginBottom: '2px' }}>Mehmonlar: 2</div>}
          {s.show_date && <div style={{ marginBottom: '2px' }}>Sana: {now.toLocaleDateString('uz-UZ')}</div>}
          {s.show_time && <div style={{ marginBottom: '2px' }}>Vaqt: {now.toLocaleTimeString('uz-UZ')}</div>}
        </div>

        <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }} />

        {/* Items Table */}
        <div style={{ fontSize: '11px', marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginBottom: '6px', paddingBottom: '4px', borderBottom: '1px solid #000' }}>
            <span style={{ flex: 2 }}>Mahsulot</span>
            <span style={{ flex: 1, textAlign: 'right' }}>Soni</span>
            <span style={{ flex: 1, textAlign: 'right' }}>Narx</span>
            <span style={{ flex: 1, textAlign: 'right' }}>Summa</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ flex: 2 }}>Burger Classic</span>
            <span style={{ flex: 1, textAlign: 'right' }}>1</span>
            <span style={{ flex: 1, textAlign: 'right' }}>35 000</span>
            <span style={{ flex: 1, textAlign: 'right' }}>35 000</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ flex: 2 }}>Cola 1L</span>
            <span style={{ flex: 1, textAlign: 'right' }}>2</span>
            <span style={{ flex: 1, textAlign: 'right' }}>12 000</span>
            <span style={{ flex: 1, textAlign: 'right' }}>24 000</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ flex: 2 }}>French Fries</span>
            <span style={{ flex: 1, textAlign: 'right' }}>1</span>
            <span style={{ flex: 1, textAlign: 'right' }}>18 000</span>
            <span style={{ flex: 1, textAlign: 'right' }}>18 000</span>
          </div>
        </div>

        <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }} />

        {/* Totals */}
        <div style={{ fontSize: '12px' }}>
          {s.show_subtotal && <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}><span>Jami:</span><span>72 000 so'm</span></div>}
          {s.show_discount && <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}><span>Chegirma:</span><span>-0 so'm</span></div>}
          {s.show_tax && <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}><span>QQS:</span><span>0 so'm</span></div>}
          {s.show_grand_total && <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px', marginTop: '8px', paddingTop: '8px', borderTop: '2px dashed #000' }}><span>JAMI:</span><span>72 000 so'm</span></div>}
          {s.show_payment_method && <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}><span>To'lov:</span><span>Naqd</span></div>}
          {s.show_paid_amount && <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}><span>To'langan:</span><span>72 000 so'm</span></div>}
          {s.show_change && <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}><span>Qaytim:</span><span>0 so'm</span></div>}
        </div>

        <div style={{ borderTop: '1px dashed #000', margin: '12px 0' }} />

        {/* Footer */}
        <div className="text-center text-xs">
          {s.show_footer_divider && <div className="mb-2">{'· '.repeat(20)}</div>}
          {s.thank_you_message && <div className="font-bold mb-2">{s.thank_you_message}</div>}
          {s.complaint_phone && <div>Shikoyat: {s.complaint_phone}</div>}
          {s.footer_website && <div>{s.footer_website}</div>}
          {s.footer_instagram && <div>IG: {s.footer_instagram}</div>}
          {s.footer_telegram && <div>TG: {s.footer_telegram}</div>}
          {s.return_policy && <div className="mt-2 text-[10px] text-gray-500">{s.return_policy}</div>}
          {s.powered_by_text && <div className="mt-2 text-[10px] text-gray-400">{s.powered_by_text}</div>}
        </div>
      </div>
    </div>
  );
}

function GeneralTab({ s, setS }) {
  const set = (k, v) => setS(prev => ({ ...prev, [k]: v }));
  const fileRef = useRef(null);

  const handleLogo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => set('logo', reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-4 mb-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-2xl bg-[#0F172A] border-2 border-dashed border-white/10 flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#FF5C35]/50 transition-colors"
            onClick={() => fileRef.current?.click()}>
            {s.logo ? <img src={s.logo} alt="Logo" className="w-full h-full object-contain" /> : <Upload className="w-8 h-8 text-[#64748B]" />}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleLogo} className="hidden" />
        </div>
        <div className="text-center">
          <h3 className="text-white font-semibold">Restoran logotipi</h3>
          <p className="text-[#64748B] text-xs">PNG, JPG. 200x200px tavsiya etiladi</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Filial nomi"><Input value={s.branch_name || ''} onChange={v => set('branch_name', v)} placeholder="Filial nomi" /></Field>
        <Field label="Telefon"><Input value={s.phone || ''} onChange={v => set('phone', v)} placeholder="+998 90 123 45 67" /></Field>
        <Field label="Ikkinchi telefon"><Input value={s.phone_secondary || ''} onChange={v => set('phone_secondary', v)} placeholder="+998 91 765 43 21" /></Field>
        <Field label="Email"><Input value={s.email || ''} onChange={v => set('email', v)} placeholder="info@restaurant.uz" /></Field>
      </div>
      <Field label="Manzil"><Input value={s.address || ''} onChange={v => set('address', v)} placeholder="Toshkent, Amir Temur ko'chasi 1" /></Field>
      <div className="grid grid-cols-3 gap-4">
        <Field label="Website"><Input value={s.website || ''} onChange={v => set('website', v)} placeholder="restaurant.uz" /></Field>
        <Field label="Instagram"><Input value={s.instagram || ''} onChange={v => set('instagram', v)} placeholder="@restaurant" /></Field>
        <Field label="Telegram"><Input value={s.telegram || ''} onChange={v => set('telegram', v)} placeholder="@restaurant" /></Field>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Field label="INN (Soliq raqami)"><Input value={s.tax_number || ''} onChange={v => set('tax_number', v)} placeholder="123456789" /></Field>
        <Field label="Valyuta"><Input value={s.currency || ''} onChange={v => set('currency', v)} placeholder="so'm" /></Field>
        <Field label="Til">
          <Select value={s.language || 'uz'} onChange={v => set('language', v)}>
            <option value="uz">O'zbekcha</option>
            <option value="en">English</option>
            <option value="ru">Русский</option>
          </Select>
        </Field>
      </div>
    </div>
  );
}

function HeaderTab({ s, setS }) {
  const set = (k, v) => setS(prev => ({ ...prev, [k]: v }));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Toggle checked={s.show_logo !== false} onChange={v => set('show_logo', v)} label="Logo ko'rsatish" />
        <Toggle checked={s.show_restaurant_name !== false} onChange={v => set('show_restaurant_name', v)} label="Restoran nomi" />
        <Toggle checked={s.show_branch !== false} onChange={v => set('show_branch', v)} label="Filial nomi" />
        <Toggle checked={s.show_address !== false} onChange={v => set('show_address', v)} label="Manzil" />
        <Toggle checked={s.show_phone !== false} onChange={v => set('show_phone', v)} label="Telefon" />
        <Toggle checked={s.show_date !== false} onChange={v => set('show_date', v)} label="Sana" />
        <Toggle checked={s.show_time !== false} onChange={v => set('show_time', v)} label="Vaqt" />
        <Toggle checked={s.show_cashier !== false} onChange={v => set('show_cashier', v)} label="Kassir" />
        <Toggle checked={s.show_table_number !== false} onChange={v => set('show_table_number', v)} label="Stol raqami" />
        <Toggle checked={s.show_guest_count !== false} onChange={v => set('show_guest_count', v)} label="Mehmonlar soni" />
        <Toggle checked={s.show_receipt_number !== false} onChange={v => set('show_receipt_number', v)} label="Chek raqami" />
        <Toggle checked={s.show_order_number !== false} onChange={v => set('show_order_number', v)} label="Buyurtma raqami" />
        <Toggle checked={s.show_qr_code !== false} onChange={v => set('show_qr_code', v)} label="QR kod" />
        <Toggle checked={s.show_barcode !== false} onChange={v => set('show_barcode', v)} label="Barcode" />
      </div>
      <Field label="Sarlavha tekislash">
        <Select value={s.header_alignment || 'center'} onChange={v => set('header_alignment', v)}>
          <option value="left">Chap</option>
          <option value="center">Markaz</option>
          <option value="right">O'ng</option>
        </Select>
      </Field>
    </div>
  );
}

function FooterTab({ s, setS }) {
  const set = (k, v) => setS(prev => ({ ...prev, [k]: v }));
  return (
    <div className="space-y-4">
      <Field label="Minnatdorlik xabari"><Input value={s.thank_you_message || ''} onChange={v => set('thank_you_message', v)} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Shikoyat telefoni"><Input value={s.complaint_phone || ''} onChange={v => set('complaint_phone', v)} placeholder="+998 90 111 22 33" /></Field>
        <Field label="Website"><Input value={s.footer_website || ''} onChange={v => set('footer_website', v)} placeholder="restaurant.uz" /></Field>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Instagram"><Input value={s.footer_instagram || ''} onChange={v => set('footer_instagram', v)} placeholder="@restaurant" /></Field>
        <Field label="Telegram"><Input value={s.footer_telegram || ''} onChange={v => set('footer_telegram', v)} placeholder="@restaurant" /></Field>
      </div>
      <Field label="Qaytarish siyosati"><TextArea value={s.return_policy || ''} onChange={v => set('return_policy', v)} rows={2} /></Field>
      <Field label="Powered by matni"><Input value={s.powered_by_text || ''} onChange={v => set('powered_by_text', v)} /></Field>
      <Toggle checked={s.show_footer_divider !== false} onChange={v => set('show_footer_divider', v)} label="Chiziq ajratuvchi" />
    </div>
  );
}

function PrinterTab({ s, setS }) {
  const set = (k, v) => setS(prev => ({ ...prev, [k]: v }));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Printer modeli">
          <Select value={s.printer_model || 'XP-80T'} onChange={v => set('printer_model', v)}>
            <option value="XP-80T">XP-80T</option>
            <option value="XP-58IIH">XP-58IIH</option>
            <option value="TM-T88VI">TM-T88VI</option>
            <option value="Other">Boshqa</option>
          </Select>
        </Field>
        <Field label="Qog'oz kengligi">
          <Select value={String(s.paper_width || 80)} onChange={v => set('paper_width', Number(v))}>
            <option value="58">58mm</option>
            <option value="80">80mm</option>
          </Select>
        </Field>
        <Field label="Belgilar kengligi"><Input type="number" value={String(s.character_width || 48)} onChange={v => set('character_width', Number(v))} /></Field>
        <Field label="Chop etish zichirligi"><Input type="number" value={String(s.print_density || 7)} onChange={v => set('print_density', Number(v))} /></Field>
        <Field label="Nusxalar soni"><Input type="number" value={String(s.print_copies || 1)} onChange={v => set('print_copies', Number(v))} /></Field>
        <Field label="Kodlash">
          <Select value={s.character_encoding || 'UTF-8'} onChange={v => set('character_encoding', v)}>
            <option value="UTF-8">UTF-8</option>
            <option value="CP1251">CP1251</option>
            <option value="CP437">CP437</option>
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Toggle checked={s.auto_cut !== false} onChange={v => set('auto_cut', v)} label="Avtomatik kesish" />
        <Toggle checked={s.open_cash_drawer || false} onChange={v => set('open_cash_drawer', v)} label="Kassa ochish" />
        <Toggle checked={s.print_logo || false} onChange={v => set('print_logo', v)} label="Logoni chop etish" />
        <Toggle checked={s.print_qr_code || false} onChange={v => set('print_qr_code', v)} label="QR kod chop etish" />
        <Toggle checked={s.print_barcode || false} onChange={v => set('print_barcode', v)} label="Barcode chop etish" />
      </div>
    </div>
  );
}

function PreviewTab({ s, restaurant }) {
  const setLayout = (v) => {};
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-[#94A3B8]">
        <Eye className="w-4 h-4" /> Jonli oldindan ko'rish — har bir o'zgarish avtomatik yangilanadi
      </div>
      <div className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-2xl p-6 min-h-[500px] flex items-start justify-center overflow-auto">
        <ReceiptPreview settings={s} restaurant={restaurant} />
      </div>
    </div>
  );
}

export default function ReceiptSettingsPage() {
  const { restaurant } = useAuth();
  const [settings, setSettings] = useState(null);
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/receipt-settings/').then(r => { setSettings(r.data); setLoading(false); });
  }, []);

  const handleSave = () => {
    setSaving(true);
    const data = { ...settings };
    delete data.id;
    delete data.restaurant;

    if (data.logo && data.logo.startsWith('data:')) {
      const formData = new FormData();
      const arr = data.logo.split(',');
      const mime = arr[0].match(/:(.*?);/)[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) u8arr[n] = bstr.charCodeAt(n);
      const file = new File([u8arr], 'receipt_logo.png', { type: mime });
      formData.append('logo', file);
      Object.keys(data).forEach(k => { if (k !== 'logo') formData.append(k, data[k]); });
      api.put('/receipt-settings/', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then(r => { setSettings(r.data); setSaving(false); })
        .catch(() => setSaving(false));
    } else {
      api.put('/receipt-settings/', data).then(r => {
        setSettings(r.data);
        setSaving(false);
      }).catch(() => setSaving(false));
    }
  };

  const tabs = [
    { id: 'general', label: 'Umumiy', icon: Settings },
    { id: 'header', label: 'Sarlavha', icon: FileText },
    { id: 'footer', label: 'Pastki qism', icon: FileText },
    { id: 'printer', label: 'Printer', icon: Printer },
    { id: 'preview', label: 'Oldindan ko\'rish', icon: Eye },
  ];

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
              <FileText className="w-5 h-5 text-white" />
            </div>
            Chek sozlamalari
          </h1>
          <p className="text-[#94A3B8] text-sm mt-1">Chek dizaynini sozlang</p>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
          {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          Saqlash
        </button>
      </div>

      <div className="flex gap-1 bg-[#222B3A] p-1 rounded-xl border border-white/5">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex-1 justify-center ${
              activeTab === tab.id ? 'bg-[#FF5C35] text-white shadow-lg shadow-[#FF5C35]/20' : 'text-[#94A3B8] hover:text-white hover:bg-white/5'
            }`}>
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="bg-[#222B3A] rounded-2xl border border-white/10 p-6">
        {activeTab === 'general' && <GeneralTab s={settings} setS={setSettings} />}
        {activeTab === 'header' && <HeaderTab s={settings} setS={setSettings} />}
        {activeTab === 'footer' && <FooterTab s={settings} setS={setSettings} />}
        {activeTab === 'printer' && <PrinterTab s={settings} setS={setSettings} />}
        {activeTab === 'preview' && <PreviewTab s={settings} restaurant={restaurant} />}
      </div>
    </div>
  );
}