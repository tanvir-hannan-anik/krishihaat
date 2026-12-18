import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { GuestOnly } from "@/features/auth/components/GuestOnly";
import { RegisterForm } from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthShell photo="/photos/farmers_carry.jpg" photoCaption="Pexels">
      <Suspense
        fallback={
          <div className="space-y-5" aria-busy="true" aria-label="Loading">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        }
      >
        <GuestOnly>
          <RegisterForm />
        </GuestOnly>
      </Suspense>
    </AuthShell>
  );
}
