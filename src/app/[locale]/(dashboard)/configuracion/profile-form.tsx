"use client";

import { useTranslations } from "next-intl";
import { useActionState, useRef } from "react";
import { updateProfile, uploadAvatar } from "@/actions/profile";
import type { profiles } from "@/db/schema";

type Profile = typeof profiles.$inferSelect | null;

export function ProfileForm({ profile }: { profile: Profile }) {
  const t = useTranslations("settings");
  const fileRef = useRef<HTMLInputElement>(null);

  const [state, formAction, isPending] = useActionState(
    async (_prev: { success?: boolean; error?: string } | null, formData: FormData) => {
      // Upload avatar if file selected
      const avatarFile = formData.get("avatar") as File;
      if (avatarFile && avatarFile.size > 0) {
        const avatarData = new FormData();
        avatarData.set("avatar", avatarFile);
        const avatarResult = await uploadAvatar(avatarData);
        if (!avatarResult.success) return { error: avatarResult.error };
      }

      const result = await updateProfile(formData);
      if (!result.success) return { error: result.error };
      return { success: true };
    },
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state?.success && (
        <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">{t("saveSuccess")}</div>
      )}
      {state?.error && (
        <div className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
          {state.error}
        </div>
      )}

      {/* Avatar */}
      <div className="flex items-center gap-4">
        <div className="bg-muted h-16 w-16 overflow-hidden rounded-full">
          {profile?.avatarUrl ? (
            <img src={profile.avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
          ) : (
            <div className="text-muted-foreground flex h-full w-full items-center justify-center text-xl font-bold">
              {profile?.fullName?.[0]?.toUpperCase() || "?"}
            </div>
          )}
        </div>
        <div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="text-primary text-sm font-medium hover:underline"
          >
            {t("changeAvatar")}
          </button>
          <input ref={fileRef} name="avatar" type="file" accept="image/*" className="hidden" />
          <p className="text-muted-foreground text-xs">JPG, PNG, WebP. Max 2MB.</p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="fullName" className="text-sm font-medium">
          {t("fullName")}
        </label>
        <input
          id="fullName"
          name="fullName"
          defaultValue={profile?.fullName || ""}
          required
          className="h-10 rounded-md border bg-transparent px-3 text-sm"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="phone" className="text-sm font-medium">
          {t("phone")}
        </label>
        <input
          id="phone"
          name="phone"
          defaultValue={profile?.phone || ""}
          className="h-10 rounded-md border bg-transparent px-3 text-sm"
          placeholder="+54 11 1234 5678"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 w-fit rounded-md px-6 text-sm font-medium disabled:opacity-50"
      >
        {isPending ? "..." : t("save")}
      </button>
    </form>
  );
}
