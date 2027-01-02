import { attendanceRequest } from "@/lib/attendance/api";

export function GET(request:Request) {
  return attendanceRequest(request,"teacher");
}
export const POST = GET;
