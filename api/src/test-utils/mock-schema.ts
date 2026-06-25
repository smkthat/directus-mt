import type { FieldOverview, SchemaOverview } from '@directus/types';

function field(fieldName: string, type: FieldOverview['type'] = 'string'): FieldOverview {
	return {
		field: fieldName,
		type,
		dbType: null,
		defaultValue: null,
		nullable: true,
		generated: false,
		precision: null,
		scale: null,
		special: [],
		note: null,
		validation: null,
		alias: false,
		searchable: true,
	};
}

export function mockSchema(_db?: unknown): SchemaOverview {
	return {
		collections: {
			directus_users: {
				collection: 'directus_users',
				primary: 'id',
				singleton: false,
				sortField: null,
				note: null,
				accountability: 'all',
				fields: {
					id: field('id', 'uuid'),
					email: field('email'),
					role: field('role', 'uuid'),
					tenant_id: field('tenant_id', 'uuid'),
				},
			},
			directus_roles: {
				collection: 'directus_roles',
				primary: 'id',
				singleton: false,
				sortField: null,
				note: null,
				accountability: 'all',
				fields: {
					id: field('id', 'uuid'),
					name: field('name'),
					tenant_id: field('tenant_id', 'uuid'),
				},
			},
			tenants: {
				collection: 'tenants',
				primary: 'id',
				singleton: false,
				sortField: null,
				note: null,
				accountability: 'all',
				fields: {
					id: field('id', 'uuid'),
					name: field('name'),
				},
			},
			test_items: {
				collection: 'test_items',
				primary: 'id',
				singleton: false,
				sortField: null,
				note: null,
				accountability: 'all',
				fields: {
					id: field('id', 'integer'),
					value: field('value'),
					tenant_id: field('tenant_id', 'uuid'),
				},
			},
		},
		relations: [],
	};
}
