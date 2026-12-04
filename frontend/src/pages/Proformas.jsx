import { useState, useEffect } from 'react';
import { Plus, Download, FileText, Edit2, X as XIcon, Send, Eye, Trash2 } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

export default function Proformas() {
  const [proformas, setProformas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [viewModal, setViewModal] = useState(null);
  const [toast, setToast] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const { t, lang } = useLanguage();

  const fetchData = () => {
    setLoading(true);
    const params = {};
    if (statusFilter !== 'all') params.status = statusFilter;
    api.get('/proformas', params).then(res => {
      setProformas(Array.isArray(res) ? res : res.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [statusFilter]);

  const handleExport = async () => {
    try {
      const blob = await api.download('/proformas/export', { format: 'excel', lang });
      downloadBlob(blob, 'proformas.xlsx');
    } catch {}
    setToast(true);
  };

  const handleCancel = async (id) => {
    try {
      await api.post(`/proformas/${id}/cancel`, {});
      fetchData();
    } catch {}
  };

  const handleConvert = async (id) => {
    try {
      await api.post(`/proformas/${id}/convert`, {});
      fetchData();
    } catch {}
  };

  const handleEditSave = async (id, data) => {
    try {
      await api.put(`/proformas/${id}`, data);
      setEditModal(null);
      fetchData();
    } catch {}
  };

  const statusColor = (s) => {
    const map = { Draft: 'bg-amber-50 text-amber-700', Converted: 'bg-emerald-50 text-emerald-700', Cancelled: 'bg-red-50 text-red-700', Expired: 'bg-gray-100 text-gray-500' };
    return map[s] || 'bg-gray-100 text-gray-600';
  };

  const columns = [
    { header: t.documentNo, accessor: 'number' },
    { header: t.customer, accessor: 'customer', render: (row) => row.customer || (row.walkIn ? t.walkIn : '—') },
    { header: t.date, accessor: 'date' },
    { header: t.validUntil, accessor: 'validUntil', render: (row) => row.validUntil || '—' },
    { header: t.items, accessor: 'itemsCount' },
    { header: t.totalUsdCol, accessor: 'total', render: (row) => row.total ? `$${(row.total.usd || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '$0.00', align: 'right' },
    { header: t.totalKzCol, accessor: 'totalKz', render: (row) => row.total ? `Kz ${(row.total.kz || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : 'Kz 0.00', align: 'right' },
    { header: t.status, accessor: 'status', render: (row) => <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColor(row.status)}`}>{row.status}</span> },
    {
      header: t.actions,
      sortable: false,
      render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); setViewModal(row); }} className="p-1.5 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all" title={t.view}><Eye className="w-4 h-4" /></button>
          {(row.rawStatus === 'DRAFT' || row.status === 'Draft') && (
            <>
              <button onClick={(e) => { e.stopPropagation(); setEditModal(row); }} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title={t.editDraft}><Edit2 className="w-4 h-4" /></button>
              <button onClick={(e) => { e.stopPropagation(); handleConvert(row.id); }} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title={t.convertToInvoice}><Send className="w-4 h-4" /></button>
              <button onClick={(e) => { e.stopPropagation(); handleCancel(row.id); }} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title={t.cancel}><XIcon className="w-4 h-4" /></button>
            </>
          )}
        </div>
      ),
    },
  ];

  const stats = [
    { label: t.totalProformas, value: proformas.length, color: 'text-blue-600' },
    { label: t.draft, value: proformas.filter(p => p.status === 'Draft').length, color: 'text-amber-600' },
    { label: t.converted, value: proformas.filter(p => p.status === 'Converted').length, color: 'text-emerald-600' },
    { label: t.expired, value: proformas.filter(p => p.status === 'Expired').length, color: 'text-gray-500' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.proformas}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t.proforma}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
          <button onClick={() => setCreateModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"><Plus className="w-4 h-4" /> {t.newProforma}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
            <div className="text-sm text-gray-500 mb-1">{s.label}</div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {['all', 'draft', 'converted', 'cancelled', 'expired'].map((f) => (
          <button key={f} onClick={() => setStatusFilter(f)} className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-all duration-200 ${statusFilter === f ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {f === 'all' ? t.all : f === 'draft' ? t.draft : f === 'converted' ? t.converted : f === 'cancelled' ? t.cancel : t.expired}
          </button>
        ))}
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <DataTable columns={columns} data={proformas} loading={loading} searchPlaceholder={t.searchProformas} />
      </div>

      <Modal open={!!editModal} onClose={() => setEditModal(null)} title={t.editDraft}>
        {editModal && <EditDraftForm proforma={editModal} onSave={handleEditSave} t={t} />}
      </Modal>

      <Modal open={!!viewModal} onClose={() => setViewModal(null)} title={viewModal?.number || ''}>
        {viewModal && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div><span className="text-gray-500">{t.customer}:</span> <span className="font-medium">{viewModal.customer || t.walkIn}</span></div>
              <div><span className="text-gray-500">{t.date}:</span> <span className="font-medium">{viewModal.date}</span></div>
              <div><span className="text-gray-500">{t.validUntil}:</span> <span className="font-medium">{viewModal.validUntil || '—'}</span></div>
              <div><span className="text-gray-500">{t.status}:</span> <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColor(viewModal.status)}`}>{viewModal.status}</span></div>
            </div>
            {viewModal.notes && <div><span className="text-gray-500">{t.notes}:</span> <span>{viewModal.notes}</span></div>}
          </div>
        )}
      </Modal>

      <Modal open={createModal} onClose={() => setCreateModal(false)} title={t.newProforma}>
        <div className="space-y-4">
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}

function EditDraftForm({ proforma, onSave, t }) {
  const [notes, setNotes] = useState(proforma.notes || '');
  const [validUntil, setValidUntil] = useState(proforma.validUntil || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(proforma.id, { notes, validUntil: validUntil || undefined });
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.validUntil}</label>
        <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="input-field" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.notes}</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="input-field resize-none" />
      </div>
      <div className="flex justify-end gap-2">
        <button type="submit" disabled={saving} className="px-4 py-2 text-sm btn-primary disabled:opacity-60">
          {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : t.save}
        </button>
      </div>
    </form>
  );
}
