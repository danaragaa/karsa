import { useState, type FormEvent } from 'react';
import { Cloud } from 'lucide-react';
import { signInWithEmail, signUpWithEmail } from '../../utils/cloud-auth';

export function CloudAuthForm() {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setBusy(true);
    try {
      if (authMode === 'login') {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password);
      }
      setPassword('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal terhubung ke akun cloud.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
      <div className="clay-inset p-1 rounded-2xl grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => {
            setAuthMode('login');
            setFormError(null);
          }}
          className={`min-h-11 rounded-xl text-xs font-bold transition-all ${
            authMode === 'login' ? 'clay-btn text-(--text-primary)' : 'text-(--text-muted)'
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthMode('register');
            setFormError(null);
          }}
          className={`min-h-11 rounded-xl text-xs font-bold transition-all ${
            authMode === 'register' ? 'clay-btn text-(--text-primary)' : 'text-(--text-muted)'
          }`}
        >
          Daftar Akun
        </button>
      </div>

      <div className="space-y-2.5">
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-(--text-muted)">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="clay-inset w-full min-h-11 px-3.5 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-(--text-muted)">Kata Sandi</span>
          <input
            type="password"
            required
            minLength={6}
            autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
            className="clay-inset w-full min-h-11 px-3.5 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none"
          />
        </label>
      </div>

      {formError && (
        <div className="rounded-2xl border border-(--fb-wrong-border) bg-(--fb-wrong-bg) px-3.5 py-2.5 text-xs text-(--fb-wrong-text) wrap-break-word">
          {formError}
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="clay-accent w-full min-h-11 px-4 text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <Cloud className="w-4 h-4" />
        <span>
          {busy
            ? 'Menghubungkan...'
            : authMode === 'login'
              ? 'Masuk & Sinkronkan'
              : 'Buat Akun & Sinkronkan'}
        </span>
      </button>

      <p className="text-[11px] leading-relaxed text-(--text-muted) wrap-break-word">
        Aman: data lokal yang sudah tersimpan di perangkat ini digabung otomatis saat login dan tidak akan terhapus.
      </p>
    </form>
  );
}
