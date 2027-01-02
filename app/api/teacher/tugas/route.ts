import { taskRequest } from "@/lib/teacher/api";

export function GET(request: Request) {
  return taskRequest(request, "teacher");
}

export const POST = GET;
