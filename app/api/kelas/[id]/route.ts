import { handleClass } from "@/lib/kelas/handler";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  return handleClass(request, (await params).id);
}

export async function DELETE(request: Request, { params }: Context) {
  return handleClass(request, (await params).id);
}
