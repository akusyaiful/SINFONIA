import { writePeriod } from "@/lib/academic/write";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  return writePeriod(request, (await params).id);
}

export async function DELETE(request: Request, { params }: Context) {
  return writePeriod(request, (await params).id);
}
