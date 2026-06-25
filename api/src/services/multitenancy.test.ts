import { beforeAll, describe, expect, it } from 'vitest';
import { mockAccountability } from '../test-utils/mock-accountability';
import { mockDatabase } from '../test-utils/mock-database';
import { mockSchema } from '../test-utils/mock-schema';
import { UsersService } from './users';
import { RolesService } from './roles';
import { ItemsService } from './items';
import { ForbiddenException } from '@directus/errors';

describe('Multi-Tenancy Security', () => {
	let db;
	let schema;
	const tenant1Id = 'a0a0a0a0-a0a0-a0a0-a0a0-a0a0a0a0a0a1';
	const tenant2Id = 'b0b0b0b0-b0b0-b0b0-b0b0-b0b0b0b0b0b2';

	const tenant1AdminAccountability = mockAccountability({ tenant: tenant1Id, role: 'admin-t1' });
	const tenant1UserAccountability = mockAccountability({ tenant: tenant1Id, role: 'user-t1' });
	const _tenant2AdminAccountability = mockAccountability({ tenant: tenant2Id, role: 'admin-t2' });

	beforeAll(async () => {
		db = await mockDatabase();
		schema = mockSchema(db);

		// Mock users from different tenants
		await db('directus_users').insert([
			{ id: 'saas-admin', email: 'saas@admin.com', role: 'saas-admin-role', tenant_id: null },
			{ id: 'user-t1-admin', email: 'admin@tenant1.com', role: 'admin-t1', tenant_id: tenant1Id },
			{ id: 'user-t1-regular', email: 'user@tenant1.com', role: 'user-t1', tenant_id: tenant1Id },
			{ id: 'user-t2-admin', email: 'admin@tenant2.com', role: 'admin-t2', tenant_id: tenant2Id },
		]);

		// Mock roles from different tenants
		await db('directus_roles').insert([
			{ id: 'admin-t1', name: 'Admin T1', tenant_id: tenant1Id },
			{ id: 'user-t1', name: 'User T1', tenant_id: tenant1Id },
			{ id: 'admin-t2', name: 'Admin T2', tenant_id: tenant2Id },
		]);

		// Mock items from different tenants
		await db('test_items').insert([
			{ id: 1, value: 'item from tenant 1', tenant_id: tenant1Id },
			{ id: 2, value: 'another item from tenant 1', tenant_id: tenant1Id },
			{ id: 3, value: 'item from tenant 2', tenant_id: tenant2Id },
		]);
	});

	it('T017: [US2] UsersService should only return users from the same tenant', async () => {
		const usersService = new UsersService({ knex: db, schema, accountability: tenant1AdminAccountability });
		const users = await usersService.readByQuery({});

		expect(users.length).toBe(2);
		expect(users.every((user) => user.tenant_id === tenant1Id)).toBe(true);
		expect(users.some((user) => user.email === 'admin@tenant2.com')).toBe(false);
	});

	it('T018: [US2] RolesService should not allow managing roles from another tenant', async () => {
		const rolesService = new RolesService({ knex: db, schema, accountability: tenant1AdminAccountability });

		// Tenant 1 admin tries to read Tenant 2 role
		await expect(rolesService.readOne('admin-t2')).rejects.toThrow(ForbiddenException);
	});

	it('T018: [US2] RolesService should scope new roles to the current tenant', async () => {
		const rolesService = new RolesService({ knex: db, schema, accountability: tenant1AdminAccountability });
		const newRoleId = await rolesService.createOne({ name: 'New Role T1' });
		const newRole = await rolesService.readOne(newRoleId, { fields: ['*', 'tenant_id'] });

		expect(newRole.tenant_id).toBe(tenant1Id);
	});

	it('T021: [US3] ItemsService should only return items from the same tenant', async () => {
		const itemsService = new ItemsService('test_items', {
			knex: db,
			schema,
			accountability: tenant1UserAccountability,
		});

		const items = await itemsService.readByQuery({});

		expect(items.length).toBe(2);
		expect(items.every((item) => item.tenant_id === tenant1Id)).toBe(true);
	});

	it('T022: [US3] ItemsService should throw an error when accessing items from another tenant by PK', async () => {
		const itemsService = new ItemsService('test_items', {
			knex: db,
			schema,
			accountability: tenant1UserAccountability,
		});

		// User from tenant 1 tries to read item with pk=3 which belongs to tenant 2
		await expect(itemsService.readOne(3)).rejects.toThrow(ForbiddenException);
	});

	it('T025: [SaaS Admin] SaaS admin should have unrestricted access to all tenants', async () => {
		const saasAdminAccountability = mockAccountability({ role: 'saas-admin-role' }); // No tenant_id

		const itemsService = new ItemsService('test_items', {
			knex: db,
			schema,
			accountability: saasAdminAccountability,
		});

		const allItems = await itemsService.readByQuery({});
		expect(allItems.length).toBe(3); // Should see items from all tenants
	});

	it('T025: [Tenant Admin] Tenant admin access is restricted to their own tenant', async () => {
		const tenant1AdminItemsService = new ItemsService('test_items', {
			knex: db,
			schema,
			accountability: tenant1AdminAccountability,
		});

		// Tenant 1 admin CAN read items from their own tenant
		const tenant1Items = await tenant1AdminItemsService.readByQuery({});
		expect(tenant1Items.length).toBe(2);
		expect(tenant1Items.every((item) => item.tenant_id === tenant1Id)).toBe(true);

		// Tenant 1 admin CANNOT read items from tenant 2
		await expect(tenant1AdminItemsService.readOne(3)).rejects.toThrow(ForbiddenException);
	});
});
