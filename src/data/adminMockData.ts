import {
  AdminAuditEntry,
  AdminGlobalSettings,
  BusinessPlanId,
  ModerationReport,
  PlanBillingRecord,
  RevenueSeriesPoint,
  VerificationRequest,
} from '../types';

export const ADMIN_OPERATOR_EMAIL = 'rydermichel@gmail.com';
export const ADMIN_OPERATOR_NAME = 'Administración tousapp';

export const INITIAL_BUSINESS_PLANS: Record<string, BusinessPlanId> = {
  'biz-fuego-grano': 'negocio',
  'biz-sur-textil': 'pro',
  'biz-navaja-norte': 'pro',
  'biz-obrador-rio': 'inicial',
  'biz-barro-sur': 'inicial',
  'biz-plomeria-almagro': 'pro',
  'biz-pintores-sur': 'negocio',
};

export const INITIAL_VERIFICATION_REQUESTS: VerificationRequest[] = [
  {
    id: 'VER-308',
    businessId: 'biz-barro-sur',
    businessName: 'Barro Sur Cerámica',
    ownerName: 'Valentina Gómez',
    cuitOrDni: '27-38492014-6',
    city: 'Córdoba',
    submittedAt: 'Hoy · 10:42',
    status: 'Pendiente',
    docsChecked: {
      identity: true,
      taxProof: true,
      aliasOwnership: false,
    },
    reviewerNote: 'Falta validar captura de titularidad de alias barrosur.ceramica.',
  },
  {
    id: 'VER-304',
    businessId: 'biz-plomeria-almagro',
    businessName: 'Plomería Almagro',
    ownerName: 'Diego Pereyra',
    cuitOrDni: '20-31948271-5',
    city: 'CABA',
    submittedAt: '23 dic · 16:15',
    status: 'Aprobada',
    docsChecked: {
      identity: true,
      taxProof: true,
      aliasOwnership: true,
    },
    reviewerNote: 'Matrícula y CVU confirmados con el titular.',
  },
  {
    id: 'VER-301',
    businessId: 'biz-pintores-sur',
    businessName: 'Pintores del Sur',
    ownerName: 'Esteban Navarro',
    cuitOrDni: '20-29481023-1',
    city: 'CABA',
    submittedAt: '21 dic · 11:20',
    status: 'Aprobada',
    docsChecked: {
      identity: true,
      taxProof: true,
      aliasOwnership: true,
    },
    reviewerNote: 'Constancia de monotributo vigente y cuenta Galicia verificada.',
  },
];

export const INITIAL_MODERATION_REPORTS: ModerationReport[] = [
  {
    id: 'REP-912',
    businessId: 'biz-sur-textil',
    businessName: 'Sur Textil',
    reporterName: 'Tomás Ferreyra',
    reason: 'Cambio reciente de alias de cobro',
    detail:
      'El cliente notó una alerta al ir a señar un buzo porque el alias fue modificado en las últimas 48 h. Solicita confirmación manual antes de transferir.',
    createdAt: 'Hoy · 13:18',
    severity: 'Alta',
    status: 'Abierta',
  },
  {
    id: 'REP-909',
    businessId: 'biz-obrador-rio',
    businessName: 'Obrador Río',
    reporterName: 'Julieta Benítez',
    reason: 'Horario desactualizado',
    detail:
      'La ficha indica apertura desde las 08:30 pero el local abrió a las 09:15 el sábado pasado.',
    createdAt: '27 dic · 17:40',
    severity: 'Media',
    status: 'En revisión',
  },
  {
    id: 'REP-903',
    businessId: 'biz-navaja-norte',
    businessName: 'Navaja Norte Barbería',
    reporterName: 'Santiago Ruiz',
    reason: 'Consulta por seña duplicada',
    detail:
      'El cliente informó haber tocado dos veces "Ya transferí". Se verificó un único comprobante y se aclaró en el chat.',
    createdAt: '24 dic · 12:05',
    severity: 'Baja',
    status: 'Resuelta',
    resolutionNote: 'Sin cobro duplicado; se cerró el aviso sin sanción.',
  },
];

export const INITIAL_BILLING_RECORDS: PlanBillingRecord[] = [
  {
    id: 'FAC-1482',
    businessId: 'biz-barro-sur',
    businessName: 'Barro Sur Cerámica',
    kind: 'Plan mensual',
    description: 'Upgrade solicitado: Inicial → Pro',
    amount: 10000,
    planId: 'pro',
    paymentRef: 'MP-88294012',
    submittedAt: 'Hoy · 11:05',
    status: 'Pendiente',
  },
  {
    id: 'FAC-1481',
    businessId: 'biz-plomeria-almagro',
    businessName: 'Plomería Almagro',
    kind: 'Destacado',
    description: 'Destacado servicio "Destapación de cocina o baño" · 7 días (Pro)',
    amount: 2800,
    featuredDays: 7,
    paymentRef: 'GAL-4910283',
    submittedAt: 'Hoy · 09:30',
    status: 'Pendiente',
  },
  {
    id: 'FAC-1476',
    businessId: 'biz-fuego-grano',
    businessName: 'Fuego y Grano Café',
    kind: 'Plan mensual',
    description: 'Renovación mensual Plan Negocio',
    amount: 25000,
    planId: 'negocio',
    paymentRef: 'MP-77120491',
    submittedAt: '26 dic · 14:22',
    status: 'Aprobado',
  },
  {
    id: 'FAC-1474',
    businessId: 'biz-pintores-sur',
    businessName: 'Pintores del Sur',
    kind: 'Destacado',
    description: 'Destacado "Pintura de ambiente completo" · 15 días (Negocio)',
    amount: 5250,
    featuredDays: 15,
    paymentRef: 'GAL-4892104',
    submittedAt: '25 dic · 10:12',
    status: 'Aprobado',
  },
  {
    id: 'FAC-1469',
    businessId: 'biz-sur-textil',
    businessName: 'Sur Textil',
    kind: 'Plan mensual',
    description: 'Renovación mensual Plan Pro',
    amount: 10000,
    planId: 'pro',
    paymentRef: 'UAL-3910482',
    submittedAt: '20 dic · 16:45',
    status: 'Aprobado',
  },
];

export const INITIAL_ADMIN_SETTINGS: AdminGlobalSettings = {
  allowFeaturedCampaigns: true,
  allowServerAutoReplies: true,
  defaultServiceWarrantyDays: 30,
  aliasAlertHours: 48,
};

export const INITIAL_AUDIT_LOG: AdminAuditEntry[] = [
  {
    id: 'AUD-512',
    timestamp: '28 dic · 09:40',
    operatorEmail: ADMIN_OPERATOR_EMAIL,
    action: 'Revisión iniciada',
    entity: 'Obrador Río',
    detail: 'Se marcó el reporte REP-909 en revisión para confirmar horario de sábado.',
  },
  {
    id: 'AUD-511',
    timestamp: '26 dic · 14:25',
    operatorEmail: ADMIN_OPERATOR_EMAIL,
    action: 'Pago aprobado',
    entity: 'Fuego y Grano Café',
    detail: 'Se verificó transferencia MP-77120491 y se renovó Plan Negocio ($ 25.000).',
  },
  {
    id: 'AUD-510',
    timestamp: '23 dic · 16:18',
    operatorEmail: ADMIN_OPERATOR_EMAIL,
    action: 'Verificación aprobada',
    entity: 'Plomería Almagro',
    detail: 'Se validaron identidad, constancia fiscal y titularidad de alias.',
  },
];

export const REVENUE_SERIES: RevenueSeriesPoint[] = [
  { month: 'Jul', plansArs: 55000, featuredArs: 12000, activeBusinesses: 4 },
  { month: 'Ago', plansArs: 65000, featuredArs: 15500, activeBusinesses: 5 },
  { month: 'Sep', plansArs: 75000, featuredArs: 18400, activeBusinesses: 5 },
  { month: 'Oct', plansArs: 80000, featuredArs: 21200, activeBusinesses: 6 },
  { month: 'Nov', plansArs: 90000, featuredArs: 24900, activeBusinesses: 6 },
  { month: 'Dic', plansArs: 100000, featuredArs: 28600, activeBusinesses: 7 },
];

export function exportAdminBillingCsv(records: PlanBillingRecord[]) {
  const header = ['ID', 'Fecha', 'Comercio', 'Concepto', 'Detalle', 'Referencia', 'Monto ARS', 'Estado'];
  const rows = records.map((r) => [
    r.id,
    r.submittedAt,
    `"${r.businessName.replace(/"/g, '""')}"`,
    r.kind,
    `"${r.description.replace(/"/g, '""')}"`,
    r.paymentRef,
    String(r.amount),
    r.status,
  ]);
  const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'tousapp-admin-facturacion.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAuditLogCsv(entries: AdminAuditEntry[]) {
  const header = ['ID', 'Fecha', 'Operador', 'Acción', 'Entidad', 'Detalle'];
  const rows = entries.map((e) => [
    e.id,
    e.timestamp,
    e.operatorEmail,
    `"${e.action.replace(/"/g, '""')}"`,
    `"${e.entity.replace(/"/g, '""')}"`,
    `"${e.detail.replace(/"/g, '""')}"`,
  ]);
  const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'tousapp-admin-auditoria.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
