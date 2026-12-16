"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Link2, MailPlus, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { createShareLinkSafeAction, inviteTripMemberSafeAction, removeTripMemberAction, revokeShareLinkAction, updateTripMemberAction } from "@/app/actions";
import { showActionResult } from "@/components/action-result-toast";
import { ShareLinkBox } from "@/components/share-link-box";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { TripMembership } from "@/lib/trip-collaboration";
import type { TripShareLinkRecord } from "@/lib/trip-store";

export function SharingManagement({ tripId, editToken, shareUrl, sharePermission, links, members, allowAccountInvites, allowEditShare = true }: { tripId: string; editToken?: string; shareUrl?: string; sharePermission: "read" | "edit"; links: TripShareLinkRecord[]; members: TripMembership[]; allowAccountInvites: boolean; allowEditShare?: boolean }) {
  const router = useRouter();
  const [latestShare, setLatestShare] = useState(shareUrl ? { path: shareUrl, permission: sharePermission } : null);
  const [latestInviteUrl, setLatestInviteUrl] = useState<string | null>(null);
  const activeLinks = links.filter(link => !link.revokedAt);
  async function run(action: (data: FormData) => Promise<Parameters<typeof showActionResult>[0]>, formData: FormData) {
    const result = await action(formData); showActionResult(result); if (result.ok) router.refresh();
  }
  return <div className="space-y-7">
    <section className="space-y-3">
      <div className="flex items-start gap-3"><span className="text-muted-foreground"><Link2 className="h-4 w-4" /></span><div><h3 className="font-semibold">링크가 있는 사용자</h3><p className="mt-1 text-xs text-muted-foreground">로그인 없이 링크별 권한으로 접근합니다.</p></div></div>
      {latestShare ? <ShareLinkBox sharePath={latestShare.path} permission={latestShare.permission} /> : null}
      <form action={async data => { const result = await createShareLinkSafeAction(data); showActionResult(result); if (result.ok && result.data) { setLatestShare({ path: result.data.sharePath, permission: result.data.permission }); router.refresh(); } }} className="grid gap-3 sm:grid-cols-[1fr_auto]"><AccessFields tripId={tripId} editToken={editToken} /><Select name="permission" defaultValue="read"><SelectTrigger aria-label="새 링크 권한"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="read">보기만 가능</SelectItem>{allowEditShare ? <SelectItem value="edit">편집 가능</SelectItem> : null}</SelectContent></Select><SubmitButton variant="secondary" pendingText="링크 생성 중…"><Link2 className="h-4 w-4" /> 새 링크</SubmitButton></form>
      {allowEditShare ? null : <p className="text-xs text-muted-foreground">익명 트립에서는 보기 전용 링크만 만들 수 있어요.</p>}
      <div className="divide-y rounded-xl border">
        {activeLinks.length ? activeLinks.map(link => <div key={link.id} className="flex items-center gap-3 p-3"><ShieldCheck className="h-4 w-4 text-primary" /><div className="min-w-0 flex-1"><p className="text-sm font-medium">{link.permission === "edit" ? "편집 링크" : "보기 링크"}</p><p className="text-xs text-muted-foreground">{new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium" }).format(link.createdAt)} 생성{link.sharePath ? " · 언제든 다시 복사할 수 있어요" : " · 이전 방식으로 발급되어 주소를 복구할 수 없어요"}</p></div>{link.sharePath ? <Button type="button" variant="ghost" aria-label={`${link.permission === "edit" ? "편집" : "보기"} 링크 복사`} onClick={async () => { try { await navigator.clipboard.writeText(`${window.location.origin}${link.sharePath}`); toast.success("공유 링크를 복사했어요."); } catch { toast.error("링크를 복사하지 못했어요."); } }}><Copy className="h-4 w-4" /></Button> : null}<form action={data => run(revokeShareLinkAction, data)}><AccessFields tripId={tripId} editToken={editToken} /><input type="hidden" name="linkId" value={link.id} /><SubmitButton type="submit" variant="ghost" className="text-destructive" aria-label={`${link.permission === "edit" ? "편집" : "보기"} 링크 비활성화`} pendingText={<span className="sr-only">비활성화 중</span>}><Trash2 className="h-4 w-4" /></SubmitButton></form></div>) : <p className="p-3 text-sm text-muted-foreground">활성 공유 링크가 없습니다.</p>}
      </div>
    </section>
    {allowAccountInvites ? <section className="space-y-3 border-t pt-6">
      <div className="flex items-start gap-3"><span className="text-muted-foreground"><UserRound className="h-4 w-4" /></span><div><h3 className="font-semibold">초대된 사용자</h3><p className="mt-1 text-xs text-muted-foreground">가입 계정별 권한을 변경하거나 접근을 제거합니다.</p></div></div>
      <form action={async data => { const result = await inviteTripMemberSafeAction(data); showActionResult(result); if (result.ok && result.data) { setLatestInviteUrl(result.data.inviteUrl); router.refresh(); } }} className="grid gap-3"><input type="hidden" name="tripId" value={tripId} /><input className="h-11 rounded-md border bg-background px-3" name="email" type="email" placeholder="동행자 이메일" aria-label="동행자 이메일" required /><div className="grid gap-3 sm:grid-cols-[1fr_auto]"><Select name="permission" defaultValue="read"><SelectTrigger aria-label="초대 권한"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="read">보기</SelectItem><SelectItem value="edit">편집</SelectItem></SelectContent></Select><SubmitButton pendingText="초대 중…"><MailPlus className="h-4 w-4" /> 초대 보내기</SubmitButton></div></form>
      {latestInviteUrl ? <div className="space-y-2 rounded-xl border bg-muted/40 p-3"><p className="text-xs font-semibold text-muted-foreground">초대 링크 · 7일 동안 유효</p><p className="break-all text-sm">{latestInviteUrl}</p><Button type="button" variant="secondary" className="w-full" onClick={async () => { try { await navigator.clipboard.writeText(latestInviteUrl); toast.success("초대 링크를 복사했어요."); } catch { toast.error("초대 링크를 복사하지 못했어요."); } }}><Copy className="h-4 w-4" /> 초대 링크 복사</Button></div> : null}
      <div className="divide-y rounded-xl border">
        {members.length ? members.map(member => <div key={member.$id} className="grid gap-3 p-3 sm:grid-cols-[1fr_150px_auto] sm:items-center"><div className="min-w-0"><p className="truncate text-sm font-medium">{member.userEmail || "이메일 정보 없음"}</p><p className="truncate text-xs text-muted-foreground">{member.userName ? `${member.userName} · ` : ""}{member.confirm ? "참여 중" : "수락 대기"}</p></div>{member.roles.includes("owner") ? <span className="text-xs font-medium text-muted-foreground">소유자</span> : <><form id={`member-${member.$id}`} action={data => run(updateTripMemberAction, data)}><input type="hidden" name="tripId" value={tripId} /><input type="hidden" name="membershipId" value={member.$id} /><Select name="permission" defaultValue={member.roles.includes("editor") ? "edit" : "read"} onValueChange={() => window.requestAnimationFrame(() => (document.getElementById(`member-${member.$id}`) as HTMLFormElement | null)?.requestSubmit())}><SelectTrigger aria-label={`${member.userEmail} 권한`}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="read">보기</SelectItem><SelectItem value="edit">편집</SelectItem></SelectContent></Select></form><form action={data => run(removeTripMemberAction, data)}><input type="hidden" name="tripId" value={tripId} /><input type="hidden" name="membershipId" value={member.$id} /><SubmitButton type="submit" variant="ghost" className="text-destructive" aria-label={`${member.userEmail} 내보내기`} pendingText={<span className="sr-only">내보내는 중</span>}><Trash2 className="h-4 w-4" /></SubmitButton></form></>}</div>) : <p className="p-3 text-sm text-muted-foreground">초대된 사용자가 없습니다.</p>}
      </div>
    </section> : null}
  </div>;
}

function AccessFields({ tripId, editToken }: { tripId: string; editToken?: string }) {
  return <><input type="hidden" name="tripId" value={tripId} />{editToken ? <input type="hidden" name="editToken" value={editToken} /> : null}</>;
}
