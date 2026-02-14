"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { AddSiteDialog } from "./sites/_components/add-site-dialog";

export function AddSiteQuickAction() {
  return (
    <AddSiteDialog>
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
    </AddSiteDialog>
  );
}
