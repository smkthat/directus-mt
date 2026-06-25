import type { Knex } from 'knex';
import { useLogger } from '../../logger/index.js';

export async function up(knex: Knex): Promise<void> {
	const logger = useLogger();
	// Эта миграция присваивает tenant_id существующим данным, у которых его нет.
	// Логика: найти первого созданного клиента и назначить его всем "бесхозным" записям.

	// 1. Найти первого клиента.
	const firstTenant = await knex('tenants').orderBy('created_on', 'asc').first();

	if (!firstTenant) {
		logger.warn(
			`[MIGRATION-WARNING] No tenants found. Skipping assignment of tenant_id to existing data. If you have existing data, create a tenant first and re-run this migration.`
		);

		return;
	}

	const defaultTenantId = firstTenant.id;

	logger.info(`[MIGRATION-INFO] Found default tenant with ID: ${defaultTenantId}. Assigning to orphan data...`);

	// 2. Обновить системные коллекции
	await knex('directus_users').whereNull('tenant_id').update({ tenant_id: defaultTenantId });
	await knex('directus_files').whereNull('tenant_id').update({ tenant_id: defaultTenantId });

	// 3. Обновить пользовательские коллекции
	const collections = await knex('directus_collections').where('system', false).select('collection');

	for (const { collection } of collections) {
		const hasTenantIdColumn = await knex.schema.hasColumn(collection, 'tenant_id');

		if (hasTenantIdColumn) {
			logger.info(`[MIGRATION-INFO] Updating collection "${collection}" with default tenant ID...`);
			await knex(collection).whereNull('tenant_id').update({ tenant_id: defaultTenantId });
		}
	}

	logger.info('[MIGRATION-INFO] Data migration for tenant assignment completed.');
}

export async function down(_knex: Knex): Promise<void> {
	const logger = useLogger();

	// Эту миграцию данных нельзя просто откатить, так как это может нарушить целостность данных,
	// если приложение уже полагается на наличие tenant_id.
	// Если требуется откат, необходимо выполнить его вручную с учетом бизнес-логики.
	logger.warn(
		`[MIGRATION-WARNING] Down-migration for 'assign_tenant_to_existing_data' is not implemented and is intentionally left empty. Reverting this data migration is a destructive action that should be handled manually.`
	);
}