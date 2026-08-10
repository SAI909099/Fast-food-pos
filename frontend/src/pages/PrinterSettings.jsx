import { useState, useEffect } from 'react';
import api from '../api';
import {
  Printer, Plus, X, Edit2, Trash2, Eye, Loader2,
  Network, Usb, CheckCircle, AlertCircle, ChevronDown,
  RefreshCw, ArrowRight, Search
} from 'lucide-react';
import DarkSelect from '../components/DarkSelect';

const PRINTER_TYPES = [
  { value: 'receipt', label: 'Kvitansiya' },
  { value: 'kitchen', label: 'Oshxona' },
];

const CONNECTION_TYPES = [
  { value: 'network', label: 'Tarmoq (IP)' },
  { value: 'usb', label: 'USB' },
];

function Modal({ isOpen, onClose, title, icon: Icon, color, children }) {
  const modalRef = require('react').useRef(null);

  require('react').useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div
        ref={modalRef}
        className="w-full max-w-lg rounded-2xl border border-white/[0.08] shadow-2xl animate-fade-in outline-none"
        style={{ background: '#222B3A', boxShadow: `0 0 60px ${color}15` }}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
              <Icon className="w-5 h-5" style={{ color }} />
            </div>
            <h2 className="text-lg font-semibold text-white">{title}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
      {children}
    </div>
  );
}

function Input(props) {
  return (
    <input
      {...props}
      className={`w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all ${props.className || ''}`}
    />
  );
}

function ActionButtons({ onCancel, onSubmit, submitLabel, submitColor = '#FF5C35', loading = false }) {
  return (
    <div className="flex gap-3 pt-4">
      <button
        type="button"
        onClick={onCancel}
        className="flex-1 py-3 rounded-xl text-sm font-medium text-slate-300 border border-white/[0.08] hover:bg-white/[0.04] transition-all"
      >
        Bekor qilish
      </button>
      <button
        type="submit"
        disabled={loading}
        onClick={onSubmit}
        className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
        style={{ background: `linear-gradient(135deg, ${submitColor}, ${submitColor}dd)` }}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {submitLabel}
      </button>
    </div>
  );
}

function PreviewModal({ isOpen, onClose, printer, products, orderNumber }) {
  if (!isOpen || !printer) return null;

  const kitchenProducts = printer.printer_type === 'kitchen' ? products : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-md rounded-2xl border border-white/[0.08] shadow-2xl animate-fade-in" style={{ background: '#222B3A' }}>
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <Eye className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-semibold text-white">Print rejasi</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">
          <div className="mb-4">
            <p className="text-sm text-[#94A3B8] mb-1">Printer:</p>
            <p className="text-white font-medium">{printer.name}</p>
            <p className="text-xs text-slate-400">{printer.printer_type_display}</p>
          </div>

          <div className="rounded-xl bg-slate-800/50 p-4 mb-4" style={{ fontFamily: 'monospace', fontSize: '14px' }}>
            <div className="text-center border-b border-dashed border-slate-600 pb-2 mb-2">
              <p className="font-bold">ORDER #{orderNumber}</p>
              <p className="text-xs text-slate-400">{new Date().toLocaleString()}</p>
            </div>
            {kitchenProducts.length > 0 ? (
              <div className="space-y-2">
                {kitchenProducts.map((p, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{p.quantity}x {p.product_name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-1 text-sm">
                <p>1x Burger</p>
                <p>1x Hot Dog</p>
                <p>2x Cola</p>
              </div>
            )}
            <div className="border-t border-dashed border-slate-600 mt-4 pt-2 text-center">
              <p className="text-xs text-slate-400">--------------------------------</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl text-sm font-medium text-slate-300 border border-white/[0.08] hover:bg-white/[0.04] transition-all"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PrinterSettings() {
  const [printers, setPrinters] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);
  const [editingPrinter, setEditingPrinter] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [orderNumber] = useState(() => Math.floor(Math.random() * 900) + 100);
  const [scanning, setScanning] = useState(false);
  const [detectedPrinters, setDetectedPrinters] = useState([]);
  const [showDetectedList, setShowDetectedList] = useState(false);

  const [printerForm, setPrinterForm] = useState({
    name: '',
    printer_type: 'receipt',
    connection_type: 'network',
    address: '',
    port: 9100,
    is_active: true,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [printersRes, productsRes] = await Promise.all([
        api.get('/printers/'),
        api.get('/products-for-printer/'),
      ]);
      setPrinters(printersRes.data);
      setProducts(productsRes.data);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddPrinter = () => {
    setEditingPrinter(null);
    setPrinterForm({
      name: '',
      printer_type: 'receipt',
      connection_type: 'network',
      address: '',
      port: 9100,
      is_active: true,
    });
    setActiveModal('printer');
  };

  const handleEditPrinter = (printer) => {
    setEditingPrinter(printer);
    setPrinterForm({
      name: printer.name,
      printer_type: printer.printer_type,
      connection_type: printer.connection_type,
      address: printer.address || '',
      port: printer.port || 9100,
      is_active: printer.is_active,
    });
    setActiveModal('printer');
  };

  const handleSavePrinter = async () => {
    if (!printerForm.name.trim()) {
      alert('Iltimos, printer nomini kiriting!');
      return;
    }
    setSubmitting(true);
    try {
      if (editingPrinter) {
        await api.put(`/printers/${editingPrinter.id}/`, printerForm);
      } else {
        await api.post('/printers/', printerForm);
      }
      setActiveModal(null);
      loadData();
    } catch (err) {
      console.error('Failed to save printer:', err);
      const errorMsg = err.response?.data ? JSON.stringify(err.response.data) : 'Noma\'lum xatolik';
      alert('Xatolik: ' + errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePrinter = async (printer) => {
    if (!confirm(`${printer.name} o'chirilsinmi?`)) return;
    try {
      await api.delete(`/printers/${printer.id}/`);
      loadData();
    } catch (err) {
      console.error('Failed to delete printer:', err);
    }
  };

  const handleAssignPrinter = async (productId, printerId) => {
    try {
      const productData = products.find(p => p.id === productId);
      const existingPpId = productData?.product_printer_id;
      if (existingPpId) {
        await api.delete(`/product-printers/${existingPpId}/`);
      }
      if (printerId) {
        await api.post('/product-printers/', { product: productId, printer: printerId });
      }
      loadData();
    } catch (err) {
      console.error('Failed to assign printer:', err);
    }
  };

  const handlePreview = (printer) => {
    setPreviewData(printer);
    setActiveModal('preview');
  };

  const handleScanPrinters = async () => {
    setScanning(true);
    setDetectedPrinters([]);
    setShowDetectedList(false);
    try {
      const res = await api.get(`/scan-printers/?type=${printerForm.connection_type}`);
      const found = res.data.printers || [];
      setDetectedPrinters(found);
      if (found.length > 0) {
        setShowDetectedList(true);
      } else {
        alert('Printerlar topilmadi. IP manzilni qo\'lda kiriting yoki "Network" rejimida IP manzilni kiriting.');
      }
    } catch (err) {
      console.error('Failed to scan printers:', err);
      alert('Printerlarni skanerlashda xatolik');
    } finally {
      setScanning(false);
    }
  };

  const handleSelectDetectedPrinter = (printer) => {
    setPrinterForm(prev => ({
      ...prev,
      address: printer.address,
      name: prev.name || printer.name
    }));
    setShowDetectedList(false);
  };

  const handleTestPrint = async (printer) => {
    if (!confirm(`"${printer.name}" printeriga test sahifa chop etilsinmi?`)) return;
    try {
      const res = await api.post('/test-print/', { printer_id: printer.id });
      alert('Test sahifa yuborildi! Printerda chop etilganini tekshiring.');
    } catch (err) {
      console.error('Test print failed:', err);
      const errorMsg = err.response?.data?.error || 'Noma\'lum xatolik';
      alert('Xatolik: ' + errorMsg);
    }
  };

  const kitchenPrinters = printers.filter(p => p.printer_type === 'kitchen');
  const receiptPrinter = printers.find(p => p.printer_type === 'receipt');

  const groupedProducts = products.reduce((acc, product) => {
    const cat = product.category || ' kategoriyasiz';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(product);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">Printer sozlamalari</h1>
          <p className="text-[#94A3B8] mt-1 text-sm">Printerlar va mahsulot tayinlash</p>
        </div>
        <button
          onClick={handleAddPrinter}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-white transition-all hover:shadow-lg hover:shadow-[#FF5C35]/25"
          style={{ background: 'linear-gradient(135deg, #FF5C35, #BE123C)' }}
        >
          <Plus className="w-5 h-5" />
          Printer qo'shish
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl p-5 border border-white/[0.06]" style={{ background: '#222B3A' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Printerlar</h3>
            <button onClick={loadData} className="p-2 rounded-lg hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {printers.length === 0 ? (
            <div className="text-center py-8">
              <Printer className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-[#94A3B8]">Printerlar yo'q</p>
              <button onClick={handleAddPrinter} className="mt-3 text-sm text-amber-400 hover:text-amber-300">
                + Printer qo'shish
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {printers.map((printer) => (
                <div key={printer.id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${printer.printer_type === 'receipt' ? 'bg-amber-500/10' : 'bg-blue-500/10'}`}>
                      <Printer className={`w-5 h-5 ${printer.printer_type === 'receipt' ? 'text-amber-400' : 'text-blue-400'}`} />
                    </div>
                    <div>
                      <p className="font-medium text-white">{printer.name}</p>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className={`px-2 py-0.5 rounded-full ${printer.printer_type === 'receipt' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'}`}>
                          {printer.printer_type_display}
                        </span>
                        <span className="flex items-center gap-1">
                          {printer.connection_type === 'network' ? <Network className="w-3 h-3" /> : <Usb className="w-3 h-3" />}
                          {printer.address || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleTestPrint(printer)} className="p-2 rounded-lg hover:bg-green-500/10 text-[#94A3B8] hover:text-green-400 transition-all" title="Test chop etish">
                      <Printer className="w-4 h-4" />
                    </button>
                    <button onClick={() => handlePreview(printer)} className="p-2 rounded-lg hover:bg-white/[0.06] text-[#94A3B8] hover:text-amber-400 transition-all">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleEditPrinter(printer)} className="p-2 rounded-lg hover:bg-white/[0.06] text-[#94A3B8] hover:text-white transition-all">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDeletePrinter(printer)} className="p-2 rounded-lg hover:bg-white/[0.06] text-[#94A3B8] hover:text-red-400 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl p-5 border border-white/[0.06]" style={{ background: '#222B3A' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Mahsulot tayinlash</h3>
            <div className="flex items-center gap-2 text-xs">
              {receiptPrinter && (
                <span className="px-2 py-1 rounded bg-amber-500/20 text-amber-400">
                  Kvitansiya: {receiptPrinter.name}
                </span>
              )}
            </div>
          </div>

          {kitchenPrinters.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-[#94A3B8]">Oshxona printeri yo'q</p>
              <p className="text-xs text-slate-500 mt-1">Avval oshxona printeri qo'shing</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {Object.entries(groupedProducts).map(([category, prods]) => (
                <div key={category}>
                  <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">{category}</p>
                  <div className="space-y-1">
                    {prods.map((product) => (
                      <div key={product.id} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                        <span className="text-sm text-white">{product.name}</span>
                        <select
                          value={product.assigned_printer || ''}
                          onChange={(e) => handleAssignPrinter(product.id, e.target.value || null)}
                          className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500/50"
                        >
                          <option value="">Tanlanmagan</option>
                          {kitchenPrinters.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={activeModal === 'printer'}
        onClose={() => setActiveModal(null)}
        title={editingPrinter ? "Printer tahrirlash" : "Printer qo'shish"}
        icon={Printer}
        color="#FF5C35"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleSavePrinter(); }} className="space-y-4">
          <FormField label="Printer nomi">
            <Input
              type="text"
              value={printerForm.name}
              onChange={(e) => setPrinterForm({ ...printerForm, name: e.target.value })}
              placeholder="Masalan: Oshxona 1"
              required
            />
          </FormField>

          <FormField label="Turi">
            <DarkSelect
              value={printerForm.printer_type}
              onChange={(e) => setPrinterForm({ ...printerForm, printer_type: e.target.value })}
              options={PRINTER_TYPES}
            />
          </FormField>

          <FormField label="Ulanish turi">
            <DarkSelect
              value={printerForm.connection_type}
              onChange={(e) => setPrinterForm({ ...printerForm, connection_type: e.target.value })}
              options={CONNECTION_TYPES}
            />
          </FormField>

          <FormField label={printerForm.connection_type === 'network' ? 'IP manzil' : 'USB qurilma'}>
            <div className="relative">
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={printerForm.address}
                  onChange={(e) => setPrinterForm({ ...printerForm, address: e.target.value })}
                  placeholder={printerForm.connection_type === 'network' ? '192.168.1.100' : 'USB qurilmani tanlang yoki kiriting'}
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={handleScanPrinters}
                  disabled={scanning}
                  className="px-4 py-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 transition-all flex items-center gap-2 whitespace-nowrap"
                >
                  {scanning ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  {scanning ? 'Izlanmoqda...' : 'Skaner'}
                </button>
              </div>

              {showDetectedList && detectedPrinters.length > 0 && (
                <div className="absolute z-10 w-full mt-2 rounded-xl bg-slate-800 border border-white/10 shadow-xl overflow-hidden">
                  <div className="p-2 border-b border-white/5">
                    <p className="text-xs text-slate-400">Topilgan printerlar:</p>
                  </div>
                  <div className="max-h-48 overflow-y-auto">
                    {detectedPrinters.map((printer, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectDetectedPrinter(printer)}
                        className="w-full px-4 py-3 text-left hover:bg-white/5 transition-colors flex items-center gap-3"
                      >
                        {printer.type === 'usb' ? (
                          <Usb className="w-4 h-4 text-blue-400" />
                        ) : (
                          <Network className="w-4 h-4 text-green-400" />
                        )}
                        <div>
                          <p className="text-sm text-white font-medium">{printer.name}</p>
                          <p className="text-xs text-slate-400">{printer.address}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </FormField>

          {printerForm.connection_type === 'network' && (
            <FormField label="Port">
              <Input
                type="number"
                value={printerForm.port}
                onChange={(e) => setPrinterForm({ ...printerForm, port: parseInt(e.target.value) })}
                placeholder="9100"
              />
            </FormField>
          )}

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={printerForm.is_active}
              onChange={(e) => setPrinterForm({ ...printerForm, is_active: e.target.checked })}
              className="w-5 h-5 rounded border-white/20 bg-white/5 text-amber-500 focus:ring-amber-500/20"
            />
            <span className="text-sm text-slate-300">Faol</span>
          </label>

          <ActionButtons
            onCancel={() => setActiveModal(null)}
            onSubmit={handleSavePrinter}
            submitLabel={editingPrinter ? "Saqlash" : "Qo'shish"}
            loading={submitting}
          />
        </form>
      </Modal>

      <PreviewModal
        isOpen={activeModal === 'preview'}
        onClose={() => setActiveModal(null)}
        printer={previewData}
        products={products.filter(p => p.assigned_printer === previewData?.id)}
        orderNumber={orderNumber}
      />
    </div>
  );
}
