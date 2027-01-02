import { learningRequest } from "@/lib/teacher/api";

export async function GET(request: Request) {
  return learningRequest(request, "student_materials");
}
