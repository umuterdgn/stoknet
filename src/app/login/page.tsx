"use client";

import React, { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { SaasDatabase, Tenant } from "@/types/saas";
import type { UserItem } from "@/types/inventory";
import { loadSaasDb, saveCustomerSession } from "@/lib/saas-store";
import { CustomerLoginScreen } from "@/components/CustomerLoginScreen";

const emptySubscribe = () => () => {};

function initLoginPageState() {
  if (typeof window === "undefined") {
    return {
      db: null as SaasDatabase | null,
      initialMode: "login" as "login" | "register",
      initialSlug: "",
    };
  }
  const params = new URLSearchParams(window.location.search);
  const modeParam = params.get("mode");
  return {
    db: loadSaasDb(),
    initialMode: (modeParam === "register" ? "register" : "login") as "login" | "register",
    initialSlug: params.get("tenant") || "",
  };
}

export default function LoginPage() {
  const router = useRouter();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const [initial] = useState(initLoginPageState);
  const [db, setDb] = useState<SaasDatabase | null>(initial.db);

  const handleSuccess = (tenant: Tenant, user: UserItem, updatedDb?: SaasDatabase) => {
    if (updatedDb) setDb(updatedDb);
    saveCustomerSession(tenant.id, user.id);
    router.push("/app");
  };

  if (!mounted || !db) {
    return (
      <main className="min-h-dvh bg-[#eff3f7] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#1e4b75] animate-spin" />
      </main>
    );
  }

  return (
    <CustomerLoginScreen
      db={db}
      initialTenantSlug={initial.initialSlug}
      initialMode={initial.initialMode}
      onLoginSuccess={handleSuccess}
    />
  );
}
