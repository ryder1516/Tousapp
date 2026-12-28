import { useState } from 'react';
import { ArrowLeft, Fingerprint, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import { ADMIN_OPERATOR_EMAIL } from '../data/adminMockData';

interface AdminLoginGateProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onAuthenticated: (operatorEmail: string) => void;
  onBackToApp: () => void;
}

export function AdminLoginGate({
  darkMode,
  onToggleDarkMode,
  onAuthenticated,
  onBackToApp,
}: AdminLoginGateProps) {
  const [step, setStep] = useState<'email' | 'verify'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      setError('Ingresá un correo de administrador válido.');
      return;
    }
    if (cleaned !== ADMIN_OPERATOR_EMAIL.toLowerCase()) {
      setError('Este correo no está autorizado en la lista de administradores.');
      return;
    }
    setError('');
    setStep('verify');
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 6) {
      setError('Ingresá los 6 dígitos de verificación (simulación de segundo factor).');
      return;
    }
    setError('');
    onAuthenticated(email.trim().toLowerCase());
  };

  const handlePasskeyDemo = () => {
    setError('');
    onAuthenticated(ADMIN_OPERATOR_EMAIL);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      <header className="h-14 px-4 lg:px-8 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
        <span className="font-display text-base font-extrabold tracking-tight lowercase text-slate-900 dark:text-white whitespace-nowrap">
          tousapp
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="min-h-[38px] min-w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer transition-colors"
            aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onBackToApp}
            className="min-h-[38px] px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Volver a la app
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <section className="w-full max-w-md rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-lg bg-[#5B3DF5]/10 dark:bg-[#5B3DF5]/20 text-[#5B3DF5] dark:text-[#C4B5FD] flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Acceso a consola de administración
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Ruta separada de la app (<span className="font-mono">#admin</span>). En producción este acceso corre en un subdominio propio (<span className="font-mono">admin.tousapp.ar</span>) con validación de rol y 2FA en el servidor.
            </p>
          </div>

          {step === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Correo autorizado
                </span>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={ADMIN_OPERATOR_EMAIL}
                  className="w-full min-h-[42px] px-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-[#5B3DF5]"
                />
              </label>

              {error && (
                <p role="alert" className="text-xs text-red-700 dark:text-red-400 font-medium">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[42px] px-4 rounded-lg bg-[#5B3DF5] hover:bg-[#4B2ED9] text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                Continuar con verificación
              </button>

              <div className="relative py-1">
                <div className="border-t border-slate-200 dark:border-slate-800" />
                <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 px-2 bg-white dark:bg-[#0F172A] text-[11px] text-slate-400">
                  o
                </span>
              </div>

              <button
                type="button"
                onClick={handlePasskeyDemo}
                className="w-full min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Fingerprint className="w-4 h-4 text-[#5B3DF5] dark:text-[#C4B5FD]" aria-hidden="true" />
                Entrar con passkey del administrador
              </button>
            </form>
          ) : (
            <form onSubmit={handleCodeSubmit} className="space-y-4">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#5B3DF5] dark:text-[#C4B5FD] shrink-0" aria-hidden="true" />
                <span className="truncate">{email}</span>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Código de segundo factor (6 dígitos)
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Ej. 482910"
                  className="w-full min-h-[42px] px-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-sm tracking-widest tabular-nums outline-none focus:border-[#5B3DF5]"
                />
              </label>

              {error && (
                <p role="alert" className="text-xs text-red-700 dark:text-red-400 font-medium">
                  {error}
                </p>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setError('');
                    setCode('');
                  }}
                  className="min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Atrás
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[42px] px-4 rounded-lg bg-[#5B3DF5] hover:bg-[#4B2ED9] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Verificar y entrar
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
