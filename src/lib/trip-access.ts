export function canEditOwnedTrip(sessionUserId: string | null | undefined, tripUserId: string | null | undefined) {
  return Boolean(sessionUserId && tripUserId && sessionUserId === tripUserId);
}

export function canMutateWithSharePermission(permission: "read" | "edit" | null | undefined) {
  return permission === "edit";
}

export function canManageTripSharing(sessionUserId: string | null | undefined, tripUserId: string | null | undefined) {
  return canEditOwnedTrip(sessionUserId, tripUserId);
}

/** Permission for a newly created share link. Links created with an edit-token
 * (anonymous owner) proof are read-only for now: the edit link already grants
 * full trip editing, so an edit-permission share link would add no capability
 * for the owner while widening what a leaked link can do. Logged-in owners
 * may still create edit-permission links. */
export function resolveShareLinkPermission(requested: string | null | undefined, viaEditToken: boolean): "read" | "edit" {
  if (viaEditToken) return "read";
  return requested === "edit" ? "edit" : "read";
}

export function createdTripDestination({ tripId, editToken, userId }: { tripId: string; editToken: string; userId?: string | null }) {
  const path = userId ? `/my-trips/${tripId}` : `/trips/${editToken}`;
  const notice = userId ? "내 트립에 저장했어요." : "비공개 트립을 만들었어요.";
  return `${path}?notice=${encodeURIComponent(notice)}`;
}
