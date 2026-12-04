import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, X, User, Mail, Phone, MapPin, Building2, FileText, CreditCard } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';

export default function NewCustomer() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', company: '', email: '', phone: '', city: '', address: '',
    tin: '', creditLimitUsd: '', creditLimitKz: '', notes: '',
    customerType: 'CASH', openingBalanceUsd: '', openingBalanceKz: '',
  });

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/customers', {
        name: form.name,
        companyName: form.company,
        email: form.email || undefined,
        phone: form.phone,
        city: form.city,
        address: form.address || undefined,
        tin: form.tin || undefined,
        creditLimit: { USD: parseFloat(form.creditLimitUsd) || 0, Kz: parseFloat(form.creditLimitKz) || 0 },
        customerType: form.customerType,
        openingBalance: { USD: parseFloat(form.openingBalanceUsd) || 0, Kz: parseFloat(form.openingBalanceKz) || 0 },
        notes: form.notes || undefined,
      });
      navigate('/customers');
    } catch (err) {
      setError(err.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.newCustomer}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t.addNewCustomer}</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/customers')} className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all">
            <X className="w-4 h-4" />
            {t.cancel}
          </button>
          <button onClick={handleSubmit} disabled={loading} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary disabled:opacity-60">
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
            {t.saveCustomer}
          </button>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t.basicInformation}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customerName} *</label>
              <div className="relative group">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.fullName} value={form.name} onChange={update('name')} className="input-field pl-9" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.companyName}</label>
              <div className="relative group">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.companyName} value={form.company} onChange={update('company')} className="input-field pl-9" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.email}</label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="email" placeholder="email@example.com" value={form.email} onChange={update('email')} className="input-field pl-9" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.phone} *</label>
              <div className="relative group">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="tel" placeholder="+244 9XX XXX XXX" value={form.phone} onChange={update('phone')} className="input-field pl-9" required />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t.address}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.city} *</label>
              <div className="relative group">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.city} value={form.city} onChange={update('city')} className="input-field pl-9" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.address}</label>
              <div className="relative group">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.address} value={form.address} onChange={update('address')} className="input-field pl-9" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.25s' }}>
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t.customerTypeTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.customerType} *</label>
              <select value={form.customerType} onChange={update('customerType')} className="input-field">
                <option value="CASH">{t.cashCustomer}</option>
                <option value="CREDIT">{t.creditCustomer}</option>
                <option value="WHOLESALE">{t.wholesaleCustomer}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.openingBalanceUsd}</label>
              <div className="relative group">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder="0.00" value={form.openingBalanceUsd} onChange={update('openingBalanceUsd')} className="input-field pl-9" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.openingBalanceKz}</label>
              <div className="relative group">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder="0.00" value={form.openingBalanceKz} onChange={update('openingBalanceKz')} className="input-field pl-9" />
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-2">{t.openingBalanceNote}</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t.financialDetails}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.tinTaxNumber}</label>
              <div className="relative group">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder={t.tinTaxNumber} value={form.tin} onChange={update('tin')} className="input-field pl-9" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.creditLimitUsd}</label>
              <div className="relative group">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder="0.00" value={form.creditLimitUsd} onChange={update('creditLimitUsd')} className="input-field pl-9" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.creditLimitKz}</label>
              <div className="relative group">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
                <input type="text" placeholder="0.00" value={form.creditLimitKz} onChange={update('creditLimitKz')} className="input-field pl-9" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 card-hover opacity-0 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <h2 className="text-base font-semibold text-gray-900 mb-4">{t.notes}</h2>
          <textarea placeholder={t.notes} value={form.notes} onChange={update('notes')} rows={4} className="input-field resize-none" />
        </div>
      </form>
    </div>
  );
}
