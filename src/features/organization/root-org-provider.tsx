"use client";

import { setCurrentOrg, useCurrentOrg } from "@/hooks/use-current-org";
import { authClient, useSession } from "@/lib/auth-client";
import { useEffect } from "react";

/**
 * Root-level provider that hydrates the org store when the user is logged in
 * but outside org-scoped routes (e.g., landing page pricing section).
 *
 * The org-scoped OrgProvider in `/orgs/[orgSlug]/layout.tsx` takes priority
 * since it sets the store first with the URL-matched org.
 */
export const RootOrgProvider = () => {
  const session = useSession();
  const currentOrg = useCurrentOrg();

  useEffect(() => {
    if (currentOrg) return;
    if (!session.data?.user) return;

    const fetchOrg = async () => {
      const { data: orgs } = await authClient.organization.list();
      const firstOrg = orgs?.[0];

      if (!firstOrg) return;

      setCurrentOrg({
        id: firstOrg.id,
        slug: firstOrg.slug,
        name: firstOrg.name,
        image: firstOrg.logo ?? null,
        subscription: null,
      });
    };

    void fetchOrg();
  }, [session.data?.user, currentOrg]);

  return null;
};
