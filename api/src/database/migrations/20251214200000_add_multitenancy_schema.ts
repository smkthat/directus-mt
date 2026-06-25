import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
	// Создаем коллекцию 'tenants'
	await knex.schema.createTable('tenants', (table) => {
		table.uuid('id').primary();
		table.string('name').notNullable().unique();
		table.string('status').notNullable().defaultTo('active');
		table.uuid('owner').references('id').inTable('directus_users').onDelete('SET NULL');
		table.timestamp('created_on').defaultTo(knex.fn.now());
		table.integer('max_users').nullable();
		table.integer('storage_quota_gb').nullable();
	});

	// Добавляем поле 'tenant_id' в 'directus_users'
	await knex.schema.alterTable('directus_users', (table) => {
		table.uuid('tenant_id').references('id').inTable('tenants').onDelete('CASCADE');
	});

	// Добавляем поле 'tenant_id' в 'directus_files'
	await knex.schema.alterTable('directus_files', (table) => {
		table.uuid('tenant_id').references('id').inTable('tenants').onDelete('CASCADE');
	});
}

export async function down(knex: Knex): Promise<void> {
	// Откатываем изменения для 'directus_files'
	await knex.schema.alterTable('directus_files', (table) => {
		table.dropColumn('tenant_id');
	});

	// Откатываем изменения для 'directus_users'
	await knex.schema.alterTable('directus_users', (table) => {
		table.dropColumn('tenant_id');
	});

	// Удаляем коллекцию 'tenants'
	await knex.schema.dropTable('tenants');
}
