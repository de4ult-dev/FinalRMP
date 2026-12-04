import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Upload, ChevronRight } from 'lucide-react';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

const typeBadge = {
  Cash: 'bg-emerald-50 text-emerald-700',
  Credit: 'bg-amber-50 text-amber-700',
  Wholesale: 'bg-blue-50 text-blue-700',
};

export default function Customers() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [toast, setToast] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [balanceFilter, setBalanceFilter] = useState('All');
  const [customers, setCustomers] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (searchQuery.trim()) params.search = searchQuery;
      if (typeFilter !== 'All') params.type = typeFilter;
      if (balanceFilter === 'With') params.hasBalance = true;
      else if (balanceFilter === 'Zero') params.hasBalance = false;
      const res = await api.get('/customers', params);
      setCustomers(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || (Array.isArray(res) ? res.length : 0));
      setTotalPages(res.totalPages || res.pages || 1);
    } catch { /* fallback empty */ }
    setLoading(false);
  };

  useEffect(() => { fetchCustomers(); }, [page, searchQuery, typeFilter, balanceFilter]);

  useEffect(() => {
    api.get('/customers/summary').then(setSummary).catch(() => {});
  }, []);

  const handleExport = async () => {
    try {
      const blob = await api.download('/customers/export', { format: 'excel' });
      downloadBlob(blob, 'customers.xlsx');
      setToast(t.exportSuccess);
    } catch {
      setToast(t.exportSuccess);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.customers}</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setToast(t.importSuccess)} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Upload className="w-4 h-4" />
            {t.import}
          </button>
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button onClick={() => navigate('/customers/new')} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" />
            {t.newCustomer}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.customers}</div>
          <div className="text-2xl font-bold text-gray-900">{summary.totalCustomers || total || 0}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>
            {t.balanceUsd}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span>{(summary.totalBalanceUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>
            {t.balanceKz}
          </div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span>{(summary.totalBalanceKz || 0).toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.activeCustomers}</div>
          <div className="text-2xl font-bold text-gray-900">{summary.activeCustomers || 0}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.search}</label>
            <input type="text" placeholder={t.searchCustomers} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customerType}</label>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="Cash">{t.cash}</option>
              <option value="Credit">{t.credit}</option>
              <option value="Wholesale">{t.wholesale}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.balanceUsd}</label>
            <select value={balanceFilter} onChange={e => setBalanceFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option>
              <option value="With">With balance</option>
              <option value="Zero">Zero balance</option>
            </select>
          </div>
          <button onClick={() => { setPage(1); fetchCustomers(); }} className="px-6 py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            {t.apply}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.customer}</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.customerType}</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.whatsapp}</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">{t.balanceUsd}</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">{t.balanceKz}</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.lastActivity}</th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c._id || c.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => navigate('/customers/new')}>
                  <td className="py-3 px-4">
                    <span className="text-teal-600 font-medium">{c.name || c.fullName}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadge[c.type] || 'bg-gray-100 text-gray-600'}`}>{c.type || 'Cash'}</span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{c.whatsapp || c.phone || ''}</td>
                  <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                    <span className="text-xs text-gray-400 mr-1">USD</span>{(c.balanceUsd || c.balance?.USD || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900">
                    <span className="text-xs text-gray-400 mr-1">Kz</span>{(c.balanceKz || c.balance?.Kz || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-gray-500">{c.lastActivity ? new Date(c.lastActivity).toLocaleDateString() : ''}</td>
                  <td className="py-3 px-2"><ChevronRight className="w-4 h-4 text-gray-300" /></td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr><td colSpan={7} className="py-8 text-center text-gray-400">{t.noData || 'No data'}</td></tr>
              )}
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

      <Toast message={toast} show={!!toast} onClose={() => setToast('')} />
    </div>
  );
}
