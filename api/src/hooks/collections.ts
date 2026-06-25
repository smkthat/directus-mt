import { FieldsService } from '../services/fields.js';

export default ({ action }) => {
	action('collections.create', async (meta, { database: knex, schema }) => {
		const { collection, system } = meta.payload;

		if (system === true) {
			return;
		}

		const fieldsService = new FieldsService({ knex, schema });

		const fieldData = {
			collection: collection,
			field: 'tenant_id',
			type: 'uuid',
			interface: 'select-dropdown-m2o',
			options: {
				template: '{{name}}',
			},
			display: 'related-values',
			meta: {
				sort: 1,
				hidden: true,
				readonly: true,
				special: ['m2o'],
				interface: 'select-dropdown-m2o',
				options: {
					template: '{{name}}',
				},
				display: 'related-values',
				collection: collection,
				field: 'tenant_id',
				type: 'uuid',
			},
			schema: {
				name: 'tenant_id',
				table: collection,
				foreign_key_table: 'tenants',
				foreign_key_column: 'id',
				on_update: 'NO ACTION',
				on_delete: 'CASCADE',
			},
		};

		await fieldsService.createField(collection, fieldData);
	});
};
