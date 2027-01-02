export const labels = {present:"Hadir",sick:"Sakit",permitted:"Izin",absent:"Alpa"} as const;
export type Status = keyof typeof labels;
export const statuses = Object.keys(labels) as Status[];
export type Row = { id:string; name:string; status:Status|""; notes:string };
export type Sheet = { date:string; min:string; max:string; revision:number; rows:Row[] };
export type HistoryData = { month:string; items:{
  id:string; date:string; group:string; subject:string; status:Status; notes:string|null;
}[] };

export function summary(items:{status:Status}[]) {
  const counts={present:0,sick:0,permitted:0,absent:0};
  for (const item of items) counts[item.status]++;
  const rate=items.length ? Math.round(100*counts.present/items.length)+"%" : "—";
  return {counts,rate};
}

export function validDate(date:unknown):date is string {
  return typeof date==="string" && /^\d{4}-\d\d-\d\d$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10)===date;
}

export function parseSheet(body:Record<string,unknown>,uuid:RegExp) {
  const {rows,revision,date}=body;
  if (!validDate(date) || !Array.isArray(rows) || !rows.length || typeof revision!=="number" ||
      !Number.isSafeInteger(revision) || revision<0 || revision>2147483647) return null;
  const ids=new Set<string>();
  const clean=[];
  for (const row of rows) {
    if (!row || typeof row.id!=="string" || !uuid.test(row.id) || ids.has(row.id.toLowerCase()) ||
        !statuses.includes(row.status) || typeof row.notes!=="string" || row.notes.length>300) return null;
    ids.add(row.id.toLowerCase());
    clean.push({id:row.id,status:row.status,notes:row.notes.trim()});
  }
  return {p_revision:revision,p_rows:clean};
}
