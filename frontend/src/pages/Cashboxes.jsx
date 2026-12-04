import { useState, useEffect } from 'react';
import { Plus, ArrowRightLeft, Download } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

export default function Cashboxes() {
  const [transferModal, setTransferModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [cashboxes, setCashboxes] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [movLoading, setMovLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const { t } = useLanguage();

  useEffect(() => {
    setLoading(true);
    api.get('/cashboxes').then(res => {
      setCashboxes(Array.isArray(res) ? res : res.data || res.docs || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setMovLoading(true);
    api.get('/cashboxes/movements', { page, limit: 20 }).then(res => {
      setMovements(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || 0);
      setTotalPages(res.totalPages || res.pages || 1);
    }).catch(() => {}).finally(() => setMovLoading(false));
  }, [page]);

  const handleExport = async () => {
    try { const blob = await api.download('/cashboxes/export', { format: 'excel' }); downloadBlob(blob, 'cashboxes.xlsx'); } catch {}
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.cashboxes}</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
          <button onClick={() => setTransferModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"><ArrowRightLeft className="w-4 h-4" /> {t.transferBetweenCashboxes}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        {loading ? (
          <div className="col-span-2 flex items-center justify-center h-24"><div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : cashboxes.map(cb => (
          <div key={cb._id || cb.id} className="bg-white rounded-xl border border-gray-200 p-5 card-hover">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold ${cb.currency === 'Kz' ? 'bg-teal-100 text-teal-700' : 'bg-gray-100 text-gray-700'}`}>{cb.currency === 'Kz' ? 'Kz' : '$'}</div>
                <div><div className="font-semibold text-gray-900">{cb.name}</div><div className="text-xs text-gray-400">{cb.currency || 'USD'}</div></div>
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2"><span className="text-sm text-gray-400 font-normal mr-1">{cb.currency || 'USD'}</span>{(cb.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-emerald-600">+{(cb.totalIn || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} in</span>
              <span className="text-red-500">-{(cb.totalOut || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} out</span>
            </div>
          </div>
        ))}
        {!loading && cashboxes.length === 0 && (
          <div className="col-span-2 text-center py-8 text-gray-400">{t.noData || 'No cashboxes found'}</div>
        )}
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">{t.recentMovements}</h2>
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {movLoading ? <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div> : (
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.cashbox}</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.type}</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.reference}</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">In</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">Out</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">{t.balance}</th>
              </tr></thead>
              <tbody>
                {movements.map(m => (
                  <tr key={m._id || m.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4 text-gray-600">{m.date ? new Date(m.date).toLocaleDateString() : ''}</td>
                    <td className="py-3 px-4 text-gray-700">{m.cashboxName || m.cashbox?.name || ''}</td>
                    <td className="py-3 px-4"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${m.type === 'in' || m.direction === 'in' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{m.type || m.direction}</span></td>
                    <td className="py-3 px-4 text-teal-600 font-medium">{m.reference || m.ref || ''}</td>
                    <td className="text-right py-3 px-4 tabular-nums text-emerald-600">{(m.amountIn || (m.direction === 'in' ? m.amount : 0) || 0) > 0 ? `+${(m.amountIn || m.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : ''}</td>
                    <td className="text-right py-3 px-4 tabular-nums text-red-500">{(m.amountOut || (m.direction === 'out' ? m.amount : 0) || 0) > 0 ? `-${(m.amountOut || m.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : ''}</td>
                    <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">{(m.runningBalance || m.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  </tr>
                ))}
                {movements.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-gray-400">{t.noData || 'No data'}</td></tr>}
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
      </div>

      <Modal open={transferModal} onClose={() => setTransferModal(false)} title={t.transferBetweenCashboxes}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.from} *</label><select className="input-field">{cashboxes.map(cb => <option key={cb._id || cb.id} value={cb._id || cb.id}>{cb.name}</option>)}</select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.to} *</label><select className="input-field">{cashboxes.map(cb => <option key={cb._id || cb.id} value={cb._id || cb.id}>{cb.name}</option>)}</select></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.amount} *</label><input type="text" placeholder="0.00" className="input-field" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.rate}</label><input type="text" placeholder="1.00" className="input-field" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.commission} (%)</label><input type="text" placeholder="0.00" className="input-field" /></div>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-100 text-xs text-amber-700">{t.commissionNote}</div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
