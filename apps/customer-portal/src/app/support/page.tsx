import RolePanelClient from '@/app/auth/RolePanelClient';
import { requirePortalRole } from '@/lib/auth/require-role';

export default async function SupportPage() {
  const user = await requirePortalRole(['SUPPORT_AGENT']);
  return <RolePanelClient title="Support Workspace" roleLabel="SUPPORT AGENT" displayName={user.displayName} description="Support tools limited to the permissions assigned to your support account." features={['Customer support tickets', 'Knowledge base', 'Service status', 'Escalation queue']} />;
}
