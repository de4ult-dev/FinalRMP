import { useState, useEffect } from 'react';
import { Plus, Download, Zap, FileText } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

const typeBadge = { Cash: 'bg-emerald-50 text-emerald-700', Credit: 'bg-amber-50 text-amber-700', Wholesale: 'bg-blue-50 text-blue-700' };
const statusBadge = { Posted: 'bg-teal-50 text-teal-700', Draft: 'bg-gray-100 text-gray-600', Cancelled: 'bg-red-50 text-red-700' };

export default function SalesInvoices() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [summary, setSummary] = useState({});
  const { t } = useLanguage();

  useEffect(() => {
    setLoading(true);
    api.get('/invoices', { page, limit: 20 }).then(res => {
      setInvoices(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || 0);
      setTotalPages(res.totalPages || res.pages || 1);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page]);

  const handleExport = async () => {
    try { const blob = await api.download('/invoices/export', { format: 'excel' }); downloadBlob(blob, 'invoices.xlsx'); } catch {}
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.salesInvoices}</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-all"><Zap className="w-4 h-4" /> {t.quickCashSale}</button>
          <button className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><FileText className="w-4 h-4" /> {t.proforma}</button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"><Plus className="w-4 h-4" /> {t.newSalesInvoice}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.salesInvoices}</div><div className="text-2xl font-bold text-gray-900">{total}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>{t.totalSales}</div><div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{(summary.totalUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400"><div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>{t.totalSales}</div><div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{(summary.totalKz || 0).toLocaleString()}</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.draft}</div><div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-lg font-bold">{invoices.filter(i => i.status === 'Draft').length}</div></div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {loading ? <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.documentNo}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.customer}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.type}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.status}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalUsdCol}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.totalKzCol}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.user}</th>
            </tr></thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv._id || inv.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <td className="py-3 px-4"><span className="text-teal-600 font-medium">{inv.number || inv.docNo || inv.ref}</span></td>
                  <td className="py-3 px-4 text-gray-600">{inv.date ? new Date(inv.date).toLocaleDateString() : ''}</td>
                  <td className="py-3 px-4 text-gray-700">{inv.customerName || inv.customer?.name || inv.customer}</td>
                  <td className="py-3 px-4"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[inv.type] || 'bg-gray-100 text-gray-600'}`}>{inv.type}</span></td>
                  <td className="py-3 px-4"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusBadge[inv.status] || 'bg-gray-100 text-gray-600'}`}>{inv.status}</span></td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">{(inv.totalUsd || inv.total || 0) > 0 ? <><span className="text-xs text-gray-400 mr-1">USD</span>{(inv.totalUsd || inv.total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</> : <span className="text-gray-300">&mdash;</span>}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600">{(inv.totalKz || 0) > 0 ? <><span className="text-xs text-gray-400 mr-1">Kz</span>{(inv.totalKz || 0).toLocaleString()}</> : <span className="text-gray-300">&mdash;</span>}</td>
                  <td className="py-3 px-4 text-gray-500">{inv.userName || inv.user?.fullName || ''}</td>
                </tr>
              ))}
              {invoices.length === 0 && <tr><td colSpan={8} className="py-8 text-center text-gray-400">{t.noData || 'No data'}</td></tr>}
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

      <Modal open={modal} onClose={() => setModal(false)} title={t.newSalesInvoice}>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customer} *</label><select className="input-field"><option>Select customer...</option></select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.date}</label><input type="date" className="input-field" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.type}</label><select className="input-field"><option>{t.cash}</option><option>{t.credit}</option><option>{t.wholesale}</option></select></div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
