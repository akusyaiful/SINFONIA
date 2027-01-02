import { gradeRequest } from "@/lib/grades/api";

export function GET(request:Request) {
  return gradeRequest(request,"teacher");
}
