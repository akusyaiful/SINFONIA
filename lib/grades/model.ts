export const kinds = {
  assignment:"Tugas",quiz:"Kuis",daily_test:"Ulangan harian",
  midterm:"Tengah semester",final:"Akhir semester",other:"Lainnya",
};
export type Mark = {
  id:string; kind:keyof typeof kinds; title:string; score:number; max:number;
  feedback:string|null; recorded:string|null;
};
export type GradeGroup = {id:string; name:string; className:string; term:string; items:Mark[]};
export type Recap = {periods:{id:string;label:string}[]; current:string|null; groups:GradeGroup[]};

export function semesterGroups(groups:GradeGroup[],term:string|null) {
  return groups.filter(group=>group.term===term);
}
export function average(items:Pick<Mark,"score"|"max">[]) {
  if (!items.length) return null;
  return items.reduce((sum,m)=>sum+100*m.score/m.max,0)/items.length;
}
export function formatScore(value:number|null) {
  return value===null ? "—" : value.toLocaleString("id-ID",{maximumFractionDigits:2});
}
