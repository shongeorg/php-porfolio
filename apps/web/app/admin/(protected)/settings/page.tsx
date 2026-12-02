import type { Metadata } from "next";
import { SettingsForm } from "@portfolio/ui";
import { api, cookieHeader } from "@/lib/server-api";
import { getSite } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { saveSettingsAction } from "@/app/actions";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Налаштування", path: "/admin/settings", noindex: true });
}

export default async function AdminSettingsPage() {
  const cookie = await cookieHeader();
  const [{ session }, data] = await Promise.all([
    getSite(),
    api.admin.settings(cookie).catch(() => ({ values: {} as Record<string, string> })),
  ]);

  return (
    <SettingsForm values={data.values} csrf={session.csrfToken} action={saveSettingsAction} />
  );
}
