import { learningRequest } from "@/lib/teacher/api";

export async function POST(request: Request) {
  return learningRequest(request, "teacher_save_material");
}
