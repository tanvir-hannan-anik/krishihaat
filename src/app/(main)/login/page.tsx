import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { GuestOnly } from "@/features/auth/components/GuestOnly";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthShell photo="/photos/rice_farmer.jpg" photoCaption="Pexels">
      {/* useSearchParams (?redirect, ?error) needs a Suspense boundary */}
      <Suspense fallback={<AuthFormSkeleton />}>
        <GuestOnly>
          <LoginForm />
        </GuestOnly>
      </Suspense>
    </AuthShell>
  );
}

function AuthFormSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-10 w-40" />
      <Skeleton className="h-5 w-72" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}
