import { useState, useEffect } from 'react';
import { Plus, Download } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

const statusBadge = { Completed: 'bg-emerald-50 text-emerald-700', Pending: 'bg-amber-50 text-amber-700', Cancelled: 'bg-red-50 text-red-700', 'In Transit': 'bg-blue-50 text-blue-700' };

export default function WorkerTransfers() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const { t } = useLanguage();

  useEffect(() => {
    setLoading(true);
    api.get('/transfers', { page, limit: 20 }).then(res => {
      setTransfers(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || 0);
      setTotalPages(res.totalPages || res.pages || 1);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page]);

  const handleExport = async () => {
    try { const blob = await api.download('/transfers/export', { format: 'excel' }); downloadBlob(blob, 'transfers.xlsx'); } catch {}
    setToast(true);
  };

  const columns = [
    { key: 'number', label: t.transferNo, render: v => <span className="text-teal-600 font-medium">{v.number || v.transferNo || v.ref}</span> },
    { key: 'date', label: t.date, render: v => v.date ? new Date(v.date).toLocaleDateString() : '' },
    { key: 'from', label: t.from, render: v => v.fromWorker || v.from?.name || v.fromName || '' },
    { key: 'to', label: t.to, render: v => v.toWorker || v.to?.name || v.toName || '' },
    { key: 'items', label: t.items, align: 'right', render: v => v.items?.length || v.itemCount || 0 },
    { key: 'totalValue', label: t.totalValue, align: 'right', render: v => <><span className="text-xs text-gray-400 mr-1">{v.currency || 'USD'}</span>{(v.totalValue || v.total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</> },
    { key: 'status', label: t.status, render: v => <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge[v.status] || 'bg-gray-100 text-gray-600'}`}>{v.status}</span> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.workerTransfers}</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"><Plus className="w-4 h-4" /> {t.newTransfer}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.totalTransfers}</div><div className="text-2xl font-bold text-gray-900">{total}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.pending}</div><div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-bold">{transfers.filter(tr => tr.status === 'Pending').length}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.completed}</div><div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg font-bold">{transfers.filter(tr => tr.status === 'Completed').length}</div></div>
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <DataTable columns={columns} data={transfers} loading={loading} page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newTransfer}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.from} *</label><select className="input-field"><option>Select worker...</option></select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.to} *</label><select className="input-field"><option>Select worker...</option></select></div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
