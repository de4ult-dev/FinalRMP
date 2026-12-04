import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle, AlertCircle } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import Logo from '../components/Logo';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { t } = useLanguage();
  const { forgotPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await forgotPassword(email);
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center mb-8">
        <div className="flex justify-center mb-6">
          <Logo variant="light" size="lg" />
        </div>

        {!submitted ? (
          <>
            <div className="w-14 h-14 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-7 h-7 text-teal-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{t.forgotPasswordTitle}</h2>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">{t.forgotPasswordDesc}</p>
          </>
        ) : (
          <>
            <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-7 h-7 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{t.checkEmail}</h2>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">
              {t.resetLinkSent}{' '}
              <span className="font-medium text-gray-700">{email}</span>.
              {' '}{t.checkInbox}
            </p>
          </>
        )}
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.emailAddress}</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
              <input
                type="email"
                placeholder={t.emailAddress}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-colors bg-white placeholder:text-gray-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-cyan-500 text-white font-semibold rounded-lg hover:from-teal-700 hover:to-cyan-600 transition-all shadow-md shadow-teal-500/20 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
            {loading ? 'Sending...' : t.sendResetLink}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 text-sm text-teal-700">
            {t.didntReceive}{' '}
            <button onClick={() => setSubmitted(false)} className="font-medium underline hover:text-teal-800">
              {t.tryAnotherEmail}
            </button>.
          </div>

          <button
            onClick={() => { setSubmitted(false); setError(''); }}
            className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-cyan-500 text-white font-semibold rounded-lg hover:from-teal-700 hover:to-cyan-600 transition-all shadow-md shadow-teal-500/20 flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            {t.resendEmail}
          </button>
        </div>
      )}

      <div className="text-center mt-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          {t.backToSignIn}
        </Link>
      </div>
    </AuthLayout>
  );
}
