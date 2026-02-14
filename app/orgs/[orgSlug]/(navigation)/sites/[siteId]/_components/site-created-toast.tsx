"use client";

import { useEffect } from "react";
import { toast } from "sonner";

type SiteCreatedToastProps = {
  variant: "created" | "existing";
};

export function SiteCreatedToast({ variant }: SiteCreatedToastProps) {
  useEffect(() => {
    if (variant === "created") {
      toast.success(
        "Site added successfully. You can now run your first audit.",
      );
    } else {
      toast.info("This site already exists in your account.");
    }
  }, [variant]);

  return null;
}
