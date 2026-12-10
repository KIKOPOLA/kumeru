import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { isDatabaseUnavailable } from "@/lib/db";
import { DbUnavailableNotice } from "@/components/db-notice";
import { ProfileSettingsForms } from "@/components/profile-forms";

export const metadata = {
  title: "Pengaturan Profil",
};

async function ProfileContent() {
  let user;
  try {
    user = await requireUser("/profile");
  } catch (error) {
    if (isDatabaseUnavailable(error)) return <DbUnavailableNotice />;
    throw error;
  }
  return <ProfileSettingsForms user={user} />;
}

export default function ProfileSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#14111d]">Pengaturan Profil</h1>
        <p className="mt-1 text-sm text-[#524e5e]">
          Kelola identitas akun dan keamanan kata sandimu.
        </p>
      </div>

      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-[#eae7de]" />}>
        <ProfileContent />
      </Suspense>
    </div>
  );
}
