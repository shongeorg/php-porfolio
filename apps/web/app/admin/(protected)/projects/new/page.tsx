import type { Metadata } from "next";
import { ProjectForm } from "@portfolio/ui";
import { emptyProjectValues } from "@portfolio/utils";
import { getSite } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { createProjectAction } from "@/app/actions";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Новий проєкт", path: "/admin/projects/new", noindex: true });
}

export default async function NewProjectPage() {
  const { session } = await getSite();
  return (
    <ProjectForm
      values={emptyProjectValues()}
      csrf={session.csrfToken}
      action={createProjectAction}
    />
  );
}
