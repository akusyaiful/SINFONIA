export type Material = {
  id: string; title: string; content: string | null; description: string | null;
  published: string | null; editable: boolean;
};
export type Lesson = {
  id: string; name: string; materials: Material[];
  tasks: { title: string; due: string | null; pending: number }[];
  schedule: { day: number; start: string; end: string; room: string | null }[];
  discussion: { title: string; posted: string }[];
};
export type Group = {
  id: string; name: string; grade: number; homeroom: string | null; isHome: boolean;
  students: number; lessons: Lesson[];
};
export type Workspace = {
  name: string; today: string; now: string; semester: string | null;
  periods: { id: string; label: string; current: boolean; assigned: boolean }[];
  classes: Group[]; roster: { name: string; number: string | null; since: string }[];
};
export const days = ["", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

export function summarize(data: Workspace) {
  const lessons = data.classes.flatMap(group => group.lessons.map(lesson => ({ ...lesson, group })));
  const schedule = lessons.flatMap(l => l.schedule.map(slot => ({ ...slot, group:l.group, subject:l.name })))
    .sort((a,b) => a.day - b.day || a.start.localeCompare(b.start));
  const tasks = lessons.flatMap(l => l.tasks.map(task => ({ ...task, group:l.group, subject:l.name })));
  const weekday = new Date(data.today).getUTCDay() || 7;
  return {
    schedule, today: data.periods.some(p => p.id === data.semester && p.current)
      ? schedule.filter(s => s.day === weekday) : [],
    students: data.classes.reduce((sum,c) => sum+c.students,0),
    pending: tasks.reduce((total,t) => total+t.pending,0),
    upcoming: tasks.filter(t => t.due && Date.parse(t.due)>=Date.parse(data.now))
      .sort((a,b) => Date.parse(a.due!) - Date.parse(b.due!)),
    discussions: lessons.flatMap(l => l.discussion.map(d => ({ ...d, group:l.group, subject:l.name })))
      .sort((a,b) => Date.parse(b.posted)-Date.parse(a.posted)).slice(0,3),
    materials: lessons.flatMap(l => l.materials.map(m => ({ ...m, group:l.group, subject:l.name }))),
  };
}

export function parseMaterial(input: Record<string, unknown>, uuid: RegExp) {
  const { assignment, id, title, content, publish } = input;
  if (typeof assignment !== "string" || !uuid.test(assignment) ||
      (id != null && (typeof id !== "string" || !uuid.test(id))) ||
      typeof publish !== "boolean" || typeof title !== "string" || typeof content !== "string" ||
      !title.trim() || title.length > 150 || !content.trim() || content.length > 20000) return null;
  return { p_assignment: assignment, p_material: id ?? null, p_title: title.trim(), p_content: content.trim(), p_publish: publish };
}
