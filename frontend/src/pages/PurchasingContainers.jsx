import { useState, useEffect } from 'react';
import { Plus, Download, Ship } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

const statusBadge = { 'In Transit': 'bg-blue-50 text-blue-700', Received: 'bg-emerald-50 text-emerald-700', Ordered: 'bg-amber-50 text-amber-700', Cancelled: 'bg-red-50 text-red-700', Pending: 'bg-gray-100 text-gray-600' };

export default function PurchasingContainers() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [containers, setContainers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const { t } = useLanguage();

  useEffect(() => {
    setLoading(true);
    api.get('/containers', { page, limit: 20 }).then(res => {
      setContainers(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || 0);
      setTotalPages(res.totalPages || res.pages || 1);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { api.get('/containers/stats').then(setStats).catch(() => {}); }, []);

  const handleExport = async () => {
    try { const blob = await api.download('/containers/export', { format: 'excel' }); downloadBlob(blob, 'containers.xlsx'); } catch {}
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.purchasingContainers}</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"><Plus className="w-4 h-4" /> {t.newContainer}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.totalContainers}</div><div className="text-2xl font-bold text-gray-900">{stats.totalContainers || total}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><Ship className="w-4 h-4 text-blue-500" />{t.inTransit}</div><div className="text-2xl font-bold text-blue-600">{stats.inTransit || 0}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>{t.totalCost}</div><div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{(stats.totalCostUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400"><div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>{t.totalCost}</div><div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{(stats.totalCostKz || 0).toLocaleString()}</div></div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {loading ? <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.containerNo}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.supplier}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.orderDate}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.eta}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.items}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalCost}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.status}</th>
            </tr></thead>
            <tbody>
              {containers.map(c => (
                <tr key={c._id || c.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <td className="py-3 px-4"><span className="text-teal-600 font-medium">{c.number || c.containerNo || c.ref}</span></td>
                  <td className="py-3 px-4 text-gray-700">{c.supplierName || c.supplier?.name || c.supplier}</td>
                  <td className="py-3 px-4 text-gray-600">{c.orderDate ? new Date(c.orderDate).toLocaleDateString() : c.date ? new Date(c.date).toLocaleDateString() : ''}</td>
                  <td className="py-3 px-4 text-gray-600">{c.eta ? new Date(c.eta).toLocaleDateString() : c.expectedArrival ? new Date(c.expectedArrival).toLocaleDateString() : ''}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">{c.items?.length || c.itemCount || 0}</td>
                  <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900"><span className="text-xs text-gray-400 mr-1">{c.currency || 'USD'}</span>{(c.totalCost || c.total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-4"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge[c.status] || 'bg-gray-100 text-gray-600'}`}>{c.status}</span></td>
                </tr>
              ))}
              {containers.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-gray-400">{t.noData || 'No data'}</td></tr>}
            </tbody>
          </table>
        )}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} {((page - 1) * 20) + 1}–{Math.min(page * 20, total)} {t.of} {total}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 disabled:opacity-40">{t.prev}</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">{page}</button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 disabled:opacity-40">{t.next}</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newContainer}>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.supplier} *</label><select className="input-field"><option>Select supplier...</option></select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.orderDate}</label><input type="date" className="input-field" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.eta}</label><input type="date" className="input-field" /></div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
