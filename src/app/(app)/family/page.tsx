"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2, UserPlus, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { fetchJsonCached, invalidateFetchCache } from "@/lib/client-fetch";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { getOrCreateUserId } from "@/lib/session";
import { useGeolocation } from "@/hooks/use-geolocation";

type Group = {
  id: string;
  name: string;
  ownerId: string;
  inviteCode: string;
  members: Array<{ userId: string; user: { displayName: string; safeStatus: string } }>;
};

const SAFE_STATUSES = ["SAFE", "UNSAFE", "UNKNOWN"] as const;

function statusLabel(status: string, locale: Parameters<typeof t>[2]): string {
  if (status === "SAFE") return t("family", "statusSafe", locale);
  if (status === "UNSAFE") return t("family", "statusUnsafe", locale);
  return t("family", "statusUnknown", locale);
}

function statusVariant(status: string): "default" | "destructive" | "secondary" {
  if (status === "SAFE") return "default";
  if (status === "UNSAFE") return "destructive";
  return "secondary";
}

export default function FamilySafetyPage() {
  const { locale } = useLocale();
  const geo = useGeolocation();
  const userId = getOrCreateUserId();
  const [groups, setGroups] = useState<Group[]>([]);
  const [shareLocation, setShareLocation] = useState(false);
  const [pseudo, setPseudo] = useState("");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [addMemberGroupId, setAddMemberGroupId] = useState<string | null>(null);
  const [newMemberName, setNewMemberName] = useState("");

  useEffect(() => {
    setPseudo(getOrCreateUserId());
  }, []);

  const refresh = useCallback(async () => {
    try {
      const url = `/api/family?userId=${encodeURIComponent(userId)}`;
      const data = await fetchJsonCached<{ groups?: Group[] }>(url);
      setGroups(data.groups ?? []);
    } catch {
      toast.error(t("family", "loadError", locale));
      setGroups([]);
    }
  }, [userId, locale]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/family", locale),
        groups.length
          ? groups.map((group) => ({
              heading: `${group.name} (${group.inviteCode})`,
              lines: group.members.length
                ? group.members.map(
                    (member) =>
                      `${member.user.displayName}: ${statusLabel(member.user.safeStatus, locale)}`,
                  )
                : [t("family", "noGroups", locale)],
            }))
          : [{ heading: t("family", "circlesTitle", locale), lines: [t("family", "noGroups", locale)] }],
        t("family", "subtitle", locale),
      ),
    [locale, groups],
  );
  usePageExport(exportPayload);

  const geoLat = geo.status === "ready" ? geo.lat : null;
  const geoLng = geo.status === "ready" ? geo.lng : null;
  useEffect(() => {
    if (!shareLocation || geoLat == null || geoLng == null) return;
    void fetch("/api/user/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: userId,
        shareLocation: true,
        lastLat: geoLat,
        lastLng: geoLng,
      }),
    });
  }, [shareLocation, geoLat, geoLng, userId]);

  async function createGroup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "");
    const res = await fetch("/api/family/group", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ownerId: userId, name }),
    });
    if (!res.ok) {
      toast.error(t("family", "toastCreateFail", locale));
      return;
    }
    toast.success(t("family", "toastCreateOk", locale));
    e.currentTarget.reset();
    invalidateFetchCache();
    void refresh();
  }

  async function joinGroup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const inviteCode = String(form.get("invite") ?? "");
    const res = await fetch("/api/family/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, inviteCode }),
    });
    if (!res.ok) {
      toast.error(t("family", "toastJoinFail", locale));
      return;
    }
    toast.success(t("family", "toastJoinOk", locale));
    e.currentTarget.reset();
    invalidateFetchCache();
    void refresh();
  }

  async function markSafe(status: string) {
    await fetch("/api/user/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: userId, safeStatus: status }),
    });
    toast.success(`${t("family", "toastMark", locale)} · ${statusLabel(status, locale)}`);
    invalidateFetchCache();
    void refresh();
  }

  async function renameGroup(groupId: string) {
    const name = renameValue.trim();
    if (!name) return;
    const res = await fetch("/api/family/group", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId, ownerId: userId, name }),
    });
    if (!res.ok) {
      toast.error(t("family", "toastCreateFail", locale));
      return;
    }
    toast.success(t("family", "toastRenameOk", locale));
    setRenamingId(null);
    setRenameValue("");
    invalidateFetchCache();
    void refresh();
  }

  async function deleteGroup(groupId: string) {
    const res = await fetch(
      `/api/family/group?groupId=${encodeURIComponent(groupId)}&ownerId=${encodeURIComponent(userId)}`,
      { method: "DELETE" },
    );
    if (!res.ok) {
      toast.error(t("family", "toastCreateFail", locale));
      return;
    }
    toast.success(t("family", "toastGroupDeleted", locale));
    invalidateFetchCache();
    void refresh();
  }

  async function addMember(groupId: string) {
    const displayName = newMemberName.trim();
    if (!displayName) return;
    const res = await fetch("/api/family/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId, ownerId: userId, displayName }),
    });
    if (!res.ok) {
      toast.error(t("family", "toastCreateFail", locale));
      return;
    }
    toast.success(t("family", "toastMemberAdded", locale));
    setNewMemberName("");
    setAddMemberGroupId(null);
    invalidateFetchCache();
    void refresh();
  }

  async function updateMemberStatus(groupId: string, memberUserId: string, safeStatus: string) {
    const res = await fetch("/api/family/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId, ownerId: userId, userId: memberUserId, safeStatus }),
    });
    if (!res.ok) return;
    invalidateFetchCache();
    void refresh();
  }

  async function removeMember(groupId: string, memberUserId: string) {
    const res = await fetch(
      `/api/family/members?groupId=${encodeURIComponent(groupId)}&ownerId=${encodeURIComponent(userId)}&userId=${encodeURIComponent(memberUserId)}`,
      { method: "DELETE" },
    );
    if (!res.ok) {
      toast.error(t("family", "toastCreateFail", locale));
      return;
    }
    toast.success(t("family", "toastMemberRemoved", locale));
    invalidateFetchCache();
    void refresh();
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 pb-16 lg:grid-cols-2">
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            {t("family", "title", locale)}
          </CardTitle>
          <CardDescription>
            {t("family", "pseudo", locale)} · <span className="font-mono text-xs">{pseudo || "…"}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/20 p-4">
            <div>
              <p className="font-semibold">{t("family", "shareTitle", locale)}</p>
              <p className="text-sm text-muted-foreground">{t("family", "shareBody", locale)}</p>
            </div>
            <Switch
              checked={shareLocation}
              onCheckedChange={setShareLocation}
              aria-label={t("family", "shareLoc", locale)}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={() => void markSafe("SAFE")}>
              {t("family", "safeBtn", locale)}
            </Button>
            <Button type="button" variant="destructive" onClick={() => void markSafe("UNSAFE")}>
              {t("family", "helpBtn", locale)}
            </Button>
          </div>

          <Separator />

          <form className="space-y-3" onSubmit={(event) => void createGroup(event)}>
            <Label htmlFor="name">{t("family", "createTitle", locale)}</Label>
            <Input id="name" name="name" placeholder={t("family", "placeholderGroup", locale)} required />
            <Button type="submit">{t("family", "generateInvite", locale)}</Button>
          </form>

          <form className="space-y-3" onSubmit={(event) => void joinGroup(event)}>
            <Label htmlFor="invite">{t("family", "joinTitle", locale)}</Label>
            <Input id="invite" name="invite" placeholder="ABC123" required />
            <Button type="submit" variant="outline">
              {t("family", "mergeRoster", locale)}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle>{t("family", "circlesTitle", locale)}</CardTitle>
          <CardDescription>{t("family", "circlesDesc", locale)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {groups.map((group) => {
            const isOwner = group.ownerId === userId;
            return (
              <div key={group.id} className="rounded-xl border border-border bg-muted/20 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {renamingId === group.id ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Input
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          className="max-w-[200px]"
                          aria-label={t("family", "renameGroup", locale)}
                        />
                        <Button size="sm" type="button" onClick={() => void renameGroup(group.id)}>
                          {t("family", "createBtn", locale)}
                        </Button>
                        <Button
                          size="sm"
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            setRenamingId(null);
                            setRenameValue("");
                          }}
                        >
                          ×
                        </Button>
                      </div>
                    ) : (
                      <p className="text-lg font-semibold">{group.name}</p>
                    )}
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {t("family", "inviteLabelShort", locale)}
                    </p>
                    <p className="font-mono text-lg">{group.inviteCode}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">
                      {group.members.length} {t("family", "linked", locale)}
                    </Badge>
                    {isOwner ? (
                      <>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          aria-label={t("family", "renameGroup", locale)}
                          onClick={() => {
                            setRenamingId(group.id);
                            setRenameValue(group.name);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          aria-label={t("family", "deleteGroup", locale)}
                          onClick={() => void deleteGroup(group.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="space-y-3 text-sm">
                  {group.members.map((member) => (
                    <div
                      key={`${group.id}-${member.userId}`}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <p className="font-medium">{member.user.displayName}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        {isOwner ? (
                          <Select
                            value={member.user.safeStatus}
                            onValueChange={(value) =>
                              void updateMemberStatus(group.id, member.userId, value)
                            }
                          >
                            <SelectTrigger className="h-8 w-[130px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {SAFE_STATUSES.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {statusLabel(s, locale)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge variant={statusVariant(member.user.safeStatus)}>
                            {statusLabel(member.user.safeStatus, locale)}
                          </Badge>
                        )}
                        {isOwner && member.userId !== userId ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() => void removeMember(group.id, member.userId)}
                          >
                            {t("family", "removeMember", locale)}
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>

                {isOwner ? (
                  <div className="mt-4 border-t border-border pt-4">
                    {addMemberGroupId === group.id ? (
                      <div className="flex flex-wrap items-end gap-2">
                        <div className="min-w-[140px] flex-1 space-y-1">
                          <Label htmlFor={`member-${group.id}`}>{t("family", "memberName", locale)}</Label>
                          <Input
                            id={`member-${group.id}`}
                            value={newMemberName}
                            onChange={(e) => setNewMemberName(e.target.value)}
                            placeholder={t("family", "memberName", locale)}
                          />
                        </div>
                        <Button type="button" size="sm" onClick={() => void addMember(group.id)}>
                          {t("family", "addMemberBtn", locale)}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setAddMemberGroupId(null);
                            setNewMemberName("");
                          }}
                        >
                          ×
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="gap-1.5"
                        onClick={() => setAddMemberGroupId(group.id)}
                      >
                        <UserPlus className="h-4 w-4" />
                        {t("family", "addMemberTitle", locale)}
                      </Button>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
          {!groups.length && (
            <p className="text-sm text-muted-foreground">{t("family", "noGroups", locale)}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
