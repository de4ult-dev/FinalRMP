import { useState, useEffect } from 'react';
import { Plus, Download } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

const statusBadge = { Completed: 'bg-emerald-50 text-emerald-700', Draft: 'bg-gray-100 text-gray-600', Cancelled: 'bg-red-50 text-red-700', Pending: 'bg-amber-50 text-amber-700' };

export default function ProductExchange() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const { t } = useLanguage();

  useEffect(() => {
    setLoading(true);
    api.get('/exchanges', { page, limit: 20 }).then(res => {
      setExchanges(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || 0);
      setTotalPages(res.totalPages || res.pages || 1);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page]);

  const handleExport = async () => {
    try { const blob = await api.download('/exchanges/export', { format: 'excel' }); downloadBlob(blob, 'exchanges.xlsx'); } catch {}
    setToast(true);
  };

  const columns = [
    { key: 'number', label: t.exchangeNo, render: v => <span className="text-teal-600 font-medium">{v.number || v.exchangeNo || v.ref}</span> },
    { key: 'date', label: t.date, render: v => v.date ? new Date(v.date).toLocaleDateString() : '' },
    { key: 'customer', label: t.customer, render: v => v.customerName || v.customer?.name || v.customer || '' },
    { key: 'givenItems', label: t.givenItems, align: 'right', render: v => v.givenItems?.length || v.givenCount || 0 },
    { key: 'receivedItems', label: t.receivedItems, align: 'right', render: v => v.receivedItems?.length || v.receivedCount || 0 },
    { key: 'difference', label: t.difference, align: 'right', render: v => {
      const diff = v.difference || v.balanceDiff || 0;
      return <span className={diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-red-600' : 'text-gray-500'}>{diff > 0 ? '+' : ''}{diff.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>;
    }},
    { key: 'status', label: t.status, render: v => <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge[v.status] || 'bg-gray-100 text-gray-600'}`}>{v.status}</span> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.productExchange}</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"><Plus className="w-4 h-4" /> {t.newExchange}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.totalExchanges}</div><div className="text-2xl font-bold text-gray-900">{total}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.draft}</div><div className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-lg font-bold">{exchanges.filter(e => e.status === 'Draft').length}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.completed}</div><div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg font-bold">{exchanges.filter(e => e.status === 'Completed').length}</div></div>
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <DataTable columns={columns} data={exchanges} loading={loading} page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newExchange}>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customer} *</label><select className="input-field"><option>Select customer...</option></select></div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
