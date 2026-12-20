"use client";

import ModernFullWidthHero from './ModernFullWidthHero';
import Image from 'next/image';
import Link from 'next/link';
import { getSafeImageSrc } from '@/lib/images';
import { timeAgo } from '@/lib/news-utils';

interface NewsItem { id: string; title: string; image?: string; source?: string; summary?: string; created_at?: string; image_position?: string; }

export default function HighlightNewsCarousel({ news }: { news: NewsItem[] }) {
    if (!news || news.length === 0) return null;
    const [lead, ...secondary] = news.slice(0, 5);


    return <section aria-label="Notícias em destaque" className="mb-7 space-y-5">
        <ModernFullWidthHero article={lead} />

        {secondary.length > 0 && <div className="grid grid-cols-2 gap-3">
            {secondary.map(article => <Link key={article.id} href={`/news/${article.id}`} className="group min-w-0 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
                {article.image && <div className="relative aspect-video w-full overflow-hidden bg-zinc-100">
                    <Image src={getSafeImageSrc(article.image)} alt={article.title} fill sizes="50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.025]" style={{ objectPosition: article.image_position || 'center 35%' }} loading="lazy" quality={60} />
                </div>}
                <div className="p-3">
                    <h2 className="text-pretty text-[15px] font-extrabold leading-[1.25] text-zinc-900">{article.title.replace(/\*\*/g, '').trim()}</h2>
                    <p className="mt-2 truncate text-xs font-semibold text-zinc-500">{article.source || 'Fogão 360°'} · {timeAgo(article.created_at)}</p>
                </div>
            </Link>)}
        </div>}
    </section>;
}
