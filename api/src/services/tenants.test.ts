import { beforeAll, describe, expect, it } from 'vitest';
import { mockAccountability } from '../test-utils/mock-accountability';
import { mockDatabase } from '../test-utils/mock-database';
import { mockSchema } from '../test-utils/mock-schema';
import { TenantsService } from './tenants';

describe('TenantsService', () => {
	let service;
	let db;
	let schema;

	const saasAdminAccountability = mockAccountability({ admin: true });
	const regularUserAccountability = mockAccountability({ role: 'some-role-uuid', admin: false });

	beforeAll(async () => {
		db = await mockDatabase();
		schema = mockSchema(db);
	});

	it('T010: [US1] GET /tenants - should throw ForbiddenException for non-admin users', async () => {
		service = new TenantsService({ knex: db, schema, accountability: regularUserAccountability });
		await expect(service.readByQuery({})).rejects.toThrow("You don't have permission to access this.");
	});

	it('T010: [US1] GET /tenants - should return tenants for SaaS admin', async () => {
		service = new TenantsService({ knex: db, schema, accountability: saasAdminAccountability });
		// Assuming tenants exist in the mock database
		const tenants = await service.readByQuery({});
		expect(tenants.length).toBeGreaterThan(0);
	});

	it('T011: [US1] POST /tenants - should create a new tenant', async () => {
		service = new TenantsService({ knex: db, schema, accountability: saasAdminAccountability });

		const newTenant = {
			name: 'Test Tenant Inc.',
		};

		const tenantId = await service.createOne(newTenant);
		const tenant = await service.readOne(tenantId);
		expect(tenant.name).toBe('Test Tenant Inc.');
	});
});
