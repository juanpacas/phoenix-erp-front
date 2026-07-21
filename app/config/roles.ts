export const ROLES = {
  COORDINADOR_SOPORTE: 1,
  COMERCIAL: 2,
  FACTURACION: 3,
  OPERATIVO_ANALISIS: 4,
  OPERATIVO_MANTENIMIENTO: 5,
  ADMIN_EMPRESA: 6,
} as const;

export type RolId = typeof ROLES[keyof typeof ROLES];