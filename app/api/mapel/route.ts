import { handleSubject } from "@/lib/mapel/handler";

export async function GET(request: Request) {
  return handleSubject(request);
}

export async function POST(request: Request) {
  return handleSubject(request);
}
