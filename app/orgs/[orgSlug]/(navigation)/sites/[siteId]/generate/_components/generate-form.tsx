"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm, Form } from "@/features/form/tanstack-form";
import { resolveActionResult } from "@/lib/actions/actions-utils";
import { generateContentAction } from "@/features/sites/site.action";
import { GenerateContentSchema } from "@/features/sites/site.schema";
import { toast } from "sonner";
import type { z } from "zod";

type GenerateFormProps = {
  siteId: string;
};

export function GenerateForm({ siteId }: GenerateFormProps) {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: async (values: z.infer<typeof GenerateContentSchema>) => {
      return resolveActionResult(generateContentAction(values));
    },
    onSuccess: () => {
      toast.success("Content generation started");
      form.reset();
      router.refresh();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to generate content");
    },
  });

  const form = useForm({
    schema: GenerateContentSchema,
    defaultValues: {
      siteId,
      targetKeyword: "",
      contentType: "blog_post",
    },
    onSubmit: async (values) => {
      await mutation.mutateAsync(values);
    },
  });

  return (
    <Form form={form} className="flex flex-col gap-4">
      <form.AppField name="targetKeyword">
        {(field) => (
          <field.Field>
            <field.Label>Target Keyword</field.Label>
            <field.Content>
              <field.Input
                placeholder="e.g., best practices for SEO"
                autoComplete="off"
              />
              <field.Message />
            </field.Content>
          </field.Field>
        )}
      </form.AppField>

      <form.AppField name="contentType">
        {(field) => (
          <field.Field>
            <field.Label>Content Type</field.Label>
            <field.Content>
              <select
                className="border-input bg-background flex h-9 w-full rounded-md border px-3 py-1 text-sm"
                value={field.state.value}
                onChange={(e) =>
                  field.handleChange(
                    e.target.value as "blog_post" | "landing_page",
                  )
                }
              >
                <option value="blog_post">Blog Post</option>
                <option value="landing_page">Landing Page</option>
              </select>
              <field.Message />
            </field.Content>
          </field.Field>
        )}
      </form.AppField>

      <form.SubmitButton className="w-full">Generate</form.SubmitButton>
    </Form>
  );
}
