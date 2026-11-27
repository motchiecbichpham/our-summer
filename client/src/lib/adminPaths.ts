import { type AdminKind } from '../api/admin'

/** The list page each kind is created and edited from, and its editor's paths under it. */
export const ADMIN_BASE: Record<AdminKind, string> = { 'case-studies': '/case-studies', experiments: '/chemistry-lab' }
export const adminNewPath = (kind: AdminKind) => `${ADMIN_BASE[kind]}/new`
export const adminEditPath = (kind: AdminKind, slug: string) => `${ADMIN_BASE[kind]}/${slug}/edit`
