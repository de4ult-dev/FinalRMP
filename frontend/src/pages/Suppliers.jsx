import { useState, useEffect } from 'react';
import { Plus, Download, ChevronRight } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

const typeBadge = { Local: 'bg-teal-50 text-teal-700', External: 'bg-purple-50 text-purple-700' };

export default function Suppliers() {
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [suppliers, setSuppliers] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [newForm, setNewForm] = useState({ name: '', type: 'Local', currency: 'USD', phone: '' });
  const { t } = useLanguage();

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (searchQuery.trim()) params.search = searchQuery;
      if (typeFilter !== 'All') params.type = typeFilter;
      const res = await api.get('/suppliers', params);
      setSuppliers(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || 0);
      setTotalPages(res.totalPages || res.pages || 1);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchSuppliers(); }, [page, searchQuery, typeFilter]);
  useEffect(() => { api.get('/suppliers/summary').then(setSummary).catch(() => {}); }, []);

  const handleExport = async () => {
    try {
      const blob = await api.download('/suppliers/export', { format: 'excel' });
      downloadBlob(blob, 'suppliers.xlsx');
    } catch {}
    setToast(true);
  };

  const handleCreate = async () => {
    try {
      await api.post('/suppliers', newForm);
      setModal(false);
      setNewForm({ name: '', type: 'Local', currency: 'USD', phone: '' });
      fetchSuppliers();
    } catch {}
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.suppliers}</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" /> Excel
          </button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" /> {t.newSupplier}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.suppliers}</div>
          <div className="text-2xl font-bold text-gray-900">{summary.totalSuppliers || total || 0}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>{t.weOwe}</div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{(summary.totalWeOweUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>{t.weOwe}</div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{(summary.totalWeOweKz || 0).toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.local} / {t.external}</div>
          <div className="text-2xl font-bold text-gray-900">{summary.localCount || 0} / {summary.externalCount || 0}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.search}</label>
            <input type="text" placeholder={t.searchSuppliers} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.supplierType}</label>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="Local">{t.local}</option>
              <option value="External">{t.external}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.currency}</label>
            <select className="input-field"><option>{t.all}</option><option>USD</option><option>Kz</option></select>
          </div>
          <button className="px-6 py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">{t.apply}</button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.supplier}</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.supplierType}</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.currency}</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.phone}</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">{t.weOwe}</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.lastActivity}</th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map(s => (
                <tr key={s._id || s.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <td className="py-3 px-4"><span className="text-teal-600 font-medium">{s.name}</span></td>
                  <td className="py-3 px-4"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[s.type] || 'bg-gray-100 text-gray-600'}`}>{s.type}</span></td>
                  <td className="py-3 px-4"><span className={`text-xs font-medium px-1.5 py-0.5 rounded ${s.currency === 'USD' ? 'bg-gray-100 text-gray-600' : 'bg-teal-50 text-teal-700'}`}>{s.currency}</span></td>
                  <td className="py-3 px-4 text-gray-600">{s.phone}</td>
                  <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                    <span className="text-xs text-gray-400 mr-1">{s.currency}</span>{(s.weOwe || s.balance || 0).toLocaleString('en-US', s.currency === 'USD' ? { minimumFractionDigits: 2 } : {})}
                  </td>
                  <td className="py-3 px-4 text-gray-500">{s.lastActivity ? new Date(s.lastActivity).toLocaleDateString() : ''}</td>
                  <td className="py-3 px-2"><ChevronRight className="w-4 h-4 text-gray-300" /></td>
                </tr>
              ))}
              {suppliers.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-gray-400">{t.noData || 'No data'}</td></tr>}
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

      <Modal open={modal} onClose={() => setModal(false)} title={t.newSupplier}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.supplier} *</label>
            <input type="text" placeholder={t.fullName} value={newForm.name} onChange={e => setNewForm({ ...newForm, name: e.target.value })} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.supplierType}</label>
              <select value={newForm.type} onChange={e => setNewForm({ ...newForm, type: e.target.value })} className="input-field">
                <option value="Local">{t.local}</option>
                <option value="External">{t.external}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.currency}</label>
              <select value={newForm.currency} onChange={e => setNewForm({ ...newForm, currency: e.target.value })} className="input-field">
                <option>USD</option>
                <option>Kz</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.phone}</label>
            <input type="tel" placeholder="+XXX XXX XXXX" value={newForm.phone} onChange={e => setNewForm({ ...newForm, phone: e.target.value })} className="input-field" />
          </div>
          <button onClick={handleCreate} className="w-full py-2.5 btn-primary">{t.save || 'Save'}</button>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
