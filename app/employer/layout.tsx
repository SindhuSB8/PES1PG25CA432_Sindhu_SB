import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// Server-side access control for every /employer/* page (defence in depth on top of proxy.ts)
export default async function EmployerLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "employer") redirect("/jobs");
  return <>{children}</>;
}
