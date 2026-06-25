import { asyncErrorHandler } from '../middleware/async-error-handler.js';
import { permissions } from '../middleware/permissions.js';
import { respond } from '../middleware/respond.js';
import { sanitizeQuery } from '../middleware/sanitize-query.js';
import { validate } from '../middleware/validate.js';
import { ItemsService } from '../services/items.js';
import { Action } from '@directus/constants';
import { ForbiddenException } from '@directus/errors';
import { Router } from 'express';

const router = Router();

// Middleware to ensure only SaaS Admins can access tenant management
const saasAdminOnly = (req, res, next) => {
	if (req.accountability.admin !== true) {
		return next(new ForbiddenException());
	}

	next();
};

router.use(saasAdminOnly);

router.get(
	'/',
	permissions('tenants', Action.READ),
	validate,
	sanitizeQuery,
	asyncErrorHandler(async (req, res, next) => {
		const service = new ItemsService('tenants', { schema: req.schema, accountability: req.accountability });
		const result = await service.readByQuery(req.sanitizedQuery);
		res.locals.payload = { data: result };
		return next();
	}),
	respond,
);

router.post(
	'/',
	permissions('tenants', Action.CREATE),
	validate,
	sanitizeQuery,
	asyncErrorHandler(async (req, res, next) => {
		const service = new ItemsService('tenants', { schema: req.schema, accountability: req.accountability });
		const result = await service.createOne(req.body);
		res.locals.payload = { data: result };
		return next();
	}),
	respond,
);

router.get(
	'/:pk',
	permissions('tenants', Action.READ),
	validate,
	sanitizeQuery,
	asyncErrorHandler(async (req, res, next) => {
		const service = new ItemsService('tenants', { schema: req.schema, accountability: req.accountability });
		const result = await service.readOne(req.params.pk, req.sanitizedQuery);
		res.locals.payload = { data: result };
		return next();
	}),
	respond,
);

router.patch(
	'/:pk',
	permissions('tenants', Action.UPDATE),
	validate,
	sanitizeQuery,
	asyncErrorHandler(async (req, res, next) => {
		const service = new ItemsService('tenants', { schema: req.schema, accountability: req.accountability });
		const result = await service.updateOne(req.params.pk, req.body);
		res.locals.payload = { data: result };
		return next();
	}),
	respond,
);

router.delete(
	'/:pk',
	permissions('tenants', Action.DELETE),
	validate,
	asyncErrorHandler(async (req, res, next) => {
		// This maps to the soft-delete logic defined in the spec
		const service = new ItemsService('tenants', { schema: req.schema, accountability: req.accountability });
		await service.updateOne(req.params.pk, { status: 'inactive' });
		res.status(204);
		return next();
	}),
	respond,
);

export default router;
