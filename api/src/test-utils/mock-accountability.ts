import type { Accountability } from '@directus/types';

type MultiTenantAccountability = Accountability & {
	tenant?: string | null;
};

export function mockAccountability(overrides: Partial<MultiTenantAccountability> = {}): MultiTenantAccountability {
	return {
		role: overrides.role ?? null,
		roles: overrides.role ? [overrides.role] : [],
		user: overrides.user ?? null,
		admin: overrides.admin ?? false,
		app: overrides.app ?? false,
		ip: overrides.ip ?? null,
		userAgent: overrides.userAgent,
		origin: overrides.origin,
		session: overrides.session,
		tenant: overrides.tenant ?? null,
	};
}
