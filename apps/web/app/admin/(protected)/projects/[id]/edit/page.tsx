import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectForm } from "@portfolio/ui";
import { ApiError } from "@portfolio/api-client";
import { adminProjectToValues } from "@portfolio/utils";
import { api, cookieHeader } from "@/lib/server-api";
import { getSite } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { updateProjectAction } from "@/app/actions";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  return pageMetadata({
    title: `Редагування проєкту #${id}`,
    path: `/admin/projects/${id}/edit`,
    noindex: true,
  });
}

export default async function EditProjectPage({ params }: { params: Params }) {
  const { id: raw } = await params;
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const cookie = await cookieHeader();
  let project;
  try {
    project = (await api.admin.project(id, cookie)).project;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const { session } = await getSite();

  return (
    <ProjectForm
      values={adminProjectToValues(project)}
      csrf={session.csrfToken}
      editing={project}
      action={updateProjectAction.bind(null, id)}
    />
  );
}
