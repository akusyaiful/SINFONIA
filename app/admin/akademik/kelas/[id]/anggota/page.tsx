import { Suspense } from "react";
import ClassMembers from "@/components/academic/ClassMembers";

async function Content({ params }: { params: Promise<{ id: string }> }) {
  return <ClassMembers classId={(await params).id}/>;
}

export default function MembersPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<p>Memuat anggota kelas…</p>}><Content params={params}/></Suspense>;
}
