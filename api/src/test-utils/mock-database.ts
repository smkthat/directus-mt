import { createMockKnex, setupSystemCollectionMocks } from './knex.js';

export async function mockDatabase() {
	const { db, tracker } = createMockKnex();

	Object.defineProperty(db.client, 'constructor', {
		value: { name: 'Client_PG' },
		configurable: true,
	});

	setupSystemCollectionMocks(tracker);

	for (const collection of ['tenants', 'test_items']) {
		tracker.on.select(collection).response([]);
		tracker.on.insert(collection).response([]);
		tracker.on.update(collection).response([]);
		tracker.on.delete(collection).response([]);
	}

	return db;
}
