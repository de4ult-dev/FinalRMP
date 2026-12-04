import { useState, useEffect } from 'react';
import { Plus, Download, Info } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

export default function Expenses() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [summary, setSummary] = useState({});
  const { t } = useLanguage();

  useEffect(() => {
    setLoading(true);
    api.get('/expenses', { page, limit: 20 }).then(res => {
      setExpenses(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || 0);
      setTotalPages(res.totalPages || res.pages || 1);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    api.get('/expenses/summary').then(setSummary).catch(() => {});
    api.get('/expenses/categories').then(res => setCategories(Array.isArray(res) ? res : res.data || [])).catch(() => {});
  }, []);

  const handleExport = async () => {
    try { const blob = await api.download('/expenses/export', { format: 'excel' }); downloadBlob(blob, 'expenses.xlsx'); } catch {}
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.expenses}</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">{t.lumpSumEntry}</button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"><Plus className="w-4 h-4" /> {t.recordExpense}</button>
        </div>
      </div>

      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <Info className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-700 leading-relaxed">Expenses are deducted from the selected cashbox. Use "Lump-sum entry" to record multiple expenses as one entry. Categories help organize expenses for reporting.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.totalExpenses}</div><div className="text-2xl font-bold text-gray-900">{total}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>{t.totalUsd}</div><div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{(summary.totalUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400"><div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>{t.totalKz}</div><div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{(summary.totalKz || 0).toLocaleString()}</div></div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        {loading ? <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.reference}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.category}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.description}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalUsdCol}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalKzCol}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.cashbox}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.user}</th>
            </tr></thead>
            <tbody>
              {expenses.map(e => (
                <tr key={e._id || e.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <td className="py-3 px-4"><span className="text-teal-600 font-medium">{e.number || e.ref}</span></td>
                  <td className="py-3 px-4 text-gray-600">{e.date ? new Date(e.date).toLocaleDateString() : ''}</td>
                  <td className="py-3 px-4 text-gray-700">{e.categoryName || e.category?.name || e.category}</td>
                  <td className="py-3 px-4 text-gray-600">{e.description}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">{(e.amountUsd || e.amount || 0) > 0 && e.currency !== 'Kz' ? <><span className="text-xs text-gray-400 mr-1">USD</span>{(e.amountUsd || e.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</> : <span className="text-gray-300">&mdash;</span>}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">{(e.amountKz || (e.currency === 'Kz' ? e.amount : 0)) > 0 ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{(e.amountKz || e.amount || 0).toLocaleString()}</> : <span className="text-gray-300">&mdash;</span>}</td>
                  <td className="py-3 px-4 text-gray-500">{e.cashboxName || e.cashbox?.name || ''}</td>
                  <td className="py-3 px-4 text-gray-500">{e.userName || e.user?.fullName || ''}</td>
                </tr>
              ))}
              {expenses.length === 0 && <tr><td colSpan={8} className="py-8 text-center text-gray-400">{t.noData || 'No data'}</td></tr>}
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

      <Modal open={modal} onClose={() => setModal(false)} title={t.recordExpense}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.category} *</label><select className="input-field">{categories.map(c => <option key={c._id || c.name} value={c._id || c.name}>{c.name}</option>)}{categories.length === 0 && <option>Select...</option>}</select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.amount} *</label><input type="text" placeholder="0.00" className="input-field" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.description} *</label><input type="text" placeholder={t.description} className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.cashbox}</label><select className="input-field"><option>{t.usdCashbox}</option><option>{t.kzCashbox}</option></select></div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
