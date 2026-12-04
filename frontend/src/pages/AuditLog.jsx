import { useState, useEffect } from 'react';
import { Download, Filter, Search, Clock, Shield } from 'lucide-react';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

export default function AuditLog() {
  const [entries, setEntries] = useState([]);
  const [meta, setMeta] = useState({ types: [], actions: [], users: [], periods: [] });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ type: '', action: '', user: '', period: '', q: '' });
  const { t, lang } = useLanguage();
  const isAr = lang === 'ar';

  useEffect(() => {
    api.get('/audit-logs/meta').then(res => {
      setMeta(res.data || res || {});
    }).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 20 };
    if (filters.type) params.type = filters.type;
    if (filters.action) params.action = filters.action;
    if (filters.user) params.user = filters.user;
    if (filters.period) params.period = filters.period;
    if (filters.q) params.q = filters.q;
    api.get('/audit-logs', params).then(res => {
      setEntries(Array.isArray(res) ? res : res.data || []);
      setTotal(res.total || 0);
      setTotalPages(res.pages || 1);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page, filters]);

  const handleExportCsv = async () => {
    try {
      const params = { format: 'csv', lang };
      if (filters.type) params.type = filters.type;
      if (filters.action) params.action = filters.action;
      if (filters.user) params.user = filters.user;
      if (filters.period) params.period = filters.period;
      if (filters.q) params.q = filters.q;
      const blob = await api.download('/audit-logs/export', params);
      downloadBlob(blob, `audit-log-${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch {}
    setToast(true);
  };

  const handleExportExcel = async () => {
    try {
      const params = { format: 'excel', lang };
      if (filters.type) params.type = filters.type;
      if (filters.action) params.action = filters.action;
      if (filters.user) params.user = filters.user;
      if (filters.period) params.period = filters.period;
      if (filters.q) params.q = filters.q;
      const blob = await api.download('/audit-logs/export', params);
      downloadBlob(blob, `audit-log-${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch {}
    setToast(true);
  };

  const periodLabels = { today: t.today, '7d': t.last7Days, '30d': t.last30Days, '90d': t.last90Days };

  const actionColor = (a) => {
    const map = { CREATE: 'bg-emerald-50 text-emerald-700', POST: 'bg-blue-50 text-blue-700', UPDATE: 'bg-amber-50 text-amber-700', DELETE: 'bg-red-50 text-red-700' };
    return map[a] || 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg"><Shield className="w-5 h-5 text-white" /></div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t.auditLog}</h1>
            <p className="text-sm text-gray-500">{t.auditTrail}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExportCsv} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> {t.exportCsv}</button>
          <button onClick={handleExportExcel} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.totalEntries}</div>
          <div className="text-xl font-bold text-blue-600">{total}</div>
        </div>
        <div className="col-span-3 bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder={t.searchAuditLog} value={filters.q} onChange={(e) => { setFilters(f => ({ ...f, q: e.target.value })); setPage(1); }} className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all w-full" />
            </div>
            <select value={filters.type} onChange={(e) => { setFilters(f => ({ ...f, type: e.target.value })); setPage(1); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">{t.entityType}: {t.all}</option>
              {(meta.types || []).map(tp => <option key={tp.code} value={tp.code}>{isAr ? tp.labelAr : tp.label}</option>)}
            </select>
            <select value={filters.action} onChange={(e) => { setFilters(f => ({ ...f, action: e.target.value })); setPage(1); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">{t.action}: {t.all}</option>
              {(meta.actions || []).map(a => <option key={a} value={a}>{a}</option>)}
            </select>
            <select value={filters.user} onChange={(e) => { setFilters(f => ({ ...f, user: e.target.value })); setPage(1); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">{t.performedBy}: {t.all}</option>
              {(meta.users || []).map(u => <option key={u.id} value={u.id}>{u.name || u.id} ({u.role})</option>)}
            </select>
            <select value={filters.period} onChange={(e) => { setFilters(f => ({ ...f, period: e.target.value })); setPage(1); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="">{t.period}: {t.allTime}</option>
              {Object.entries(periodLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {loading ? <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 bg-gray-50/50">
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.timestamp}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.entityType}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.action}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.reference}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.party}</th>
              <th className="text-right py-3 px-4 font-medium text-gray-500">{t.amount}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.performedBy}</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">{t.reason}</th>
            </tr></thead>
            <tbody>
              {entries.map(e => (
                <tr key={e.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                  <td className="py-3 px-4 text-gray-600 whitespace-nowrap">
                    <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-gray-300" />{e.timestamp ? new Date(e.timestamp).toLocaleString(isAr ? 'ar' : 'en') : ''}</div>
                  </td>
                  <td className="py-3 px-4 text-gray-700 font-medium">{isAr ? e.typeAr : e.type}</td>
                  <td className="py-3 px-4"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${actionColor(e.action)}`}>{e.action}</span></td>
                  <td className="py-3 px-4 text-teal-600 font-medium">{e.reference || '—'}</td>
                  <td className="py-3 px-4 text-gray-600">{e.party || '—'}</td>
                  <td className="text-right py-3 px-4 tabular-nums text-gray-900 font-medium">{e.amount != null ? `${e.currency || ''} ${Number(e.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}</td>
                  <td className="py-3 px-4 text-gray-600">{e.userName || e.performedByName || '—'}</td>
                  <td className="py-3 px-4 text-gray-500 max-w-40 truncate">{e.reason || ''}</td>
                </tr>
              ))}
              {entries.length === 0 && <tr><td colSpan={8} className="py-8 text-center text-gray-400">{t.noData}</td></tr>}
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

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
