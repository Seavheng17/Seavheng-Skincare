/**
 * Who can do what in the dashboard. EDIT PERMISSIONS to change a role: the menu, the pages and
 * every change made in StoreContext read from this list.
 *
 * This is a demonstration. There is no password, and rules that run only in the browser are NOT
 * security: a server must check the same permissions before the dashboard is used for real.
 */
export const ROLES = ['owner', 'manager', 'staff'];

const STAFF = ['today', 'orders', 'products', 'reviews'];
const MANAGER = [...STAFF, 'sales', 'coupons', 'sets', 'settings'];

export const PERMISSIONS = {
  staff: STAFF,
  manager: MANAGER,
  owner: [...MANAGER, 'team', 'reset'],
};

/** Pages in menu order. Each one needs the permission of the same name. */
export const SECTIONS = ['today', 'orders', 'products', 'reviews', 'sales', 'coupons', 'sets', 'settings', 'team'];

export const can = (role, permission) => Object.hasOwn(PERMISSIONS, role ?? '') && PERMISSIONS[role].includes(permission);

export const sectionsFor = (role) => SECTIONS.filter((s) => can(role, s));

/** Sign-in names look like this. They are not email addresses, so no personal address is stored. */
export const SIGN_IN_ENDING = '@sbek.demo';

/** One unnamed place per role to start with; `id` is the sign-in name. The owner adds real people on the Team page. */
export const FIRST_TEAM = ROLES.map((role) => ({ id: role, role, name: '' }));
