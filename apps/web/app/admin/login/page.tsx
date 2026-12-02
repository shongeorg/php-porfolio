import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@portfolio/ui";
import { getSite } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { safeNextPath } from "@/lib/paths";
import { loginAction } from "@/app/actions";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Вхід до адмінки", path: "/admin/login", noindex: true });
}

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const { session } = await getSite();
  if (session.admin) redirect("/admin");

  const params = await searchParams;
  const next = safeNextPath(typeof params.next === "string" ? params.next : "/admin", "/admin");

  return <LoginForm csrf={session.csrfToken} next={next} action={loginAction} />;
}
