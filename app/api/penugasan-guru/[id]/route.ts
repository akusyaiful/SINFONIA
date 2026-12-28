import { handleTeaching } from "@/lib/penugasan/handler";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  return handleTeaching(request, (await params).id);
}

export async function DELETE(request: Request, { params }: Context) {
  return handleTeaching(request, (await params).id);
}
