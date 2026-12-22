import { AdminPage, type AdminSearchParams } from "../dashboard";

export default function CallFeedbackPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return <AdminPage section="Call feedback" searchParams={searchParams} />;
}
