"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, useForm } from "@/features/form/tanstack-form";
import { createSiteAction } from "@/features/sites/site.action";
import { CreateSiteSchema } from "@/features/sites/site.schema";
import { resolveActionResult } from "@/lib/actions/actions-utils";
import { useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function AddSiteDialog({
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
} = {}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = controlledOnOpenChange ?? setInternalOpen;
  const router = useRouter();
  const params = useParams<{ orgSlug: string }>();

  const mutation = useMutation({
    mutationFn: async (values: { url: string; name: string }) => {
      return resolveActionResult(createSiteAction(values));
    },
    onSuccess: (site) => {
      toast.success("Site added successfully.");
      form.reset();
      setOpen(false);
      router.push(`/orgs/${params.orgSlug}/sites/${site.id}`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const form = useForm({
    schema: CreateSiteSchema,
    defaultValues: {
      url: "",
      name: "",
    },
    onSubmit: async (values) => {
      await mutation.mutateAsync(values);
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children ?? (
          <Button>
            <Plus className="size-4" />
            Add Site
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a new site</DialogTitle>
          <DialogDescription>
            Enter the URL and name of the website you want to audit.
          </DialogDescription>
        </DialogHeader>
        <Form form={form}>
          <div className="flex flex-col gap-4">
            <form.AppField name="name">
              {(field) => (
                <field.Field>
                  <field.Label>Site Name</field.Label>
                  <field.Content>
                    <field.Input placeholder="My Website" />
                    <field.Message />
                  </field.Content>
                </field.Field>
              )}
            </form.AppField>
            <form.AppField name="url">
              {(field) => (
                <field.Field>
                  <field.Label>URL</field.Label>
                  <field.Content>
                    <field.Input type="url" placeholder="https://example.com" />
                    <field.Message />
                  </field.Content>
                </field.Field>
              )}
            </form.AppField>
            <form.SubmitButton>Add Site</form.SubmitButton>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
