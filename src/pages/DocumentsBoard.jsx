import React from 'react';
import { Construction, Pin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './DocumentsBoard.css';

const notes = [
  ['vault', 'soon', 'folders', '-rotate-2'],
  ['review', 'review', 'contracts', 'rotate-1'],
  ['share', 'share', 'links', '-rotate-1'],
];

export default function DocumentsBoard() {
  const { t } = useTranslation();
  const copy = key => t('documentsBoard.' + key);

  return (
    <section className="documents-board space-y-6" aria-labelledby="board-heading">
      <header className="relative isolate overflow-hidden rounded-3xl bg-neutral-950 p-6 text-white sm:p-8">
        <div aria-hidden="true" className="absolute -end-10 -top-32 -z-10 h-56 w-56 rounded-full border-[22px] border-white/10" />
        <div aria-hidden="true" className="absolute end-20 -bottom-24 -z-10 h-48 w-48 rounded-full border border-white/15" />
        <h1 className="text-4xl sm:text-5xl">{t('company.documents')}</h1>
        <p className="mt-3 max-w-lg text-sm font-medium leading-6 text-white/75">{copy('intro')}</p>
      </header>
      <div className="document-grid rounded-3xl border bg-card px-5 py-12 text-center shadow-sm sm:px-10 sm:py-16">
        <div className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-2 text-[11px] font-semibold uppercase tracking-[.18em] text-muted-foreground">
          <Construction size={15} aria-hidden="true" />{copy('progress')}
        </div>
        <div className="mx-auto mt-8 grid max-w-4xl gap-6 text-start md:grid-cols-3 md:gap-5">
          {notes.map(([label, title, body, tilt]) => (
            <article key={label} className={'relative rounded-2xl border bg-background px-5 pb-5 pt-7 shadow-[0_18px_30px_-22px_rgba(0,0,0,0.35)] ' + tilt}>
              <div aria-hidden="true" className="absolute inset-x-0 -top-2 flex justify-center">
                <Pin size={16} className="-rotate-45" />
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-muted-foreground">{copy(label)}</p>
              <h3 className="mt-2 text-2xl">{copy(title)}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy(body)}</p>
            </article>
          ))}
        </div>
        <h2 id="board-heading" className="mt-12 text-3xl">{copy('heading')}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">{copy('detail')}</p>
      </div>
    </section>
  );
}
