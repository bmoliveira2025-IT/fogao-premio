"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Star } from "lucide-react";
import LightNewsRow from "./LightNewsRow";
import StandardNewsCard from "./StandardNewsCard";

interface Article {
  id: string;
  title: string;
  summary?: string;
  source?: string;
  created_at: string;
  image?: string;
}

const topics = {
  Todas: null,
  Mercado: /\b(contrat\w*|reforcos?|venda|mercado|proposta|salario|compra|janela|transferencia\w*|emprestimo|negocia\w*)\b/,
  Jogos: /\b(jogos?|partidas?|campeonato|libertadores|copa|brasileirao|vitoria|derrota|empate|gol|gols|escalacao|arbitragem|rodada|placar)\b/,
  Clube: /\b(clube|ct|treino\w*|textor|diretoria|bastidores|patrocinio|camisa|ingressos?|socios?|torcida|saf|presidente)\b/,
};
type Topic = keyof typeof topics;
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const batch = 12;

export default function NewsContent({ initialNews, layout = "archive" }: {
  initialNews: Article[];
  layout?: "archive" | "mobile" | "desktop";
}) {
  const [topic, setTopic] = useState<Topic>("Todas");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(batch);
  const more = useRef<HTMLButtonElement>(null);
  const term = normalize(query.trim());
  const pattern = topics[topic];
  const archive = layout === "archive";
  const filtering = Boolean(term || pattern);
  const results = filtering ? initialNews.filter(item => {
    const text = normalize(item.title + " " + (item.summary || ""));
    return (!pattern || pattern.test(text)) && (text + " " + normalize(item.source || "")).includes(term);
  }) : initialNews.slice(archive ? 0 : layout === "mobile" ? 3 : 5);
  const hasMore = limit < results.length;

  useEffect(() => {
    if (!more.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setLimit(limit + batch);
    }, { rootMargin: "180px" });
    observer.observe(more.current);
    return () => observer.disconnect();
  }, [limit, hasMore]);

  const Heading = archive ? "h1" : "h2";
  return (
    <section className={archive ? "mx-auto max-w-7xl px-4 py-8 lg:px-8" : "pb-8"}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Heading className="flex items-center gap-2 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          <Star aria-hidden className="size-6 fill-current" strokeWidth={1} />
          {archive ? "Notícias do Botafogo" : "Últimas notícias"}
        </Heading>
        <label className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-foreground/20 bg-background px-3 text-foreground focus-within:ring-2 focus-within:ring-amber-500 sm:w-72">
          <Search size={18} aria-hidden />
          <input type="search" aria-label="Buscar notícias" placeholder="Buscar por assunto ou fonte" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-foreground/60"
            value={query} onChange={event => { setQuery(event.target.value); setLimit(batch); }} />
        </label>
      </div>
      <div className="mt-3 mb-5 flex justify-between border-b border-foreground/15 sm:justify-start sm:gap-8">
        {(Object.keys(topics) as Topic[]).map(name => (
          <button key={name} aria-pressed={topic === name}
            onClick={() => { setTopic(name); setLimit(batch); }}
            className="min-h-11 border-b-[3px] border-transparent px-1 text-sm font-bold text-foreground/70 hover:text-foreground aria-pressed:border-amber-500 aria-pressed:text-foreground">
            {name}
          </button>
        ))}
      </div>
      <div role="status" className="text-sm text-foreground">
        {filtering && <div className="mb-4 flex items-center justify-between gap-3">
          {results.length === 0 ? "Nenhuma notícia encontrada." : results.length === 1 ? "1 notícia" : results.length + " notícias"}
          <button className="shrink-0 py-2 font-bold underline underline-offset-4" onClick={() => { setQuery(""); setTopic("Todas"); setLimit(batch); }}>Limpar filtros</button>
        </div>}
        {!filtering && !results.length && (initialNews.length ? "Você já viu todos os destaques." : "Nenhuma notícia disponível no momento.")}
      </div>
      <div className={layout === "desktop" ? "overflow-hidden rounded-2xl bg-zinc-950" : "grid items-start gap-4 md:grid-cols-2"}>
        {results.slice(0, limit).map(article => layout === "desktop"
          ? <StandardNewsCard key={article.id} article={article} />
          : <LightNewsRow key={article.id} article={article} />)}
      </div>
      {hasMore && <button ref={more} onClick={() => setLimit(limit + batch)} className="mx-auto mt-5 block p-3 font-bold text-foreground">Carregar mais notícias</button>}
    </section>
  );
}
