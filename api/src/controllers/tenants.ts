import { respond } from '../middleware/respond.js';
import sanitizeQuery from '../middleware/sanitize-query.js';
import { ItemsService } from '../services/items.js';
import asyncHandler from '../utils/async-handler.js';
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
	sanitizeQuery,
	asyncHandler(async (req, res, next) => {
		const service = new ItemsService('tenants', { schema: req.schema, accountability: req.accountability });
		const result = await service.readByQuery(req.sanitizedQuery);
		res.locals.payload = { data: result };
		return next();
	}),
	respond,
);

router.post(
	'/',
	sanitizeQuery,
	asyncHandler(async (req, res, next) => {
		const service = new ItemsService('tenants', { schema: req.schema, accountability: req.accountability });
		const result = await service.createOne(req.body);
		res.locals.payload = { data: result };
		return next();
	}),
	respond,
);

router.get(
	'/:pk',
	sanitizeQuery,
	asyncHandler(async (req, res, next) => {
		const service = new ItemsService('tenants', { schema: req.schema, accountability: req.accountability });
		const result = await service.readOne(req.params.pk, req.sanitizedQuery);
		res.locals.payload = { data: result };
		return next();
	}),
	respond,
);

router.patch(
	'/:pk',
	sanitizeQuery,
	asyncHandler(async (req, res, next) => {
		const service = new ItemsService('tenants', { schema: req.schema, accountability: req.accountability });
		const result = await service.updateOne(req.params.pk, req.body);
		res.locals.payload = { data: result };
		return next();
	}),
	respond,
);

router.delete(
	'/:pk',
	asyncHandler(async (req, res, next) => {
		// This maps to the soft-delete logic defined in the spec
		const service = new ItemsService('tenants', { schema: req.schema, accountability: req.accountability });
		await service.updateOne(req.params.pk, { status: 'inactive' });
		res.status(204);
		return next();
	}),
	respond,
);

export default router;
