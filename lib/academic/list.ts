import "server-only";
import { requireRole } from "@/lib/auth/authorization";
import { createAdminClient } from "@/lib/supabase/admin";
import { groupPeriods } from "./periods";

export async function listAcademicYears() {
  const auth = await requireRole(["admin"]);
  if (!auth.authorized) return { authorized: false, response: auth.response } as const;

  const db = createAdminClient();
  const [years, semesters] = await Promise.all([
    db.from("academic_years")
      .select("id, name, start_date, end_date, is_active")
      .order("start_date", { ascending: false }),
    db.from("semesters")
      .select("id, name, academic_year_id, start_date, end_date")
      .order("start_date"),
  ]);
  if (years.error) throw years.error;
  if (semesters.error) throw semesters.error;

  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  return { authorized: true, data: groupPeriods(years.data, semesters.data, today) } as const;
}
