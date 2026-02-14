import fm from "front-matter";
import fs from "fs/promises";
import path from "path";
import { z } from "zod";

const changelogDirectory = path.join(process.cwd(), "content/changelog");

const compareVersions = (a: string, b: string): number => {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
};

const AttributeSchema = z.object({
  date: z.coerce.date(),
  version: z.string().optional(),
  title: z.string().optional(),
  image: z.string().nullable().optional(),
  status: z.enum(["draft", "published"]).default("published"),
});

type ChangelogAttributes = z.infer<typeof AttributeSchema>;

export type Changelog = {
  slug: string;
  attributes: ChangelogAttributes;
  content: string;
};

export const getChangelogs = async (): Promise<Changelog[]> => {
  try {
    const fileNames = await fs.readdir(changelogDirectory);
    const mdxFiles = fileNames.filter((f) => f.endsWith(".mdx"));

    const changelogPromises = mdxFiles.map(async (fileName) => {
      const fullPath = path.join(changelogDirectory, fileName);
      const fileContents = await fs.readFile(fullPath, "utf8");

      const matter = fm(fileContents);
      const result = AttributeSchema.safeParse(matter.attributes);

      if (!result.success) {
        return null;
      }

      if (
        process.env.VERCEL_ENV === "production" &&
        result.data.status === "draft"
      ) {
        return null;
      }

      return {
        slug: fileName.replace(".mdx", ""),
        content: matter.body,
        attributes: result.data,
      } satisfies Changelog;
    });

    const results = await Promise.all(changelogPromises);
    const changelogs = results.filter((c): c is Changelog => c !== null);

    return changelogs.sort((a, b) => {
      const dateDiff =
        new Date(b.attributes.date).getTime() -
        new Date(a.attributes.date).getTime();

      if (dateDiff !== 0) return dateDiff;

      return compareVersions(
        b.attributes.version ?? "0.0.0",
        a.attributes.version ?? "0.0.0",
      );
    });
  } catch {
    return [];
  }
};

export type ChangelogParams = {
  params: Promise<{ slug: string }>;
};

export const getCurrentChangelog = async (
  slug: string,
): Promise<Changelog | undefined> => {
  const changelogs = await getChangelogs();
  return changelogs.find((c) => c.slug === slug);
};
