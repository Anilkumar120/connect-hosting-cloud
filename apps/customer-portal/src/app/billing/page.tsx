import RolePanelClient from '@/app/auth/RolePanelClient';
import { requirePortalRole } from '@/lib/auth/require-role';

export default async function BillingPage() {
  const user = await requirePortalRole(['BILLING_STAFF']);
  return <RolePanelClient title="Billing Workspace" roleLabel="BILLING STAFF" displayName={user.displayName} description="Billing access is separated from hosting infrastructure and customer authentication controls." features={['Invoices and payments', 'Renewals', 'Refund review', 'Tax and billing reports']} />;
}
