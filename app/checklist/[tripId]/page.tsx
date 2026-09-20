import { ChecklistView } from "@/components/checklist/checklist-view";

/**
 * Checklist for a single trip.
 *
 * The page itself is a thin server shell; all data comes from the local
 * store on the client, since trips live in IndexedDB rather than on a server.
 */
export default async function ChecklistPage({
  params,
}: {
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = await params;
  return <ChecklistView tripId={tripId} />;
}
