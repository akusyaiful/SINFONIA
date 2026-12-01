
import { Suspense } from "react";
import type { Metadata } from "next";

import DetailSiswa from "@/components/siswa/DetailSiswa";

export const metadata: Metadata = {
  title: "Detail Siswa • SINfonia LMS",
};

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function DetailSiswaContent({
  params,
}: Props) {
  const { id } = await params;

  return <DetailSiswa id={id} />;
}

export default function DetailSiswaPage({
  params,
}: Props) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-48 animate-pulse rounded-2xl bg-primary/10" />
          <div className="h-80 animate-pulse rounded-2xl bg-primary/10" />
        </div>
      }
    >
      <DetailSiswaContent params={params} />
    </Suspense>
  );
}
