/** Maps database-controlled roles to fixed local application routes. */
export function roleHomePath(role: string): string {
  switch (role) {
    case 'SUPER_ADMIN': return '/super-admin';
    case 'ADMIN': return '/admin';
    case 'SUPPORT_AGENT': return '/support';
    case 'BILLING_STAFF': return '/billing';
    case 'HOSTING_OPERATOR': return '/operations';
    case 'CUSTOMER': return '/customer';
    default: return '/login';
  }
}
