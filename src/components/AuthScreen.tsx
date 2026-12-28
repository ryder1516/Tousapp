import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Fingerprint,
  Link2,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Smartphone,
  Store,
  Sun,
} from 'lucide-react';
import { AccountType, Business } from '../types';
import {
  isValidEmail,
  isValidPhone,
  normalizePhone,
  slugify,
  suggestUniqueSlugs,
  validateBusinessName,
  validateUniqueSlug,
} from '../utils/authValidation';

export interface RegisteredUserAccount {
  id: string;
  name: string;
  phone: string;
  email: string;
  accountType: AccountType;
  businessId?: string;
}

export interface RegisterSubmitPayload {
  name: string;
  phone: string;
  email: string;
  accountType: AccountType;
  businessData?: {
    businessName: string;
    rubro: string;
    city: string;
    neighborhood: string;
    slug: string;
    isNewBranch: boolean;
    parentBusinessId?: string;
    branchName?: string;
  };
}

interface AuthScreenProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  businesses: Business[];
  registeredUsers: RegisteredUserAccount[];
  onLoginSuccess: (account: RegisteredUserAccount) => void;
  onRegisterSuccess: (payload: RegisterSubmitPayload) => void;
}

const RUBROS = [
  'Cafetería',
  'Indumentaria',
  'Barbería',
  'Panadería',
  'Plomería',
  'Pintura',
  'Deco y bazar',
  'Servicios',
];

export function AuthScreen({
  darkMode,
  onToggleDarkMode,
  businesses,
  registeredUsers,
  onLoginSuccess,
  onRegisterSuccess,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'form' | 'otp' | 'passkey'>('form');

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [matchedAccount, setMatchedAccount] = useState<RegisteredUserAccount | null>(null);

  // Registration state
  const [accountType, setAccountType] = useState<AccountType>('Comercio');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [rubro, setRubro] = useState('Cafetería');
  const [city, setCity] = useState('CABA');
  const [neighborhood, setNeighborhood] = useState('');
  const [isNewBranch, setIsNewBranch] = useState(false);
  const [branchName, setBranchName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  // OTP state
  const [otpCode, setOtpCode] = useState('');
  const [pendingRegisterPayload, setPendingRegisterPayload] =
    useState<RegisterSubmitPayload | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const businessValidation = useMemo(() => {
    if (mode !== 'register' || accountType !== 'Comercio' || !businessName.trim()) {
      return null;
    }
    return validateBusinessName(businessName, isNewBranch, branchName, neighborhood, businesses);
  }, [mode, accountType, businessName, isNewBranch, branchName, neighborhood, businesses]);

  const slugValidation = useMemo(() => {
    if (mode !== 'register' || accountType !== 'Comercio' || !slug.trim()) {
      return null;
    }
    return validateUniqueSlug(slug, businesses);
  }, [mode, accountType, slug, businesses]);

  const slugSuggestions = useMemo(() => {
    if (mode !== 'register' || accountType !== 'Comercio') return [];
    if (!businessName.trim()) return [];
    return suggestUniqueSlugs(businessName, branchName || neighborhood, businesses);
  }, [mode, accountType, businessName, branchName, neighborhood, businesses]);

  const handleBusinessNameChange = (value: string) => {
    setBusinessName(value);
    if (!slugManuallyEdited) {
      setSlug(slugify(isNewBranch && branchName ? `${value} ${branchName}` : value));
    }
  };

  const handleBranchNameChange = (value: string) => {
    setBranchName(value);
    if (!slugManuallyEdited && isNewBranch) {
      setSlug(slugify(`${businessName} ${value}`));
    }
  };

  const handleToggleBranch = (checked: boolean) => {
    setIsNewBranch(checked);
    if (!slugManuallyEdited) {
      setSlug(slugify(checked && branchName ? `${businessName} ${branchName}` : businessName));
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = loginIdentifier.trim();
    if (!raw) {
      setErrorMsg('Ingresá tu número de teléfono o correo electrónico.');
      return;
    }

    const isMail = raw.includes('@');
    if (isMail && !isValidEmail(raw)) {
      setErrorMsg('Revisá el formato del correo electrónico.');
      return;
    }
    if (!isMail && !isValidPhone(raw)) {
      setErrorMsg('Ingresá un número de teléfono válido (mínimo 8 dígitos).');
      return;
    }

    const lower = raw.toLowerCase();
    const digits = normalizePhone(raw);
    const found = registeredUsers.find(
      (u) =>
        (isMail && u.email.toLowerCase() === lower) ||
        (!isMail && normalizePhone(u.phone) === digits),
    );

    if (!found) {
      setErrorMsg(
        'No encontramos una cuenta con ese teléfono o correo. Probá con "mateo@ejemplo.com.ar", "+54 9 11 5520-1984" o creá una cuenta nueva.',
      );
      return;
    }

    setErrorMsg('');
    setMatchedAccount(found);
    setStep('otp');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setErrorMsg('Ingresá tu nombre completo.');
      return;
    }
    if (!isValidPhone(phone)) {
      setErrorMsg('Ingresá un número de teléfono válido (con código de área).');
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMsg('Ingresá un correo electrónico válido.');
      return;
    }

    const emailTaken = registeredUsers.some(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (emailTaken) {
      setErrorMsg('Ya existe una cuenta registrada con ese correo electrónico. Iniciá sesión.');
      return;
    }

    const phoneTaken = registeredUsers.some(
      (u) => normalizePhone(u.phone) === normalizePhone(phone),
    );
    if (phoneTaken) {
      setErrorMsg('Ya existe una cuenta registrada con ese número de teléfono. Iniciá sesión.');
      return;
    }

    if (accountType === 'Comercio') {
      const bizCheck = validateBusinessName(
        businessName,
        isNewBranch,
        branchName,
        neighborhood,
        businesses,
      );
      if (!bizCheck.valid) {
        setErrorMsg(bizCheck.message || 'Revisá el nombre del comercio y la sucursal.');
        return;
      }

      if (!neighborhood.trim()) {
        setErrorMsg('Indicá el barrio o localidad del comercio.');
        return;
      }

      const slCheck = validateUniqueSlug(slug, businesses);
      if (!slCheck.valid) {
        setErrorMsg(slCheck.message || 'Elegí un slug único para tu comercio.');
        return;
      }

      setPendingRegisterPayload({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        accountType: 'Comercio',
        businessData: {
          businessName: businessName.trim(),
          rubro,
          city: city.trim() || 'CABA',
          neighborhood: neighborhood.trim(),
          slug: slCheck.slug,
          isNewBranch: Boolean(bizCheck.duplicateParent && isNewBranch),
          parentBusinessId: bizCheck.duplicateParent?.id,
          branchName: branchName.trim() || undefined,
        },
      });
    } else {
      setPendingRegisterPayload({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        accountType: 'Persona',
      });
    }

    if (!acceptedTerms) {
      setErrorMsg('Aceptá los términos y política de privacidad para continuar.');
      return;
    }

    setErrorMsg('');
    setStep('otp');
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length !== 6) {
      setErrorMsg('Ingresá cualquier código de 6 dígitos para validar la vista previa.');
      return;
    }
    setErrorMsg('');
    setStep('passkey');
  };

  const handleFinishAuth = () => {
    if (mode === 'login' && matchedAccount) {
      onLoginSuccess(matchedAccount);
    } else if (mode === 'register' && pendingRegisterPayload) {
      onRegisterSuccess(pendingRegisterPayload);
    }
  };

  const resetToForm = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setStep('form');
    setOtpCode('');
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F6FA] dark:bg-[#0C0B14] text-[#141320] dark:text-[#F4F3FA]">
      {/* Left brand panel (desktop) */}
      <div className="hidden lg:flex lg:w-[44%] tous-gradient text-white p-12 flex-col justify-between">
        <div className="space-y-2">
          <p className="font-display text-3xl font-extrabold tracking-tight lowercase">
            tousapp
          </p>
          <p className="text-sm text-white/80 max-w-sm leading-relaxed">
            Mensajería, comercios locales, presupuestos, turnos y cobros directos por alias o QR en un solo lugar.
          </p>
        </div>

        <div className="space-y-5 max-w-md">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-bold leading-tight text-balance">
              Comprá, reservá y vendé sin perder conversaciones ni identidad de marca.
            </h1>
          </div>

          <div className="space-y-3 text-sm text-white/90">
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Acceso por número de teléfono, correo electrónico y passkey en tu dispositivo.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Store className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Nombres de comercios protegidos: solo se repiten al sumar una nueva sucursal.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Link2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Cada comercio y sucursal tiene su enlace único <span className="font-mono">tousapp.com.ar/slug</span>.</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-white/70">
          Argentina · ARS · Los pagos y señas van directo al alias del comercio.
        </p>
      </div>

      {/* Right auth workspace */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="h-14 px-4 lg:px-8 flex items-center justify-between lg:justify-end">
          <span className="lg:hidden font-display text-xl font-extrabold tracking-tight lowercase tous-text-gradient">
            tousapp
          </span>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white dark:bg-[#141320] border border-[#E6E4F0] dark:border-[#262338] flex items-center justify-center cursor-pointer transition-colors"
            aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 pb-10">
          <section className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#141320] border border-[#E6E4F0] dark:border-[#262338] p-6 sm:p-8 space-y-6">
            {step === 'form' && (
              <>
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#141320] dark:text-white">
                    {mode === 'login' ? 'Iniciar sesión' : 'Crear tu cuenta'}
                  </h2>
                  <p className="text-xs text-[#6B6782] dark:text-[#9D98B5]">
                    {mode === 'login'
                      ? 'Entrá con tu teléfono o correo electrónico verificado.'
                      : 'Completá tus datos para chatear, reservar o publicar tu comercio.'}
                  </p>
                </div>

                {/* Mode segmented control */}
                <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F0EEF7] dark:bg-[#1C1A2A]">
                  <button
                    type="button"
                    onClick={() => resetToForm('login')}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      mode === 'login'
                        ? 'bg-white dark:bg-[#2A263D] text-[#141320] dark:text-white shadow-sm'
                        : 'text-[#5A5670] dark:text-[#A6A1BF]'
                    }`}
                  >
                    Iniciar sesión
                  </button>
                  <button
                    type="button"
                    onClick={() => resetToForm('register')}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      mode === 'register'
                        ? 'bg-white dark:bg-[#2A263D] text-[#141320] dark:text-white shadow-sm'
                        : 'text-[#5A5670] dark:text-[#A6A1BF]'
                    }`}
                  >
                    Registrarme
                  </button>
                </div>

                {mode === 'login' ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                        Teléfono o correo electrónico
                      </span>
                      <div className="relative">
                        <Mail
                          className="w-4 h-4 text-[#7D7894] absolute left-3.5 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={loginIdentifier}
                          onChange={(e) => {
                            setLoginIdentifier(e.target.value);
                            setErrorMsg('');
                          }}
                          placeholder="Ej. +54 9 11 5520-1984 o mateo@ejemplo.com.ar"
                          className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] text-sm outline-none focus:border-[#5B3DF5]"
                        />
                      </div>
                    </label>

                    {errorMsg && (
                      <p role="alert" className="text-xs text-[#D91A5B] dark:text-[#FB7185] flex items-start gap-1.5">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{errorMsg}</span>
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full min-h-[48px] rounded-2xl tous-btn-pink text-sm font-bold cursor-pointer"
                    >
                      Enviar código de acceso
                    </button>

                    <div className="relative py-1">
                      <div className="border-t border-[#ECEAF4] dark:border-[#262338]" />
                      <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 px-2 bg-white dark:bg-[#141320] text-[11px] text-[#7D7894]">
                        vista previa rápida
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (registeredUsers[0]) onLoginSuccess(registeredUsers[0]);
                      }}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#F2EFFD] dark:bg-[#231D40] text-[#5B3DF5] dark:text-[#C4B5FD] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Fingerprint className="w-4 h-4" aria-hidden="true" />
                      Entrar como Mateo Álvarez (Fuego y Grano Café)
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929]">
                      {(['Persona', 'Comercio'] as AccountType[]).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            setAccountType(type);
                            setErrorMsg('');
                          }}
                          className={`min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            accountType === type
                              ? 'bg-[#5B3DF5] text-white'
                              : 'text-[#5A5670] dark:text-[#A6A1BF]'
                          }`}
                        >
                          Cuenta {type}
                        </button>
                      ))}
                    </div>

                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                        Nombre completo
                      </span>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ej. Ana López"
                        className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] text-sm outline-none focus:border-[#5B3DF5]"
                      />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                          Número de teléfono
                        </span>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+54 9 11 1234-5678"
                          className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] text-sm tabular-nums outline-none focus:border-[#5B3DF5]"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                          Correo electrónico
                        </span>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="tu@correo.com.ar"
                          className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] text-sm outline-none focus:border-[#5B3DF5]"
                        />
                      </label>
                    </div>

                    {accountType === 'Comercio' && (
                      <div className="pt-3 border-t border-[#ECEAF4] dark:border-[#262338] space-y-3.5">
                        <div className="space-y-1">
                          <label className="block space-y-1">
                            <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                              Nombre del comercio
                            </span>
                            <input
                              type="text"
                              value={businessName}
                              onChange={(e) => handleBusinessNameChange(e.target.value)}
                              placeholder="Ej. Café del Parque (o Fuego y Grano Café para probar sucursal)"
                              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] text-sm outline-none focus:border-[#5B3DF5]"
                            />
                          </label>

                          {businessValidation?.duplicateParent && (
                            <div className="p-3 rounded-xl bg-[#FFF7ED] dark:bg-[#2A1D12] border border-[#FED7AA] dark:border-[#5B3A1E] space-y-2 text-xs text-[#9A3412] dark:text-[#FDBA74]">
                              <p className="leading-relaxed">
                                Ya existe <strong>{businessValidation.duplicateParent.name}</strong> (sucursales: {businessValidation.duplicateParent.branches.map((b) => b.neighborhood).join(', ')}). No podés repetir el nombre salvo que registres otra sucursal distinta.
                              </p>
                              <label className="flex items-center gap-2 font-semibold cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={isNewBranch}
                                  onChange={(e) => handleToggleBranch(e.target.checked)}
                                  className="accent-[#D91A5B] w-4 h-4"
                                />
                                Es otra sucursal distinta de este comercio
                              </label>
                            </div>
                          )}
                        </div>

                        {businessValidation?.duplicateParent && isNewBranch && (
                          <label className="block space-y-1">
                            <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                              Nombre de la nueva sucursal
                            </span>
                            <input
                              type="text"
                              value={branchName}
                              onChange={(e) => handleBranchNameChange(e.target.value)}
                              placeholder="Ej. Sucursal Caballito"
                              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] text-sm outline-none focus:border-[#5B3DF5]"
                            />
                          </label>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <label className="block space-y-1">
                            <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                              Rubro
                            </span>
                            <select
                              value={rubro}
                              onChange={(e) => setRubro(e.target.value)}
                              className="w-full min-h-[42px] px-2.5 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] text-xs outline-none focus:border-[#5B3DF5]"
                            >
                              {RUBROS.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block space-y-1">
                            <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                              Ciudad
                            </span>
                            <input
                              type="text"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              placeholder="CABA"
                              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] text-sm outline-none focus:border-[#5B3DF5]"
                            />
                          </label>

                          <label className="block space-y-1">
                            <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                              Barrio / Zona
                            </span>
                            <input
                              type="text"
                              value={neighborhood}
                              onChange={(e) => setNeighborhood(e.target.value)}
                              placeholder="Ej. Caballito"
                              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] text-sm outline-none focus:border-[#5B3DF5]"
                            />
                          </label>
                        </div>

                        <div className="space-y-1.5">
                          <label className="block space-y-1">
                            <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                              Enlace único (slug)
                            </span>
                            <div className="flex items-center rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] focus-within:border-[#5B3DF5] overflow-hidden">
                              <span className="pl-3 pr-1 text-xs font-mono text-[#6B6782] dark:text-[#9D98B5] shrink-0">
                                tousapp.com.ar/
                              </span>
                              <input
                                type="text"
                                value={slug}
                                onChange={(e) => {
                                  setSlugManuallyEdited(true);
                                  setSlug(slugify(e.target.value));
                                }}
                                placeholder="tu-comercio"
                                className="flex-1 min-h-[42px] pr-3 bg-transparent font-mono text-sm outline-none text-[#141320] dark:text-white"
                              />
                            </div>
                          </label>

                          {slugValidation && (
                            <p
                              className={`text-xs flex items-center gap-1.5 ${
                                slugValidation.valid
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-[#D91A5B] dark:text-[#FB7185]'
                              }`}
                            >
                              {slugValidation.valid ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  Slug disponible: tousapp.com.ar/{slugValidation.slug}
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  {slugValidation.message}
                                </>
                              )}
                            </p>
                          )}

                          {slugValidation && !slugValidation.valid && slugSuggestions.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span className="text-[#6B6782] dark:text-[#9D98B5]">Disponibles:</span>
                              {slugSuggestions.map((sug) => (
                                <button
                                  key={sug}
                                  type="button"
                                  onClick={() => {
                                    setSlugManuallyEdited(true);
                                    setSlug(sug);
                                    setErrorMsg('');
                                  }}
                                  className="px-2 py-1 rounded-lg bg-[#F2EFFD] dark:bg-[#231D40] text-[#5B3DF5] dark:text-[#C4B5FD] font-mono hover:opacity-85 cursor-pointer"
                                >
                                  {sug}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <label className="flex items-start gap-2.5 text-xs text-[#4F4B66] dark:text-[#BEB9D4] cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="mt-0.5 accent-[#5B3DF5]"
                      />
                      <span>
                        Acepto los términos, política de privacidad y el tratamiento de datos según la Ley 25.326.
                      </span>
                    </label>

                    {errorMsg && (
                      <p role="alert" className="text-xs text-[#D91A5B] dark:text-[#FB7185] flex items-start gap-1.5">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{errorMsg}</span>
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full min-h-[48px] rounded-2xl tous-btn-pink text-sm font-bold cursor-pointer"
                    >
                      Crear cuenta y verificar
                    </button>
                  </form>
                )}
              </>
            )}

            {step === 'otp' && (
              <form onSubmit={handleOtpSubmit} className="space-y-4">
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-bold text-[#141320] dark:text-white">
                    Verificá tu identidad
                  </h2>
                  <p className="text-xs text-[#6B6782] dark:text-[#9D98B5]">
                    Enviamos un código de 6 dígitos a tu teléfono y correo.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F4F3FA] dark:bg-[#1B1929] flex items-start gap-3">
                  <Smartphone className="w-5 h-5 text-[#5B3DF5] dark:text-[#C4B5FD] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#4F4B66] dark:text-[#CFCBE0] leading-relaxed">
                    Vista previa para{' '}
                    <strong>
                      {mode === 'login'
                        ? matchedAccount?.phone || matchedAccount?.email
                        : `${phone} · ${email}`}
                    </strong>
                    . Ingresá cualquier número de 6 dígitos (ej. <span className="font-mono">123456</span>).
                  </p>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#45415E] dark:text-[#CFCBE0]">
                    Código de verificación (6 dígitos)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F5FB] dark:bg-[#1B1929] border border-[#E2DFEE] dark:border-[#2C2842] text-center font-mono text-xl tracking-[0.35em] outline-none focus:border-[#5B3DF5]"
                  />
                </label>

                {errorMsg && (
                  <p role="alert" className="text-xs text-[#D91A5B]">
                    {errorMsg}
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('form');
                      setErrorMsg('');
                    }}
                    className="min-h-[46px] px-4 rounded-xl bg-[#F2F1F8] dark:bg-[#1F1D2E] text-xs font-semibold cursor-pointer"
                  >
                    Atrás
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[46px] rounded-2xl tous-btn-pink text-sm font-bold cursor-pointer"
                  >
                    Validar código
                  </button>
                </div>
              </form>
            )}

            {step === 'passkey' && (
              <div className="py-4 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl tous-gradient mx-auto flex items-center justify-center text-white shadow-lg shadow-[#5B3DF5]/25">
                  <Fingerprint className="w-8 h-8" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-bold text-[#141320] dark:text-white">
                    Confirmá con passkey
                  </h2>
                  <p className="text-xs text-[#6B6782] dark:text-[#9D98B5] max-w-xs mx-auto leading-relaxed">
                    Tu llave criptográfica vive en tu dispositivo. La biometría nunca sale de tu teléfono.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#F2EFFD] dark:bg-[#201A3B] text-xs text-[#3C2F80] dark:text-[#D5CEFB] inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  Sesión segura preparada para E2EE
                </div>
                <button
                  type="button"
                  onClick={handleFinishAuth}
                  className="w-full min-h-[48px] rounded-2xl tous-btn-pink text-sm font-bold cursor-pointer"
                >
                  {mode === 'login' ? 'Entrar a tousapp' : 'Activar cuenta y entrar'}
                </button>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
