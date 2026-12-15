'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useLocaleStore } from '@/lib/stores/localeStore';

export default function PaperFigure({ file, title }: { file: string; title: string }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const [actualSize, setActualSize] = useState(false);
  const zh = useLocaleStore(state => state.locale === 'zh');
  const [width, height] = file === 'deep-hedging.png' ? [2012, 849] : [1485, 520];
  const src = '/papers/' + file;

  return (
    <figure className="my-4">
      <button type="button" className="group relative block w-full cursor-zoom-in rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white focus-visible:outline-accent"
        onClick={() => viewer.current?.showModal()} aria-haspopup="dialog"
        aria-label={(zh ? '放大图片' : 'Enlarge figure') + ' · ' + title}>
        <Image src={src} alt={title} width={width} height={height} className="block h-auto w-full rounded-lg" />
        <Maximize2 aria-hidden size={22} className="absolute top-1 right-1 p-1 bg-white/90 text-slate-600 rounded group-hover:text-accent" />
      </button>
      <dialog ref={viewer} aria-label={title} style={{ width }} className="paper-viewer m-auto overflow-hidden bg-white rounded-xl shadow-2xl backdrop:bg-black/75"
        onClose={() => setActualSize(false)}
        onClick={e => { if (e.target === e.currentTarget) viewer.current?.close(); }}>
        <div className="flex justify-end gap-2 p-1 text-slate-800 bg-white">
          <button type="button" className="p-2 rounded-lg hover:bg-slate-100 focus-visible:outline-accent"
            aria-label={actualSize ? (zh ? '适应窗口' : 'Fit window') : (zh ? '原始尺寸' : 'Actual size')}
            onClick={() => setActualSize(value => !value)}>
            {actualSize ? <ZoomOut size={20}/> : <ZoomIn size={20}/>}
          </button>
          <button type="button" autoFocus aria-label={zh ? '关闭' : 'Close'} onClick={() => viewer.current?.close()}
            className="p-2 rounded-lg hover:bg-slate-100 focus-visible:outline-accent"><X size={20}/></button>
        </div>
        <div className="overflow-auto overscroll-contain max-h-[calc(90dvh-48px)]" tabIndex={0}>
          <Image src={src} alt={title} width={width} height={height} style={actualSize ? { width } : undefined} className={actualSize ? 'block max-w-none h-auto' : 'block h-auto w-full max-h-[calc(90dvh-48px)] object-contain'} />
        </div>
      </dialog>
    </figure>
  );
}
