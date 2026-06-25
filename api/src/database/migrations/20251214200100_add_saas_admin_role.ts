import type { Knex } from 'knex';
import { randomUUID } from 'crypto';

export async function up(knex: Knex): Promise<void> {
	// Создаем роль "SaaS Administrator"
	await knex('directus_roles').insert({
		id: randomUUID(),
		name: 'SaaS Administrator',
		icon: 'shield_key',
		description: 'Full access to the all clients data',
		ip_access: null,
		enforce_tfa: false,
		admin_access: true,
		app_access: true,
	});
}

export async function down(knex: Knex): Promise<void> {
	await knex('directus_roles').where({ name: 'SaaS Administrator' }).del();
}
