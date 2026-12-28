import { handleSubject } from "@/lib/mapel/handler";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  return handleSubject(request, (await params).id);
}

export async function DELETE(request: Request, { params }: Context) {
  return handleSubject(request, (await params).id);
}
