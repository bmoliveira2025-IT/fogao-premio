"use client";

import Image from 'next/image';
import Link from 'next/link';
import { getSafeImageSrc } from '@/lib/images';
import { timeAgoVerbose, detectCategoryKey, CATEGORY_LABELS, cleanMarkdown } from '@/lib/news-utils';

interface NewsItem { id: string; title: string; image?: string; source?: string; summary?: string; created_at?: string; image_position?: string; }

export default function ModernFullWidthHero({ article }: { article: NewsItem }) {
    if (!article) return null;
    const categoryKey = detectCategoryKey(article.title || '');
    return (
        <Link href={`/news/${article.id}`} className="group relative isolate flex min-h-[370px] flex-col justify-end overflow-hidden rounded-2xl bg-zinc-950 sm:min-h-[460px] xl:min-h-[520px]">
            {article.image && <div className="absolute inset-0 -z-20">
                <Image src={getSafeImageSrc(article.image)} alt={article.title} fill priority sizes="(min-width: 1280px) 900px, (min-width: 1024px) 66vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]" style={{ objectPosition: article.image_position || 'center 35%' }} quality={75} />
            </div>}
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/60 to-black/10" />
            <span className="absolute left-4 top-4 rounded bg-amber-400 px-3 py-1.5 text-[11px] font-black uppercase tracking-widest text-black sm:left-7 sm:top-7">★ Em destaque</span>
            <div className="px-5 pb-6 pt-36 sm:px-7 sm:pb-8 sm:pt-48 bg-gradient-to-t from-black via-black/75 to-transparent">
                <p className="mb-3 text-[11px] font-black uppercase tracking-[0.16em] text-amber-400">
                    {categoryKey ? CATEGORY_LABELS[categoryKey] : 'Botafogo'}<span className="mx-2 text-zinc-600">/</span><span className="text-zinc-200">{article.source || 'Fogão 360°'} · {timeAgoVerbose(article.created_at)}</span>
                </p>
                <h1 className="max-w-4xl text-2xl font-black leading-[1.12] tracking-[-0.025em] text-white sm:text-3xl lg:text-4xl xl:text-[42px] text-balance">{cleanMarkdown(article.title)}</h1>
                {article.summary && <p className="mt-3 hidden sm:line-clamp-2 max-w-3xl text-sm leading-6 text-zinc-200 sm:text-base">{cleanMarkdown(article.summary)}</p>}
            </div>
        </Link>
    );
}
