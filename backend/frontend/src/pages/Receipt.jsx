import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import { Printer, ArrowLeft, CheckCircle } from 'lucide-react';

const orderTypeLabels = {
  dine_in: 'Buyurtma (Stol)',
  yandex: 'Yandex Yetkazib berish',
  uzum: 'Uzum Yetkazib berish',
  delivery: 'Yetkazib berish',
};

function formatPrice(val) {
  return Number(val).toLocaleString('uz-UZ') + " so'm";
}

export default function Receipt() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { restaurant } = useAuth();
  const [order, setOrder] = useState(null);
  const [receiptSettings, setReceiptSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [autoPrinted, setAutoPrinted] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState('001');
  const receiptRef = useRef();

  useEffect(() => {
    if (!orderId) { setLoading(false); return; }
    Promise.all([
      api.get(`/orders/${orderId}/`),
      api.get('/receipt-settings/').catch(() => ({ data: {} })),
    ]).then(([orderRes, settingsRes]) => {
      const ord = orderRes.data;
      setOrder(ord);
      setReceiptSettings(settingsRes.data);
      const orderDate = new Date(ord.created_at).toISOString().split('T')[0];
      api.get('/orders/', { params: { status: '' } }).then(r => {
        const dayOrders = r.data.filter(o => {
          const d = new Date(o.created_at).toISOString().split('T')[0];
          return d === orderDate;
        }).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        const idx = dayOrders.findIndex(o => o.id === ord.id);
        setReceiptNumber(String(idx + 1).padStart(4, '0'));
        setLoading(false);
      }).catch(() => {
        setReceiptNumber(String(ord.id).padStart(4, '0'));
        setLoading(false);
      });
    });
  }, [orderId]);

  useEffect(() => {
    if (order && receiptSettings && !autoPrinted && !loading) {
      const timer = setTimeout(() => {
        handlePrint();
        setAutoPrinted(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [order, receiptSettings, loading, autoPrinted]);

  const handlePrint = () => {
    const content = receiptRef.current;
    if (!content) return;
    const s = receiptSettings || {};
    const width = (s.paper_width || 80) * 3;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html><head><title>Chek #${order?.id || ''}</title>
      <style>
        @page { size: ${width}px auto; margin: 0; }
        body { font-family: 'Courier New', monospace; padding: 10px; max-width: ${width}px; margin: 0 auto; font-size: ${s.font_size || 12}px; line-height: ${(s.line_spacing || 4) + 14}px; }
        .center { text-align: center; }
        .left { text-align: left; }
        .right { text-align: right; }
        .bold { font-weight: bold; }
        .line { border-top: 1px dashed #999; margin: 8px 0; }
        .item { display: flex; justify-content: space-between; margin: 3px 0; }
        .total-line { border-top: 2px dashed #000; margin: 8px 0; padding-top: 8px; }
        .total { font-size: 16px; font-weight: bold; }
        img { max-width: 80px; max-height: 80px; }
        .small { font-size: 10px; color: #666; }
        .thankyou { margin-top: 15px; font-weight: bold; }
        .footer { margin-top: 10px; font-size: 10px; color: #999; text-align: center; }
      </style></head><body>
      ${content.innerHTML}
      </body></html>
    `);
    printWindow.document.close();
    setTimeout(() => { printWindow.print(); }, 200);
  };

  if (loading) return <div className="flex justify-center py-10"><div className="w-8 h-8 border-4 border-[#FF5C35] border-t-transparent rounded-full animate-spin" /></div>;

  if (!order) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <CheckCircle className="w-16 h-16 mx-auto mb-4 text-slate-600" />
        <h2 className="text-xl font-semibold text-white mb-2">Buyurtma topilmadi</h2>
        <p className="text-[#94A3B8]">Buyurtma ID kiriting</p>
      </div>
    );
  }

  const s = receiptSettings || {};
  const alignClass = s.header_alignment === 'left' ? 'left' : s.header_alignment === 'right' ? 'right' : 'center';
  const now = new Date(order.created_at);
  const paidAmount = order.payment_details?.[0]?.amount || order.total;
  const change = paidAmount - order.total;

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white/[0.04]/50 border border-white/[0.08]/50 text-slate-300 hover:text-white transition-all">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">Chek</h1>
          <p className="text-[#94A3B8] mt-1">Buyurtma #{order.daily_number}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.08]/50 overflow-hidden" style={{ background: '#222B3A' }}>
        <div ref={receiptRef} className="p-6 bg-white text-black" style={{ fontFamily: "'Courier New', monospace", fontSize: `${s.font_size || 12}px` }}>
          {/* Logo - Big and centered with space below */}
          {s.show_logo !== false && s.logo && (
            <div style={{ textAlign: 'center', marginBottom: '20px' }}><img src={s.logo} alt="" style={{ maxHeight: '120px' }} /></div>
          )}
          {s.show_logo !== false && !s.logo && restaurant?.logo && (
            <div style={{ textAlign: 'center', marginBottom: '20px' }}><img src={restaurant.logo} alt="" style={{ maxHeight: '120px' }} /></div>
          )}

          {/* Order Info */}
          <div style={{ fontSize: '12px', marginBottom: '10px' }}>
            {s.show_receipt_number !== false && (
              <div style={{ marginBottom: '6px', textAlign: 'center' }}>
                <div style={{ display: 'inline-block', border: '2px solid #000', borderRadius: '6px', padding: '4px 16px', background: '#F0F0F0' }}>
                  <span style={{ fontWeight: 'bold', letterSpacing: '1px' }}>Chek: {receiptNumber}</span>
                </div>
              </div>
            )}
            {s.show_cashier !== false && order.cashier_name && <div style={{ marginBottom: '2px' }}>Kassir: {order.cashier_name}</div>}
            {s.show_table_number !== false && order.table_number && <div style={{ marginBottom: '2px' }}>Stol: {order.table_number}</div>}
            {s.show_guest_count !== false && <div style={{ marginBottom: '2px' }}>Mehmonlar: {order.guest_count || 1}</div>}
            {s.show_date !== false && <div style={{ marginBottom: '2px' }}>Sana: {now.toLocaleDateString('uz-UZ')}</div>}
            {s.show_time !== false && <div style={{ marginBottom: '2px' }}>Vaqt: {now.toLocaleTimeString('uz-UZ')}</div>}
          </div>

          <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }} />

          {/* Items Table */}
          <div style={{ fontSize: '11px', marginBottom: '8px' }}>
            <div style={{ display: 'flex', fontWeight: 'bold', marginBottom: '6px', paddingBottom: '4px', borderBottom: '1px solid #000' }}>
              <span style={{ flex: 2 }}>Mahsulot</span>
              <span style={{ flex: 1, textAlign: 'right' }}>Soni</span>
              <span style={{ flex: 1, textAlign: 'right' }}>Narx</span>
              <span style={{ flex: 1, textAlign: 'right' }}>Summa</span>
            </div>
            {order.items?.map((item, i) => (
              <div key={i} style={{ display: 'flex', marginBottom: '4px' }}>
                <span style={{ flex: 2 }}>{item.product_name}</span>
                <span style={{ flex: 1, textAlign: 'right' }}>{item.quantity}</span>
                <span style={{ flex: 1, textAlign: 'right' }}>{Number(item.price).toLocaleString('uz-UZ')}</span>
                <span style={{ flex: 1, textAlign: 'right' }}>{Number(item.price * item.quantity).toLocaleString('uz-UZ')}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }} />

          {/* Totals */}
          <div style={{ fontSize: '12px' }}>
            {s.show_grand_total !== false && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px', marginTop: '8px', paddingTop: '8px', borderTop: '2px dashed #000' }}><span>JAMI:</span><span>{formatPrice(order.total)}</span></div>
            )}
            {s.show_payment_method !== false && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}><span>To'lov:</span><span>{order.payment_method === 'cash' ? 'Naqd' : order.payment_method === 'card' ? 'Karta' : order.payment_method}</span></div>
            )}
          </div>

          <div className="line" />

          {/* QR Code */}
          {s.show_qr_code !== false && (
            <div className="center" style={{ margin: '10px 0' }}>
              <div style={{ width: '80px', height: '80px', border: '1px solid #ccc', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: '#999' }}>QR</div>
            </div>
          )}

          {/* Footer */}
          <div className="footer">
            {s.show_footer_divider !== false && <div className="line" />}
            {s.thank_you_message && <div className="thankyou center">{s.thank_you_message}</div>}
            {s.complaint_phone && <div>Shikoyat: {s.complaint_phone}</div>}
            {s.footer_website && <div>{s.footer_website}</div>}
            {s.footer_instagram && <div>IG: {s.footer_instagram}</div>}
            {s.footer_telegram && <div>TG: {s.footer_telegram}</div>}
            {s.return_policy && <div style={{ marginTop: '8px', fontSize: '9px' }}>{s.return_policy}</div>}
            {s.powered_by_text && <div style={{ marginTop: '8px', fontSize: '9px' }}>{s.powered_by_text}</div>}
          </div>
        </div>

        <div className="p-4 border-t border-white/[0.08]/50">
          <button onClick={handlePrint}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}>
            <Printer className="w-5 h-5" /> Qayta chop etish
          </button>
        </div>
      </div>

      <div className="rounded-2xl p-4 border border-white/[0.08]/50" style={{ background: '#222B3A' }}>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#94A3B8]">Holat:</span>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            order.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
            order.status === 'preparing' ? 'bg-amber-500/20 text-amber-400' :
            order.status === 'ready' ? 'bg-blue-500/20 text-blue-400' :
            'bg-slate-500/20 text-[#94A3B8]'
          }`}>{order.status_display}</span>
        </div>
      </div>
    </div>
  );
}