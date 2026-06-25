import { defineModule } from '@directus/extensions';

export default defineModule({
	id: 'tenants',
	name: 'ТЕНАНТЫ',
	icon: 'business',
	routes: [
		{
			path: '',
			component: () => import('../views/tenants/list.vue'),
		},
		{
			path: 'new',
			component: () => import('../views/tenants/form.vue'),
		},
		{
			path: ':id',
			component: () => import('../views/tenants/form.vue'),
		},
	],
	preRegisterCheck: (user) => {
		// Only show this module to users with admin access (SaaS Administrators)
		return user.admin === true;
	},
});
