import { AdminPage, type AdminSearchParams } from "../dashboard";

export default function FeedbackPage({ searchParams }: { searchParams: AdminSearchParams }) {
  return <AdminPage section="Feedback" searchParams={searchParams} />;
}
