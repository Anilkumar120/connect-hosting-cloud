import RolePanelClient from '@/app/auth/RolePanelClient';
import { requirePortalRole } from '@/lib/auth/require-role';

export default async function SuperAdminPage() {
  const user = await requirePortalRole(['SUPER_ADMIN']);
  return <RolePanelClient title="Super Admin Control Center" roleLabel="SUPER ADMIN · FULL PLATFORM ROLE" displayName={user.displayName} description="The highest-privilege platform workspace. Sensitive actions will require additional confirmation, MFA and audit logging before they are enabled." features={['Global platform settings', 'Admin and staff access control', 'Hosting nodes and infrastructure', 'Security, audit and system health', 'Billing and service configuration', 'Backup and disaster recovery']} />;
}
