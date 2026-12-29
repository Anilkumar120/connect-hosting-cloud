import DashboardClient from '../DashboardClient';
import { requirePortalRole } from '@/lib/auth/require-role';

export default async function CustomerPage() {
  await requirePortalRole(['CUSTOMER']);
  return <DashboardClient />;
}
