import { taskRequest } from "@/lib/teacher/api";

export function GET(request: Request) {
  return taskRequest(request, "student");
}

export const POST = GET;
