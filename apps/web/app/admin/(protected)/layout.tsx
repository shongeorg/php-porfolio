import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSite } from "@/lib/site";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { session } = await getSite();
  if (!session.admin) {
    const fullPath = (await headers()).get("x-pathname") ?? "/admin";
    redirect(`/admin/login?next=${encodeURIComponent(fullPath)}`);
  }
  return <>{children}</>;
}
