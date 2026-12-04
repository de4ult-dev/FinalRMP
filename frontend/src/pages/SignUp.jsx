import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, Mail, Building2, UserPlus, AlertCircle } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Logo from '../components/Logo';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: '', email: '', companyName: '', username: '', password: '', confirmPassword: '',
  });
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { signup } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError(t.passwordMismatch || 'Passwords do not match');
      return;
    }
    if (!agreed) {
      setError(t.mustAgreeTerms || 'You must agree to the terms');
      return;
    }
    setLoading(true);
    try {
      await signup({
        fullName: form.fullName,
        email: form.email,
        companyName: form.companyName,
        username: form.username,
        password: form.password,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <div className="flex justify-center mb-5">
          <Logo variant="light" size="lg" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">{t.createAccount}</h2>
        <p className="text-sm text-gray-500">{t.getStarted}</p>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 animate-stagger">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.fullName}</label>
            <div className="relative group">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input type="text" placeholder={t.fullName} value={form.fullName} onChange={update('fullName')} className="input-field pl-9" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.email}</label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input type="email" placeholder="your@email.com" value={form.email} onChange={update('email')} className="input-field pl-9" required />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.companyName}</label>
            <div className="relative group">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input type="text" placeholder={t.companyName} value={form.companyName} onChange={update('companyName')} className="input-field pl-9" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.username}</label>
            <div className="relative group">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
              <input type="text" placeholder={t.username} value={form.username} onChange={update('username')} className="input-field pl-9" required />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t.password}</label>
          <div className="relative group">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
            <input type={showPassword ? 'text' : 'password'} placeholder={t.password} value={form.password} onChange={update('password')} className="input-field pl-9 pr-10" required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t.confirmPassword}</label>
          <div className="relative group">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-teal-500 transition-colors" />
            <input type={showConfirm ? 'text' : 'password'} placeholder={t.confirmPassword} value={form.confirmPassword} onChange={update('confirmPassword')} className="input-field pl-9 pr-10" required />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-2 cursor-pointer">
          <div
            onClick={() => setAgreed(!agreed)}
            className={`w-4 h-4 mt-0.5 rounded border-2 flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer ${
              agreed ? 'bg-teal-500 border-teal-500 scale-110' : 'border-gray-300 hover:border-teal-400'
            }`}
          >
            {agreed && (
              <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <span className="text-sm text-gray-500">
            {t.agreeToTerms}{' '}
            <span className="text-teal-600 hover:text-teal-700 cursor-pointer font-medium transition-colors">{t.termsOfService}</span>
            {' '}{t.and}{' '}
            <span className="text-teal-600 hover:text-teal-700 cursor-pointer font-medium transition-colors">{t.privacyPolicy}</span>
          </span>
        </label>

        <button type="submit" disabled={loading} className="w-full py-2.5 btn-primary flex items-center justify-center gap-2 disabled:opacity-60">
          {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <UserPlus className="w-4 h-4" />}
          {loading ? 'Creating...' : t.createAccount}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-5">
        {t.haveAccount}{' '}
        <Link to="/" className="text-teal-600 hover:text-teal-700 font-medium transition-colors">
          {t.signIn}
        </Link>
      </p>
    </AuthLayout>
  );
}
