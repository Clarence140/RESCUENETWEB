import { AdminPage, type AdminSearchParams } from "./dashboard";

export default function OverviewPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return <AdminPage section="Overview" searchParams={searchParams} />;
}
