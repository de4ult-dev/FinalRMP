import { useState, useEffect } from 'react';
import { Plus, Download, Edit2, Eye, Trash2, Send, X as XIcon } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';

export default function PurchaseReturns() {
  const [tab, setTab] = useState('posted');
  const [returns, setReturns] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState(null);
  const [viewModal, setViewModal] = useState(null);
  const [createModal, setCreateModal] = useState(false);
  const [toast, setToast] = useState(false);
  const { t, lang } = useLanguage();

  const fetchReturns = () => {
    setLoading(true);
    api.get('/purchase-returns').then(res => {
      setReturns(Array.isArray(res) ? res : res.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  const fetchDrafts = () => {
    setLoading(true);
    api.get('/purchase-returns/drafts').then(res => {
      setDrafts(Array.isArray(res) ? res : res.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { tab === 'posted' ? fetchReturns() : fetchDrafts(); }, [tab]);

  const handleExport = async () => {
    try {
      const blob = await api.download('/purchase-returns/export', { format: 'excel', lang });
      downloadBlob(blob, 'purchase-returns.xlsx');
    } catch {}
    setToast(true);
  };

  const handleCancel = async (id) => {
    try { await api.post(`/purchase-returns/${id}/cancel`, {}); fetchReturns(); } catch {}
  };

  const handlePostDraft = async (id) => {
    try { await api.post(`/purchase-returns/drafts/${id}/post`, {}); fetchDrafts(); fetchReturns(); } catch {}
  };

  const handleDiscardDraft = async (id) => {
    try { await api.post(`/purchase-returns/drafts/${id}/discard`, {}); fetchDrafts(); } catch {}
  };

  const handleEditDraftSave = async (id, data) => {
    try { await api.put(`/purchase-returns/drafts/${id}`, data); setEditModal(null); fetchDrafts(); } catch {}
  };

  const statusColor = (s) => {
    const map = { POSTED: 'bg-emerald-50 text-emerald-700', CANCELLED: 'bg-red-50 text-red-700', DRAFT: 'bg-amber-50 text-amber-700' };
    return map[s] || 'bg-gray-100 text-gray-600';
  };

  const postedColumns = [
    { header: t.documentNo, accessor: 'number' },
    { header: t.supplier, accessor: 'supplier' },
    { header: t.sourceDocument, accessor: 'sourceNumber' },
    { header: t.date, accessor: 'date', render: (row) => row.date ? new Date(row.date).toLocaleDateString() : '' },
    { header: t.items, accessor: 'itemsCount' },
    { header: t.amount, accessor: 'totalAmount', render: (row) => `${row.currency || 'USD'} ${(row.totalAmount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`, align: 'right' },
    { header: t.status, accessor: 'status', render: (row) => <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColor(row.status)}`}>{row.status}</span> },
    {
      header: t.actions,
      sortable: false,
      render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); setViewModal(row); }} className="p-1.5 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all" title={t.view}><Eye className="w-4 h-4" /></button>
          {row.status === 'POSTED' && (
            <button onClick={(e) => { e.stopPropagation(); handleCancel(row.id); }} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title={t.cancel}><XIcon className="w-4 h-4" /></button>
          )}
        </div>
      ),
    },
  ];

  const draftColumns = [
    { header: '#', accessor: 'number', render: (row) => row.number || row.id?.slice(-6) },
    { header: t.supplier, accessor: 'supplierId', render: (row) => row.supplierId || '—' },
    { header: t.sourceDocument, accessor: 'sourceId', render: (row) => row.sourceId || '—' },
    { header: t.items, render: (row) => (row.items || []).length },
    { header: t.reason, accessor: 'reason' },
    {
      header: t.actions,
      sortable: false,
      render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); setEditModal(row); }} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title={t.editDraftPurchaseReturn}><Edit2 className="w-4 h-4" /></button>
          <button onClick={(e) => { e.stopPropagation(); handlePostDraft(row.id); }} className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" title={t.postDraft}><Send className="w-4 h-4" /></button>
          <button onClick={(e) => { e.stopPropagation(); handleDiscardDraft(row.id); }} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title={t.discardDraft}><Trash2 className="w-4 h-4" /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.purchaseReturns}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t.trackReturns}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4" /> Excel</button>
          <button onClick={() => setCreateModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary"><Plus className="w-4 h-4" /> {t.newPurchaseReturn}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        {[
          { label: t.totalPurchaseReturns, value: returns.length, color: 'text-blue-600' },
          { label: t.posted, value: returns.filter(r => r.status === 'POSTED').length, color: 'text-emerald-600' },
          { label: t.drafts, value: drafts.length, color: 'text-amber-600' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
            <div className="text-sm text-gray-500 mb-1">{s.label}</div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {['posted', 'drafts'].map((f) => (
          <button key={f} onClick={() => setTab(f)} className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-all duration-200 ${tab === f ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {f === 'posted' ? t.posted : t.drafts}
          </button>
        ))}
      </div>

      <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <DataTable
          columns={tab === 'posted' ? postedColumns : draftColumns}
          data={tab === 'posted' ? returns : drafts}
          loading={loading}
          searchPlaceholder={t.searchPurchaseReturns}
        />
      </div>

      <Modal open={!!editModal} onClose={() => setEditModal(null)} title={t.editDraftPurchaseReturn}>
        {editModal && <EditDraftForm draft={editModal} onSave={handleEditDraftSave} t={t} />}
      </Modal>

      <Modal open={!!viewModal} onClose={() => setViewModal(null)} title={viewModal?.number || ''}>
        {viewModal && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div><span className="text-gray-500">{t.supplier}:</span> <span className="font-medium">{viewModal.supplier}</span></div>
              <div><span className="text-gray-500">{t.sourceDocument}:</span> <span className="font-medium">{viewModal.sourceNumber}</span></div>
              <div><span className="text-gray-500">{t.amount}:</span> <span className="font-medium">{viewModal.currency} {(viewModal.totalAmount || 0).toLocaleString()}</span></div>
              <div><span className="text-gray-500">{t.status}:</span> <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColor(viewModal.status)}`}>{viewModal.status}</span></div>
            </div>
            {viewModal.reason && <div><span className="text-gray-500">{t.reason}:</span> <span>{viewModal.reason}</span></div>}
          </div>
        )}
      </Modal>

      <Modal open={createModal} onClose={() => setCreateModal(false)} title={t.newPurchaseReturn}>
        <div className="space-y-4">
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}

function EditDraftForm({ draft, onSave, t }) {
  const [reason, setReason] = useState(draft.reason || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(draft.id, { reason, sourceId: draft.sourceId, items: draft.items });
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.reason}</label>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className="input-field resize-none" />
      </div>
      <div className="flex justify-end gap-2">
        <button type="submit" disabled={saving} className="px-4 py-2 text-sm btn-primary disabled:opacity-60">
          {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : t.save}
        </button>
      </div>
    </form>
  );
}
