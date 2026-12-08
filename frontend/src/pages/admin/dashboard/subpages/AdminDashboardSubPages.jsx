import AdminOverviewKpiSection from '../../../../components/admin/dashboard/AdminOverviewKpiSection';
import AdminQuickActionsSection from '../../../../components/admin/dashboard/AdminQuickActionsSection';

export function AdminOverviewSubPage({ overview }) {
  return <AdminOverviewKpiSection overview={overview} />;
}

export function AdminQuickActionsSubPage({ pendingGrounds, openSupportQueries }) {
  return (
    <AdminQuickActionsSection
      pendingGrounds={pendingGrounds}
      openSupportQueries={openSupportQueries}
    />
  );
}
