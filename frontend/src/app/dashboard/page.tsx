"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageStatus } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function DashboardPage() {
  const router = useRouter();
  const { currentUser, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (!isAuthenticated || !currentUser) {
      router.push("/login");
      return;
    }

    if (currentUser.role === "CLIENT") {
      router.push("/client/dashboard");
      return;
    }

    if (currentUser.role === "TRAINER") {
      router.push("/trainer/dashboard");
      return;
    }

    router.push("/unauthorized");
  }, [currentUser, isAuthenticated, isLoading, router]);

  return <PageStatus message="Opening your dashboard…" />;
}
