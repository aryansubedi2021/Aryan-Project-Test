import { CandidateDetailClient } from "@/components/candidates/CandidateDetailClient";

export default function CandidateDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return <CandidateDetailClient id={params.id} />;
}
