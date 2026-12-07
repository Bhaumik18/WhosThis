import { createClient } from "@/lib/supabase/server";
export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
export async function requireAdmin() {
  const user = await getUser();
  if (!user) return { user: null, admin: false };
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  return { user, admin: data?.role === "admin" };
}
