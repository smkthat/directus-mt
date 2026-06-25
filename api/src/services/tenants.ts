import type { AbstractServiceOptions } from '@directus/types';
import { ItemsService } from './items.js';

export class TenantsService extends ItemsService {
	constructor(options: AbstractServiceOptions) {
		super('tenants', options);
	}
}
