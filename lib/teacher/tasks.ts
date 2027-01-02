export type Answer = {
  id:string; name:string; answer:string; sent:string|null; status:"draft"|"submitted"|"graded"|"returned";
  score:number|null; feedback:string|null;
};
export type Task = {
  id:string; lesson:string; subject:string; group:string; term:string; title:string;
  instructions:string|null; description:string|null; due:string|null; closed:boolean;
  published:string|null; max:number; answers:Answer[];
};

export function pending(t:Task) {
  return !t.closed && (!t.answers.length || t.answers[0].status==="draft");
}

export function dateWIB(date:string|null) {
  return date ? new Date(date).toLocaleString("id-ID",{
    timeZone:"Asia/Jakarta",dateStyle:"medium",timeStyle:"short"
  })+" WIB" : "Tanpa tenggat";
}

export function parseTask(body:Record<string,unknown>,teacher:boolean,uuid:RegExp) {
  const {action,target,text,title,due,points} = body;
  if (typeof target!=="string" || !uuid.test(target) || typeof text!=="string") return null;
  const base = {p_target:target,p_action:action,p_text:text.trim()};
  if (!teacher) {
    return (action==="draft" || action==="submit") && base.p_text && text.length<=20000 ? base : null;
  }
  if (typeof points!=="string" || !/^\d{1,4}(\.\d{1,2})?$/.test(points)) return null;
  const p_points = Number(points);
  if (action==="grade") return text.length<=2000 ? {...base,p_points} : null;
  if (action!=="publish" && action!=="create" && action!=="release") return null;
  if (!base.p_text || text.length>10000 || typeof title!=="string" || !title.trim() || title.length>160 ||
      p_points<1 || p_points>1000 || typeof due!=="string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(due)) return null;
  const date = new Date(due+"Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,16)!==due) return null;
  return {...base,p_points,p_title:title.trim(),p_due:due+":00+07:00"};
}
