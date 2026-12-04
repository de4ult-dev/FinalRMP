import { useState, useEffect } from 'react';
import { Plus, Download } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

export default function Collections() {
  const [tab, setTab] = useState('collections');
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const { t } = useLanguage();

  useEffect(() => {
    setLoading(true);
    const endpoint = tab === 'collections' ? '/collections' : '/supplier-payments';
    api.get(endpoint, { page, limit: 20 }).then(res => {
      setData(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || 0);
      setTotalPages(res.totalPages || res.pages || 1);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [tab, page]);

  const handleExport = async () => {
    try {
      const endpoint = tab === 'collections' ? '/collections/export' : '/supplier-payments/export';
      const blob = await api.download(endpoint, { format: 'excel' });
      downloadBlob(blob, `${tab}.xlsx`);
    } catch {}
    setToast(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.collectionsPayments}</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"><Plus className="w-4 h-4" /> {tab === 'collections' ? t.newCollection : t.newPayment}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.totalCollected}</div><div className="text-2xl font-bold text-emerald-600"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>0.00</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400"><div className="text-sm text-gray-500 mb-1">{t.totalCollected}</div><div className="text-2xl font-bold text-emerald-600"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>0</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.totalPaidOut}</div><div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>0.00</div></div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover"><div className="text-sm text-gray-500 mb-1">{t.totalPaidOut}</div><div className="text-2xl font-bold text-red-600"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>0</div></div>
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <button onClick={() => { setTab('collections'); setPage(1); }} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${tab === 'collections' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>{t.customerCollections}</button>
        <button onClick={() => { setTab('payments'); setPage(1); }} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${tab === 'payments' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>{t.supplierPayments}</button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        {loading ? <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.receiptNo}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.date}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{tab === 'collections' ? t.customer : t.supplier}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.amountPaid}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.rate}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.appliedToDebt}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.cashbox}</th>
            </tr></thead>
            <tbody>
              {data.map(row => (
                <tr key={row._id || row.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <td className="py-3 px-4"><span className="text-teal-600 font-medium">{row.number || row.receiptNo || row.ref}</span></td>
                  <td className="py-3 px-4 text-gray-600">{row.date ? new Date(row.date).toLocaleDateString() : ''}</td>
                  <td className="py-3 px-4 text-gray-700">{row.customerName || row.supplierName || row.customer?.name || row.supplier?.name || ''}</td>
                  <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900"><span className="text-xs text-gray-400 mr-1">{row.currency || 'USD'}</span>{(row.amount || row.amountPaid || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-500">{row.rate || ''}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-600"><span className="text-xs text-gray-400 mr-1">{row.currency || 'USD'}</span>{(row.appliedToDebt || row.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-4 text-gray-500">{row.cashboxName || row.cashbox?.name || ''}</td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-gray-400">{t.noData || 'No data'}</td></tr>}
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

      <Modal open={modal} onClose={() => setModal(false)} title={tab === 'collections' ? t.newCollection : t.newPayment}>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{tab === 'collections' ? t.customer : t.supplier} *</label><select className="input-field"><option>Select...</option></select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.amount} *</label><input type="text" placeholder="0.00" className="input-field" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1.5">{t.cashbox}</label><select className="input-field"><option>{t.usdCashbox}</option><option>{t.kzCashbox}</option></select></div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
