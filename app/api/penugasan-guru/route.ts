import { handleTeaching } from "@/lib/penugasan/handler";

export async function GET(request: Request) {
  return handleTeaching(request);
}

export async function POST(request: Request) {
  return handleTeaching(request);
}
