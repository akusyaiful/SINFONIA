import { writePeriod } from "@/lib/academic/write";
import { NextResponse } from "next/server";
import { listAcademicYears } from "@/lib/academic/list";
import { handleError, NO_STORE } from "@/lib/http/errors";

export async function GET() {
  try {
    const result = await listAcademicYears();
    if (!result.authorized) return result.response;
    return NextResponse.json({ success: true, data: result.data }, { headers: NO_STORE });
  } catch (error) {
    return handleError(error, "GET /api/tahun-ajaran");
  }
}

export async function POST(request: Request) {
  return writePeriod(request);
}
