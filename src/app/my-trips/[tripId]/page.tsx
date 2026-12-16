import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { ReadOnlyAccessBanner } from "@/components/trip/read-only-access-banner";
import { TaskList } from "@/components/trip/task-list";
import { TripChecklistReadOnly } from "@/components/trip/trip-checklist-read-only";
import { TripCostDisclosure } from "@/components/trip/trip-cost-disclosure";
import { TripBudgetWorkspace } from "@/components/trip/trip-budget-workspace";
import { TripCompanions } from "@/components/trip/trip-companions";
import { TripDashboard } from "@/components/trip/trip-dashboard";
import { TripDecisionReadOnly } from "@/components/trip/trip-decision-read-only";
import { TripDecisionWorkspace } from "@/components/trip/trip-decision-workspace";
import { TripIdentityEditor } from "@/components/trip/trip-identity-editor";
import { TripManagementMenu } from "@/components/trip/trip-management-menu";
import { TripSummaryHeader } from "@/components/trip/trip-summary-header";
import { TripWorkspaceNav } from "@/components/trip/trip-workspace-nav";
import { getTripWorkspaceView, isTripDecisionView } from "@/lib/trip-workspace";
import { getResort } from "@/data/resorts";
import { tripSeasonFor } from "@/lib/season-fallback";
import { getSession } from "@/lib/session";
import { getTripTeamPermission, listTripMemberships } from "@/lib/trip-collaboration";
import { getTripById, getTripDisplayName, listTripShareLinks } from "@/lib/trip-store";
import { withCurrentCost } from "@/lib/trip-current-cost";
import { summarizeTripCost } from "@/lib/trip-cost-summary";
import { getRentalOptionsForResort } from "@/lib/pricing";
import { getNearbyLodgingsForResort } from "@/data/resort-map";

export const metadata: Metadata = {
  title: "내 트립 상세 | 설레일",
  robots: {
    index: false,
    follow: false
  }
};

export default async function MyTripDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ tripId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session?.user?.id) redirect("/login?callbackUrl=/my-trips");

  const { tripId } = await params;
  const query = await searchParams;
  const shareToken = Array.isArray(query.share) ? query.share[0] : query.share;
  const sharePermission = (Array.isArray(query.sharePermission) ? query.sharePermission[0] : query.sharePermission) === "edit" ? "edit" : "read";
  const activeView = getTripWorkspaceView(query.view);
  const trip = await getTripById(tripId);

  if (!trip) notFound();
  const isOwner = trip.userId === session.user.id;
  const collaborationPermission = !isOwner && trip.teamId ? await getTripTeamPermission(trip.teamId, session.user.id) : null;
  if (!isOwner && !collaborationPermission) notFound();
  const canEdit = isOwner || collaborationPermission === "edit";
  const [shareLinks, members] = await Promise.all([
    isOwner ? listTripShareLinks(trip.id) : Promise.resolve([]),
    trip.teamId ? listTripMemberships(trip.teamId) : Promise.resolve([])
  ]);

  const resort = getResort(trip.resortId);
  const rentalGroups = getRentalOptionsForResort(trip.resortId);
  const lodgingOptions = getNearbyLodgingsForResort(trip.resortId);
  const rentalOptions = rentalGroups.flatMap(({ shop, options }) => options.filter(option => option.itemType !== "lift_ticket" && option.itemType !== "lift_equipment_package").map(option => ({ value: option.id, label: `${shop.name} · ${option.label}` })));
  const shareUrl = shareToken ? `/share/${shareToken}` : undefined;
  const costSummary = summarizeTripCost(trip);

  return (
    <main className="min-h-[calc(100svh-4rem)] py-3 sm:py-4 lg:py-0">
      <TripWorkspaceNav costSummary={costSummary} basePath={`/my-trips/${trip.id}`} activeView={activeView} tasks={trip.tasks} backHref="/my-trips">
        <div className="space-y-4">
          {!canEdit ? <ReadOnlyAccessBanner compact={activeView !== "overview"} /> : null}
          {activeView === "overview" ? <TripSummaryHeader
            resortId={trip.resortId}
            resortName={trip.resortNameSnapshot}
            startDate={trip.visitDate}
            endDate={trip.endDate}
            peopleCount={trip.peopleCount}
            badges={<><StatusBadge tone="good">{tripSeasonFor(trip.visitDate, trip.season)}</StatusBadge><StatusBadge>{trip.status === "planning" ? "계획중" : trip.status === "completed" ? "완료" : trip.status}</StatusBadge>{!isOwner ? <StatusBadge>{collaborationPermission === "edit" ? "초대됨 · 편집" : "초대됨 · 보기"}</StatusBadge> : null}</>}
            title={<TripIdentityEditor tripId={trip.id} name={getTripDisplayName(trip)} canEdit={canEdit} />}
            actions={isOwner ? <TripManagementMenu trip={trip} shareUrl={shareUrl} sharePermission={sharePermission} shareLinks={shareLinks} members={members} canManageTrip canManageSharing allowAccountInvites /> : undefined}
            companions={members.some(member => member.confirm && member.userId !== session.user.id) ? <div className="border-t px-4 py-3 sm:px-6"><TripCompanions members={members} currentUserId={session.user.id} /></div> : null}
          /> : null}
          {activeView === "overview" ? <TripDashboard trip={trip} basePath={`/my-trips/${trip.id}`} canEdit={canEdit} costWarning={costSummary?.costWarning ?? null} /> : null}
              {isTripDecisionView(activeView) ? (canEdit ? <TripDecisionWorkspace view={activeView} trip={trip} rentalGroups={rentalGroups} lodgingOptions={lodgingOptions} liftUrl={resort?.liftTicketUrl} shuttleUrl={resort?.shuttleUrl} lodgingSearchUrl={resort?.lodgingUrl} canEdit /> : <TripDecisionReadOnly view={activeView} trip={trip} rentalGroups={rentalGroups} />) : null}
              {activeView === "checklist" ? (canEdit ? <TaskList tasks={trip.tasks} tripId={trip.id} basePath={`/my-trips/${trip.id}`} /> : <TripChecklistReadOnly tasks={trip.tasks} />) : null}
              {activeView === "budget" ? (canEdit ? <TripBudgetWorkspace trip={withCurrentCost(trip)} basePath={`/my-trips/${trip.id}`} rentalOptions={rentalOptions} /> : <TripCostDisclosure trip={trip} />) : null}
        </div>
      </TripWorkspaceNav>
    </main>
  );
}
