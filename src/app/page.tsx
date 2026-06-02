import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { verifySession } from "@/lib/auth";

export default async function RootPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("hub_session")?.value;

  if (token) {
    const userId = await verifySession(token);
    if (userId) redirect("/dashboard");
  }

  redirect("/login");
}
