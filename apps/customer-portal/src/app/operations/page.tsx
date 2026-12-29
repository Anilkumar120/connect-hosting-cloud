import RolePanelClient from '@/app/auth/RolePanelClient';
import { requirePortalRole } from '@/lib/auth/require-role';

export default async function OperationsPage() {
  const user = await requirePortalRole(['HOSTING_OPERATOR']);
  return <RolePanelClient title="Hosting Operations" roleLabel="HOSTING OPERATOR" displayName={user.displayName} description="Infrastructure operations are restricted to the assigned hosting operator role." features={['Assigned hosting nodes', 'Service health checks', 'Provisioning queue', 'Resource usage and alerts']} />;
}
