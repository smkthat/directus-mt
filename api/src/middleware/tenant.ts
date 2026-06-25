import { NotAuthenticatedException } from '@directus/errors';

export default function tenant(req, res, next) {
	if (req.accountability) {
		const token = req.token;

		if (token && token.payload) {
			req.accountability.tenant = token.payload.tenant_id ?? null;
		}
	} else {
		// This should not happen if auth middleware runs before
		return next(new NotAuthenticatedException());
	}

	return next();
}
