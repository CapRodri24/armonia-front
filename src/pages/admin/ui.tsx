import { useEffect, useRef, useState, type ReactNode } from "react";
import { Plus, X, ImagePlus, AlertCircle, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { Dialogo } from "./Dialogo";
import { imageFile, safeUrl, youtubeId } from "./datos";
export const field="w-full min-w-0 rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-black outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";
export const primary="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-105 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 motion-reduce:transition-none";
export const secondary="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35 motion-reduce:transition-none";
export const panel="rounded-2xl border border-border bg-background p-4 shadow-sm sm:p-6";
export function PageTitle({title,description,action,label}:{title:string;description:string;action?:()=>void;label?:string}){return <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-primary">Gestión de contenidos</p><h1 className="mt-1 font-display text-3xl text-brand-deep sm:text-4xl">{title}</h1><p className="mt-2 text-sm text-muted-foreground">{description}</p></div>{action&&<button className={primary} onClick={action}><Plus className="size-4"/>{label??"Añadir"}</button>}</div>;}
export function Field({label,children}:{label:string;children:ReactNode}){return <label className="block min-w-0 space-y-1.5"><span className="block text-sm font-medium text-foreground">{label}</span>{children}</label>;}
export function Notice({error,success}:{error:string;success?:string}){return <>{error&&<p role="alert" className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"><AlertCircle className="size-4 shrink-0"/>{error}</p>}{success&&!error&&<p role="status" className="flex gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800"><CheckCircle2 className="size-4 shrink-0"/>{success}</p>}</>;}
export function Confirm({text,onClose,onConfirm,danger=false}:{text:string;onClose:()=>void;onConfirm:()=>void;danger?:boolean}){return <Dialogo tono={danger?"peligro":"normal"} titulo={danger?"Confirmar eliminación":"Confirmar cambios"} texto={text} aceptar={danger?"Eliminar":"Guardar"} onCerrar={v=>{if(v)onConfirm();else onClose();}}/>;}
export function ImageInput({value,onChange}:{value:string;onChange:(v:string)=>void}){const [error,setError]=useState("");const [busy,setBusy]=useState(false);const [drag,setDrag]=useState(false);const ref=useRef<HTMLInputElement>(null);async function upload(files:FileList|null){const file=files?.[0];if(!file)return;setBusy(true);setError("");try{onChange(await imageFile(file));}catch(e){setError(e instanceof Error?e.message:"No se pudo cargar la imagen.");}finally{setBusy(false);if(ref.current)ref.current.value="";}}return <div className="space-y-2"><div onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);if(!busy)void upload(e.dataTransfer.files);}} className={`rounded-xl border-2 border-dashed p-3 text-center transition ${drag?"border-primary bg-primary/10":"border-border bg-muted/20"}`}><input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={e=>void upload(e.target.files)}/>{safeUrl(value,true)&&<img src={value} alt="Vista previa" className="mb-2 max-h-40 w-full rounded-lg object-contain"/>}<button type="button" disabled={busy} onClick={()=>ref.current?.click()} className={secondary}><ImagePlus className="size-4"/>{busy?"Procesando…":"Seleccionar o arrastrar imagen"}</button></div>{value&&<button type="button" className="text-xs text-red-700" onClick={()=>onChange("")}>Quitar imagen</button>}{error&&<Notice error={error}/>}</div>;}
export function Gallery({images}:{images:string[]}){const valid=images.filter(x=>safeUrl(x,true));const [index,setIndex]=useState(0);const current=valid[index%Math.max(1,valid.length)];if(!current)return null;return <div className="space-y-2"><div className="relative aspect-video overflow-hidden rounded-xl bg-muted"><img src={current} alt={`Fotografía ${index%valid.length+1}`} className="size-full object-cover"/>{valid.length>1&&<><button type="button" aria-label="Anterior" onClick={()=>setIndex(i=>(i%valid.length+valid.length-1)%valid.length)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white"><ChevronLeft className="size-5"/></button><button type="button" aria-label="Siguiente" onClick={()=>setIndex(i=>(i+1)%valid.length)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white"><ChevronRight className="size-5"/></button></>}</div><p className="text-center text-xs text-muted-foreground">{index%valid.length+1} / {valid.length}</p></div>;}
export function Video({url}:{url:string}){const id=youtubeId(url);return id?<div className="aspect-video overflow-hidden rounded-xl bg-muted"><iframe title="Video de YouTube" className="size-full" src={`https://www.youtube-nocookie.com/embed/${id}`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/></div>:null;}
export function Empty({text}:{text:string}){return <div className="rounded-2xl border border-dashed border-border bg-background p-10 text-center text-sm text-muted-foreground">{text}</div>;}
export function CloseButton({onClick}:{onClick:()=>void}){return <button type="button" className={secondary} onClick={onClick}><X className="size-4"/>Cancelar</button>;}

export type AdminCategory = {id:string;label:string;description:string;count:number;icon:typeof ImagePlus};
export function AdminHeading({title,description,count}:{title:string;description:string;count:number}){return <header className="relative overflow-hidden rounded-3xl border border-[#dce7ef] bg-gradient-to-br from-white via-white to-[#eaf4fc] p-6 sm:p-8"><div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-24 size-72 rounded-full border-[35px] border-[#2381C4]/5"/><div className="relative flex flex-wrap items-center justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">Gestión de contenidos</p><h1 className="mt-2 font-display text-4xl font-bold text-brand-deep sm:text-5xl">{title}</h1><p className="mt-3 max-w-xl text-base text-black">{description}</p></div><div className="rounded-2xl border border-[#dce7ef] bg-white px-6 py-4 shadow-sm"><span className="block text-sm text-black">Registros totales</span><span className="mt-1 block text-4xl font-bold tabular-nums text-primary">{count}</span></div></div></header>;}
export function CategoryCards({categories,active,onChange,disabled=false}:{categories:AdminCategory[];active:string;onChange:(id:string)=>void;disabled?:boolean}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Categorías">
      {categories.map(c => {
        const selected = active === c.id;
        return (
          <button
            key={c.id}
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            aria-label={`${c.label}: ${c.count} registros. ${c.description}`}
            title={c.description}
            onClick={() => onChange(c.id)}
            className={`inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl border px-3 py-2 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2381C4] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none ${selected ? "border-[#2381C4] bg-[#edf6fc]" : "border-[#dce7ef] bg-white hover:border-[#99CCFF] hover:bg-[#f5faff]"}`}
          >
            <c.icon aria-hidden="true" className="size-[18px] shrink-0 text-[#2381C4]" />
            <span className="min-w-0 text-sm font-semibold leading-tight text-[#2381C4]">{c.label}</span>
            <span className={`inline-flex min-w-6 shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold tabular-nums ${selected ? "bg-[#2381C4] text-white" : "bg-[#eaf4fc] text-[#2381C4]"}`}>{c.count}</span>
            {selected && <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-[#2381C4]" />}
          </button>
        );
      })}
    </div>
  );
}
