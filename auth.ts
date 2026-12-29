import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
export async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { supabase, user: null, response: NextResponse.json({error:"Sign in required."},{status:401}) };
  return { supabase, user: data.user, response: null };
}
export async function requireAdmin() {
  const result = await requireUser();
  if (!result.user) return result;
  const { data } = await result.supabase.from("profiles").select("role").eq("id",result.user.id).single();
  if (!data || data.role !== "super_admin") return {...result, response:NextResponse.json({error:"Admin access required."},{status:403})};
  return result;
}
