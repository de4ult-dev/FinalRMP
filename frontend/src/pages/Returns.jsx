import { useState, useEffect } from 'react';
import { Plus, Download, Info } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

const settlementBadge = { Refunded: 'bg-emerald-50 text-emerald-700', 'Credit note': 'bg-blue-50 text-blue-700', Pending: 'bg-amber-50 text-amber-700', Exchange: 'bg-purple-50 text-purple-700' };

export default function Returns() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const { t } = useLanguage();

  useEffect(() => {
    setLoading(true);
    api.get('/returns', { page, limit: 20 }).then(res => {
      setReturns(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || 0);
      setTotalPages(res.totalPages || res.pages || 1);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page]);

  const handleExport = async () => {
    try { const blob = await api.download('/returns/export', { format: 'excel' }); downloadBlob(blob, 'returns.xlsx'); } catch {}
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.salesReturns}</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"><Plus className="w-4 h-4" /> {t.newReturn}</button>
        </div>
      </div>

      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <Info className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700 leading-relaxed">Returns reduce the customer's debt and add items back to stock. Settlement determines how the return value is handled: refund, credit note, or product exchange.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.totalReturns}</div><div className="text-2xl font-bold text-gray-900">{total}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>{t.totalRefunded}</div><div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>0.00</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400"><div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>{t.totalRefunded}</div><div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>0</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.pending}</div><div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-bold">{returns.filter(r => r.status === 'Pending').length}</div></div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        {loading ? <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.returnNo}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.customer}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.items}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.valueUsd}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.valueKz}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.settlement}</th>
            </tr></thead>
            <tbody>
              {returns.map(r => (
                <tr key={r._id || r.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <td className="py-3 px-4"><span className="text-teal-600 font-medium">{r.number || r.returnNo || r.ref}</span></td>
                  <td className="py-3 px-4 text-gray-600">{r.date ? new Date(r.date).toLocaleDateString() : ''}</td>
                  <td className="py-3 px-4 text-gray-700">{r.customerName || r.customer?.name || r.customer}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">{r.items?.length || r.itemCount || 0}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">{(r.totalUsd || r.total || 0) > 0 ? <><span className="text-xs text-gray-400 mr-1">USD</span>{(r.totalUsd || r.total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</> : <span className="text-gray-300">&mdash;</span>}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">{(r.totalKz || 0) > 0 ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{(r.totalKz || 0).toLocaleString()}</> : <span className="text-gray-300">&mdash;</span>}</td>
                  <td className="py-3 px-4"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${settlementBadge[r.settlement] || 'bg-gray-100 text-gray-600'}`}>{r.settlement || r.status}</span></td>
                </tr>
              ))}
              {returns.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-gray-400">{t.noData || 'No data'}</td></tr>}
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

      <Modal open={modal} onClose={() => setModal(false)} title={t.newReturn}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.invoice} *</label><select className="input-field"><option>Select invoice...</option></select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.settlement}</label><select className="input-field"><option>Refund</option><option>Credit note</option><option>Exchange</option></select></div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
