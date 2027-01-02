import Link from "next/link";
import GradeBook from "@/components/grades/GradeBook";

export default function Page() {
  return <section className="mx-auto max-w-3xl space-y-5">
    <Link href="/student" className="font-bold text-primary">← Beranda Belajar</Link>
    <GradeBook/>
  </section>;
}
