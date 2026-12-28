import { handleClass } from "@/lib/kelas/handler";

export async function GET(request: Request) {
  return handleClass(request);
}

export async function POST(request: Request) {
  return handleClass(request);
}
