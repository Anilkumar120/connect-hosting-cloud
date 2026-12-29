import RolePanelClient from '@/app/auth/RolePanelClient';
import { requirePortalRole } from '@/lib/auth/require-role';

export default async function AdminPage() {
  const user = await requirePortalRole(['ADMIN']);
  return <RolePanelClient title="Administration" roleLabel="ADMIN" displayName={user.displayName} description="Manage the permitted operational areas assigned to your staff role." features={['Customer account support', 'Hosting service operations', 'Assigned staff tools', 'Operational reports']} />;
}
