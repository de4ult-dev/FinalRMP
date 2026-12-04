import { useState, useEffect } from 'react';
import { Plus, Download } from 'lucide-react';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { downloadBlob } from '../hooks/useApi';
import { useAnimatedCounter } from '../utils/useAnimatedCounter';

function AnimStat({ value, prefix = '' }) {
  const { count, ref } = useAnimatedCounter(value);
  return <span ref={ref}>{prefix}{count.toLocaleString()}</span>;
}

export default function Products() {
  const [modal, setModal] = useState(false);
  const [openingStockModal, setOpeningStockModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [newForm, setNewForm] = useState({ name: '', sku: '', currency: 'USD', cashPrice: '', creditPrice: '', wholesalePrice: '' });
  const { t } = useLanguage();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (searchQuery.trim()) params.search = searchQuery;
      if (currencyFilter !== 'All') params.currency = currencyFilter;
      if (stockFilter === 'Low') params.stockStatus = 'low';
      else if (stockFilter === 'Out') params.stockStatus = 'out';
      const res = await api.get('/products', params);
      setProducts(Array.isArray(res) ? res : res.data || res.docs || []);
      setTotal(res.total || res.totalDocs || 0);
      setTotalPages(res.totalPages || res.pages || 1);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, [page, searchQuery, currencyFilter, stockFilter]);
  useEffect(() => { api.get('/products/stats').then(setStats).catch(() => {}); }, []);

  const handleExport = async () => {
    try {
      const blob = await api.download('/products/export', { format: 'excel' });
      downloadBlob(blob, 'products.xlsx');
    } catch {}
    setToast(true);
  };

  const handleCreate = async () => {
    try {
      await api.post('/products', {
        name: newForm.name, sku: newForm.sku, currency: newForm.currency,
        prices: { cash: parseFloat(newForm.cashPrice) || 0, credit: parseFloat(newForm.creditPrice) || 0, wholesale: parseFloat(newForm.wholesalePrice) || 0 },
      });
      setModal(false);
      setNewForm({ name: '', sku: '', currency: 'USD', cashPrice: '', creditPrice: '', wholesalePrice: '' });
      fetchProducts();
    } catch {}
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <h1 className="text-2xl font-bold text-gray-900">{t.productsAndInventory}</h1>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <Download className="w-4 h-4" /> Excel
          </button>
          <button onClick={() => setOpeningStockModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">{t.openingStock || 'Opening stock'}</button>
          <button onClick={() => setModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
            <Plus className="w-4 h-4" /> {t.newProduct || 'New product'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.products || 'Products'}</div>
          <div className="text-2xl font-bold text-gray-900"><AnimStat value={stats.totalProducts || total || 0} /></div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">USD</span>{t.inventoryValueAtCost || 'Inventory value (at cost)'}</div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">USD</span><AnimStat value={stats.inventoryValueUsd || 0} />.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover border-l-2 border-l-teal-400">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1"><span className="text-xs font-medium text-gray-400 bg-gray-100 rounded px-1.5 py-0.5">Kz</span>{t.inventoryValueAtCost || 'Inventory value (at cost)'}</div>
          <div className="text-2xl font-bold text-gray-900"><span className="text-sm text-gray-400 font-normal mr-1">Kz</span><AnimStat value={stats.inventoryValueKz || 0} />.00</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
          <div className="text-sm text-gray-500 mb-1">{t.belowMinimum || 'Below minimum'}</div>
          <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-lg font-bold">{stats.belowMinCount || 0}</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.search}</label>
            <input type="text" placeholder={t.nameOrSku || 'Name or SKU'} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.sellingCurrency || 'Selling currency'}</label>
            <select value={currencyFilter} onChange={e => setCurrencyFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option><option value="USD">USD</option><option value="Kz">Kz</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.stockStatus || 'Stock status'}</label>
            <select value={stockFilter} onChange={e => setStockFilter(e.target.value)} className="input-field">
              <option value="All">{t.all}</option><option value="Low">{t.lowStock}</option><option value="Out">{t.outOfStock}</option>
            </select>
          </div>
          <button className="px-6 py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">{t.apply || 'Apply'}</button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        {loading ? (
          <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="text-left py-3 px-4 font-medium text-gray-500">{t.product}</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">{t.cashPrice || 'Cash price'}</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">{t.creditPrice || 'Credit price'}</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">{t.wholesalePrice || 'Wholesale price'}</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">{t.inStockCol || 'In stock'}</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">{t.unitCost || 'Unit cost'}</th>
                <th className="text-right py-3 px-4 font-medium text-gray-500">{t.stockValueAtCost || 'Stock value (at cost)'}</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => {
                const cur = p.currency || 'USD';
                const prices = p.prices || {};
                const stock = p.stock || {};
                const inStock = stock.available ?? p.inStock ?? 0;
                const cost = p.cost ?? p.unitCost ?? 0;
                const stockVal = inStock * cost;
                const isLow = p.lowStock || (p.minStock && inStock > 0 && inStock <= p.minStock);
                const isOut = p.outOfStock || inStock === 0;
                return (
                  <tr key={p._id || p.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div>
                        <span className="text-teal-600 font-medium">{p.name}</span>
                        <span className={`ml-2 text-xs font-medium px-1.5 py-0.5 rounded ${cur === 'USD' ? 'bg-gray-100 text-gray-600' : 'bg-teal-50 text-teal-700'}`}>{cur}</span>
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">{p.sku}</div>
                    </td>
                    <td className="text-right py-3 px-4 tabular-nums text-gray-600"><span className="text-xs text-gray-400 mr-1">{cur}</span>{(prices.cash ?? p.cashPrice ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td className="text-right py-3 px-4 tabular-nums text-gray-600"><span className="text-xs text-gray-400 mr-1">{cur}</span>{(prices.credit ?? p.creditPrice ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td className="text-right py-3 px-4 tabular-nums text-gray-600"><span className="text-xs text-gray-400 mr-1">{cur}</span>{(prices.wholesale ?? p.wholesalePrice ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td className="text-right py-3 px-4 tabular-nums">
                      <span className="text-gray-900">{inStock.toLocaleString()}</span>
                      {isLow && !isOut && <span className="ml-2 text-xs font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">Low</span>}
                      {isOut && <span className="ml-2 text-xs font-medium text-red-600 bg-red-50 px-1.5 py-0.5 rounded">Out</span>}
                    </td>
                    <td className="text-right py-3 px-4 tabular-nums text-gray-600"><span className="text-xs text-gray-400 mr-1">{cur}</span>{cost.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                    <td className="text-right py-3 px-4 tabular-nums font-medium text-gray-900"><span className="text-xs text-gray-400 mr-1">{cur}</span>{stockVal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  </tr>
                );
              })}
              {products.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-gray-400">{t.noData || 'No data'}</td></tr>}
            </tbody>
          </table>
        )}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm text-gray-500">
          <span>{t.showing} {((page - 1) * 20) + 1}–{Math.min(page * 20, total)} {t.of} {total}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 disabled:opacity-40">Prev</button>
            <button className="px-3 py-1 rounded-lg bg-navy-900 text-white font-medium">{page}</button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-500 disabled:opacity-40">Next</button>
          </div>
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={t.newProduct || 'New product'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.product} *</label>
            <input type="text" placeholder={t.product} value={newForm.name} onChange={e => setNewForm({ ...newForm, name: e.target.value })} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.sku}</label>
              <input type="text" placeholder="SKU-XXXX" value={newForm.sku} onChange={e => setNewForm({ ...newForm, sku: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.sellingCurrency || 'Selling currency'}</label>
              <select value={newForm.currency} onChange={e => setNewForm({ ...newForm, currency: e.target.value })} className="input-field">
                <option>USD</option><option>Kz</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.cashPrice || 'Cash price'}</label>
              <input type="text" placeholder="0.00" value={newForm.cashPrice} onChange={e => setNewForm({ ...newForm, cashPrice: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.creditPrice || 'Credit price'}</label>
              <input type="text" placeholder="0.00" value={newForm.creditPrice} onChange={e => setNewForm({ ...newForm, creditPrice: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.wholesalePrice || 'Wholesale price'}</label>
              <input type="text" placeholder="0.00" value={newForm.wholesalePrice} onChange={e => setNewForm({ ...newForm, wholesalePrice: e.target.value })} className="input-field" />
            </div>
          </div>
          <button onClick={handleCreate} className="w-full py-2.5 btn-primary">{t.save || 'Save'}</button>
        </div>
      </Modal>

      <Modal open={openingStockModal} onClose={() => setOpeningStockModal(false)} title={t.editOpeningStock || 'Edit Opening Stock'}>
        <div className="space-y-4">
          <p className="text-sm text-gray-600">{t.openingStockDesc || 'Set the initial stock quantities for products.'}</p>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      <Toast message={t.exportSuccess} show={toast} onClose={() => setToast(false)} />
    </div>
  );
}
