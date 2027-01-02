import Link from "next/link";
import TaskBoard from "@/components/tasks/TaskBoard";

export default async function StudentTasks({searchParams}:{searchParams:Promise<{task?:string}>}) {
  return <section className="mx-auto max-w-3xl space-y-5">
    <Link href="/student" className="font-bold text-primary">← Beranda Belajar</Link>
    <TaskBoard selected={(await searchParams).task}/>
  </section>;
}
