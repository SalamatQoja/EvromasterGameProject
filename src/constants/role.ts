export const ROLES = {
    SUPERADMIN: 'superadmin',
    STORE_ADMIN: 'store_admin',
    SELLER: 'seller',
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];
