import Link from "next/link";
import { Globe, Plus, UserPlus } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { hasPermission } from "@/lib/auth/auth-org";

export async function QuickActions({ orgSlug }: { orgSlug: string }) {
  const canInvite = await hasPermission({ member: ["create"] });

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Link href={`/orgs/${orgSlug}/sites?new=true`}>
        <Card className="cursor-pointer transition-shadow hover:shadow-md">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
              <Plus className="text-primary size-5" />
            </div>
            <div>
              <p className="text-sm font-medium">Add a Site</p>
              <p className="text-muted-foreground text-xs">
                Start monitoring a new website
              </p>
            </div>
          </CardContent>
        </Card>
      </Link>
      <Link href={`/orgs/${orgSlug}/sites`}>
        <Card className="cursor-pointer transition-shadow hover:shadow-md">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
              <Globe className="text-primary size-5" />
            </div>
            <div>
              <p className="text-sm font-medium">View All Sites</p>
              <p className="text-muted-foreground text-xs">
                Manage your monitored websites
              </p>
            </div>
          </CardContent>
        </Card>
      </Link>
      {canInvite ? (
        <Link href={`/orgs/${orgSlug}/settings/members`}>
          <Card className="cursor-pointer transition-shadow hover:shadow-md">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">
                <UserPlus className="text-primary size-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Invite a Member</p>
                <p className="text-muted-foreground text-xs">
                  Add teammates to your organization
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
      ) : null}
    </div>
  );
}
