import type { Metadata } from "next";
import { ProfileView } from "@/features/profile/components/ProfileView";

export const metadata: Metadata = { title: "My profile" };

/** Any logged-in role. The session gate is dashboard/layout.tsx (RoleGate without a role). */
export default function ProfilePage() {
  return <ProfileView />;
}
