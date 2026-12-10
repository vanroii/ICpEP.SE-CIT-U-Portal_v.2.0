'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Crop, FlipHorizontal, FlipVertical, RotateCcw, RotateCw, Undo2, Upload } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

type CropT = { x: number; y: number; w: number; h: number };
type Edits = { ratio: string; rot: number; flipH: boolean; flipV: boolean; zoom: number; angle: number; crop?: CropT };
type Item = { id: string; src: string; url: string; edits: Edits; name: string };
const DEF: Edits = { ratio: 'original', rot: 0, flipH: false, flipV: false, zoom: 1, angle: 0 };
const RATIOS = [['original', 'Original'], ['1:1', '1:1'], ['4:5', '4:5'], ['16:9', '16:9'], ['free', 'Free']];

function draw(canvas: HTMLCanvasElement, img: HTMLImageElement, e: Edits, maxSide: number, applyCrop = false) {
  const odd = e.rot % 2 !== 0;
  const bw = odd ? img.naturalHeight : img.naturalWidth, bh = odd ? img.naturalWidth : img.naturalHeight;
  const r = e.ratio === '1:1' ? 1 : e.ratio === '4:5' ? 0.8 : e.ratio === '16:9' ? 16 / 9 : bw / bh;
  let cw = bw, ch = bh;
  if (e.ratio !== 'original' && e.ratio !== 'free') { if (bw / bh > r) cw = bh * r; else ch = bw / r; }
  const k = Math.min(1, maxSide / Math.max(cw, ch));
  canvas.width = Math.round(cw * k); canvas.height = Math.round(ch * k);
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const a = (Math.abs(e.angle) * Math.PI) / 180;
  const fit = Math.cos(a) + Math.sin(a) * Math.max(cw / ch, ch / cw); // keep corners filled when straightening
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(((e.rot * 90 + e.angle) * Math.PI) / 180);
  ctx.scale(e.flipH ? -1 : 1, e.flipV ? -1 : 1);
  ctx.scale(k * e.zoom * fit, k * e.zoom * fit);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  ctx.restore();
  if (applyCrop && e.ratio === 'free' && e.crop) {
    const c = e.crop, sx = Math.round(c.x * canvas.width), sy = Math.round(c.y * canvas.height);
    const sw = Math.max(1, Math.round(c.w * canvas.width)), sh = Math.max(1, Math.round(c.h * canvas.height));
    const data = ctx.getImageData(sx, sy, sw, sh);
    canvas.width = sw; canvas.height = sh;
    canvas.getContext('2d')!.putImageData(data, 0, 0);
  }
}

type Drag = { mode: string; sx: number; sy: number; c: CropT } | null;
function CropBox({ crop, onChange, box }: { crop: CropT; onChange: (c: CropT) => void; box: React.RefObject<HTMLDivElement> }) {
  const drag = useRef<Drag>(null);
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const down = (mode: string) => (ev: React.PointerEvent) => { ev.preventDefault(); ev.stopPropagation(); (ev.target as HTMLElement).setPointerCapture(ev.pointerId); drag.current = { mode, sx: ev.clientX, sy: ev.clientY, c: crop }; };
  const move = (ev: React.PointerEvent) => {
    const d = drag.current; const r = box.current?.getBoundingClientRect(); if (!d || !r) return;
    const dx = (ev.clientX - d.sx) / r.width, dy = (ev.clientY - d.sy) / r.height, MIN = 0.08;
    let { x, y, w, h } = d.c;
    if (d.mode === 'move') { x = clamp(x + dx, 0, 1 - w); y = clamp(y + dy, 0, 1 - h); }
    else {
      if (d.mode.includes('w')) { const nx = clamp(x + dx, 0, x + w - MIN); w = w + (x - nx); x = nx; }
      if (d.mode.includes('e')) w = clamp(w + dx, MIN, 1 - x);
      if (d.mode.includes('n')) { const ny = clamp(y + dy, 0, y + h - MIN); h = h + (y - ny); y = ny; }
      if (d.mode.includes('s')) h = clamp(h + dy, MIN, 1 - y);
    }
    onChange({ x, y, w, h });
  };
  const up = () => { drag.current = null; };
  const hs = [['nw', 'left-0 top-0 cursor-nwse-resize'], ['ne', 'right-0 top-0 cursor-nesw-resize'], ['sw', 'left-0 bottom-0 cursor-nesw-resize'], ['se', 'right-0 bottom-0 cursor-nwse-resize'], ['n', 'left-1/2 top-0 cursor-ns-resize'], ['s', 'left-1/2 bottom-0 cursor-ns-resize'], ['w', 'left-0 top-1/2 cursor-ew-resize'], ['e', 'right-0 top-1/2 cursor-ew-resize']];
  return (
    <div className="absolute inset-0 touch-none" onPointerMove={move} onPointerUp={up}>
      <div onPointerDown={down('move')} className="absolute cursor-move border-2 border-white" style={{ left: `${crop.x * 100}%`, top: `${crop.y * 100}%`, width: `${crop.w * 100}%`, height: `${crop.h * 100}%`, boxShadow: '0 0 0 9999px rgba(0,0,0,.55)' }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">{Array.from({ length: 9 }).map((_, i) => <span key={i} className="border border-white/35" />)}</div>
        {hs.map(([m, c]) => <span key={m} onPointerDown={down(m)} className={`absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-charcoal bg-white ${c}`} />)}
      </div>
    </div>
  );
}

const uid = () => Math.random().toString(36).slice(2, 10);

export function MediaEditor({ initial = [], userId, multiple: multipleProp = true, onChange }: { initial?: string[]; userId?: string; multiple?: boolean; onChange?: (urls: string[]) => void }) {
  const [multiple, setMultiple] = useState(multipleProp);
  const [items, setItems] = useState<Item[]>(initial.map((u) => ({ id: uid(), src: u, url: u, edits: DEF, name: 'image' })));
  const [sel, setSel] = useState<string | null>(initial.length ? null : null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const cur = items.find((i) => i.id === sel) || null;
  const [draft, setDraft] = useState<Edits>(DEF);
  const [dims, setDims] = useState('');
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  useEffect(() => {
    onChangeRef.current?.(items.map((i) => i.url).filter((u) => u.startsWith('http')));
  }, [items]);
  const measure = () => { const c = canvas.current; if (!c) return; const g = (a: number, b: number): number => (b ? g(b, a % b) : a); const d = g(c.width, c.height) || 1; setDims(`${c.width} × ${c.height} px · ${c.width / d}:${c.height / d}`); };

  useEffect(() => {
    if (!cur) return;
    setDraft(cur.edits);
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => { imgRef.current = im; if (canvas.current) { draw(canvas.current, im, cur.edits, 900); measure(); } };
    im.src = cur.src;
  }, [cur?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const redraw = useCallback((e: Edits) => { setDraft(e); if (imgRef.current && canvas.current) { draw(canvas.current, imgRef.current, e, 900); measure(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const upload = async (blob: Blob): Promise<string> => {
    if (!userId) return URL.createObjectURL(blob);
    const sb = supabaseBrowser();
    const path = `${userId}/${Date.now()}-${uid()}.jpg`;
    const { error } = await sb.storage.from('media').upload(path, blob, { contentType: 'image/jpeg' });
    if (error) throw error;
    return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setErr(''); setBusy(true);
    try {
      const next: Item[] = [];
      for (const f of Array.from(multiple ? files : [files[0]])) {
        if (!f.type.startsWith('image/')) continue;
        if (f.size > 8 * 1024 * 1024) { setErr('Images must be 8 MB or smaller.'); continue; }
        const src = URL.createObjectURL(f);
        next.push({ id: uid(), src, url: await upload(f), edits: DEF, name: f.name });
      }
      setItems((p) => (multiple ? [...p, ...next] : next));
      if (next[0]) setSel(next[0].id);
    } catch (e: any) { setErr(e?.message || 'Upload failed.'); }
    setBusy(false);
  };

  const apply = async (nextId: string | null = null) => {
    if (!cur || !canvas.current || !imgRef.current) return;
    setBusy(true); setErr('');
    try {
      const full = document.createElement('canvas');
      draw(full, imgRef.current, draft, 1800, true);
      const blob: Blob = await new Promise((res, rej) => full.toBlob((b) => (b ? res(b) : rej(new Error('Could not render image'))), 'image/jpeg', 0.9));
      const url = await upload(blob);
      setItems((p) => p.map((i) => (i.id === cur.id ? { ...i, url, src: i.src, edits: draft } : i)));
      setSel(nextId);
    } catch (e: any) { setErr(e?.message || 'Could not save edits. (Images from another origin cannot be edited.)'); }
    setBusy(false);
  };

  const remove = (id: string) => { setItems((p) => p.filter((i) => i.id !== id)); if (sel === id) setSel(null); };
  const set = (patch: Partial<Edits>) => {
    const next = { ...draft, ...patch };
    if (patch.ratio) next.crop = patch.ratio === 'free' ? draft.crop || { x: 0.1, y: 0.1, w: 0.8, h: 0.8 } : undefined;
    else if ('rot' in patch || 'flipH' in patch || 'flipV' in patch) next.crop = draft.ratio === 'free' ? { x: 0.1, y: 0.1, w: 0.8, h: 0.8 } : undefined; // geometry changed – reset box
    redraw(next);
  };

  return (
    <div className="space-y-3">
      <input type="hidden" name="media" value={JSON.stringify(items.map((i) => ({ url: i.url, edits: i.edits })))} />
      <div className="rounded-xl border border-line bg-surface p-3.5">
        <p className="text-[13px] font-semibold text-ink">Images</p>
        <div className="mt-1.5 flex gap-4 text-[13px] text-ink">
          <label className="flex cursor-pointer items-center gap-2"><input type="radio" checked={!multiple} onChange={() => { setMultiple(false); setItems((p) => p.slice(0, 1)); }} className="accent-brand" /> Single image</label>
          <label className="flex cursor-pointer items-center gap-2"><input type="radio" checked={multiple} onChange={() => setMultiple(true)} className="accent-brand" /> Multiple images</label>
        </div>
        {!cur && (
          <label className="mt-3 flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-line bg-surface2 px-3 py-4 text-center hover:border-brand">
            <Upload size={18} className="text-ink" />
            <span className="text-[13px] font-medium text-ink">Drag &amp; drop images here</span>
            <span className="text-[11px] text-muted">Browse files · JPG/PNG · up to 5 MB each · max 10 images</span>
            <input type="file" accept="image/png,image/jpeg" multiple={multiple} className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
          </label>
        )}
      {err && <p className="text-xs text-red-500">{err}</p>}
      {cur && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4" style={{ background: 'linear-gradient(135deg,#231F20 0%,#1C3345 35%,#1B9BEF 100%)' }}>
        <div className="max-h-full w-full max-w-[1040px] overflow-y-auto rounded-3xl bg-surface shadow-pop">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <button type="button" className="btn-secondary btn-sm" onClick={() => setSel(null)}>Cancel</button>
            <p className="text-[13px] font-semibold text-ink">Edit image</p>
            <button type="button" disabled={busy} className="btn-primary btn-sm px-5" onClick={() => apply()}>{busy ? 'Saving…' : 'Done'}</button>
          </div>
          <div className="grid lg:grid-cols-[1fr_340px]">
            <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden bg-gradient-to-br from-charcoal via-navy to-brand p-6">
              <span className="absolute left-4 top-4 rounded bg-brand px-2 py-1 text-[11px] font-medium text-white">{dims}</span>
              <div ref={wrap} className="relative">
                <canvas ref={canvas} className="block max-h-[400px] max-w-full" />
                {draft.ratio === 'free' && draft.crop ? (
                  <CropBox crop={draft.crop} box={wrap} onChange={(c) => setDraft((d) => ({ ...d, crop: c }))} />
                ) : (
                  <div aria-hidden className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 border-2 border-white">
                    {Array.from({ length: 9 }).map((_, i) => <span key={i} className="border border-white/25" />)}
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-4 p-5 text-xs">
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-brand">Aspect ratio</p>
                {draft.ratio === 'free' && <p className="mb-1.5 text-[11px] text-faint">Drag the box or its handles to crop freely.</p>}
                <div className="flex flex-wrap gap-1.5">{RATIOS.map(([k, l]) => <button key={k} type="button" onClick={() => set({ ratio: k })} className={cn('chip', draft.ratio === k && 'chip-active')}>{l}</button>)}</div>
              </div>
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-brand">Rotate</p>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" className="btn-secondary h-9 justify-center gap-1.5" onClick={() => set({ rot: (draft.rot + 3) % 4 })}><RotateCcw size={14} /> Left</button>
                  <button type="button" className="btn-secondary h-9 justify-center gap-1.5" onClick={() => set({ rot: (draft.rot + 1) % 4 })}><RotateCw size={14} /> Right</button>
                </div>
              </div>
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-brand">Flip</p>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" className={cn('btn-secondary h-9 justify-center gap-1.5', draft.flipH && 'border-brand')} onClick={() => set({ flipH: !draft.flipH })}><FlipHorizontal size={14} /> Horizontal</button>
                  <button type="button" className={cn('btn-secondary h-9 justify-center gap-1.5', draft.flipV && 'border-brand')} onClick={() => set({ flipV: !draft.flipV })}><FlipVertical size={14} /> Vertical</button>
                </div>
              </div>
              <div><div className="flex justify-between text-[11px] text-brand"><span>Zoom</span><span>{draft.zoom.toFixed(1)}×</span></div><input type="range" min={1} max={3} step={0.01} value={draft.zoom} onChange={(e) => set({ zoom: Number(e.target.value) })} className="mt-1 w-full accent-brand" /></div>
              <div><div className="flex justify-between text-[11px] text-brand"><span>Straighten</span><span>{draft.angle}°</span></div><input type="range" min={-30} max={30} step={1} value={draft.angle} onChange={(e) => set({ angle: Number(e.target.value) })} className="mt-1 w-full accent-brand" /></div>
              <button type="button" className="btn-secondary h-9 px-4" onClick={() => redraw(DEF)}><Undo2 size={13} className="mr-1.5" /> Reset</button>
            </div>
          </div>
          <div className="flex items-center gap-2.5 border-t border-line px-5 py-4">
            {items.map((i, n) => (
              <button key={i.id} type="button" onClick={() => (i.id === cur.id ? null : apply(i.id))} className={cn('flex h-14 w-14 items-center justify-center rounded-xl bg-tint text-[11px] font-semibold text-brand-dark', i.id === cur.id ? 'border-2 border-brand' : 'border border-line')}>{n + 1}</button>
            ))}
            {multiple && items.length < 10 && <label className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-xl border border-dashed border-line text-lg text-muted">+<input type="file" accept="image/png,image/jpeg" multiple className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} /></label>}
            <p className="ml-auto text-[11px] text-faint">Edits apply per image · drag to reorder</p>
          </div>
        </div>
        </div>
      )}
      {items.length > 0 && (
        <div className="mt-3">
          <div className="grid grid-cols-3 gap-2">
            {items.map((i, idx) => (
              <div key={i.id} className={cn('relative aspect-square overflow-hidden rounded-xl border-2', sel === i.id ? 'border-brand' : 'border-transparent')}>
                <button type="button" onClick={() => setSel(i.id)} className="h-full w-full" title="Edit">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.url} alt="" className="h-full w-full object-cover" />
                </button>
                {idx === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-brand px-1.5 text-[10px] font-semibold text-white">Cover</span>}
                <button type="button" aria-label="Remove" onClick={() => remove(i.id)} className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[11px] leading-none text-white">×</button>
                <span className="absolute bottom-1.5 left-1.5 flex h-5 w-5 items-center justify-center rounded bg-white text-[10px] font-semibold text-ink">{idx + 1}</span>
              </div>
            ))}
            {multiple && !cur && items.length < 10 && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-line text-xs text-muted hover:border-brand">
                <span className="text-lg leading-none text-ink">+</span>Add more
                <input type="file" accept="image/png,image/jpeg" multiple className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
              </label>
            )}
          </div>
          <p className="mt-2 text-[11px] leading-snug text-muted">Drag thumbnails to reorder · first image is the cover · each image can be cropped, rotated or flipped before publishing.</p>
          <div className="mt-2.5 flex gap-2">
            <button type="button" onClick={() => setSel(sel ? null : items[0].id)} className="btn-secondary btn-sm gap-1.5"><Crop size={14} /> Edit image</button>
            <button type="button" onClick={() => { setItems([]); setSel(null); }} className="btn-secondary btn-sm">Remove all</button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
