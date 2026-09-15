"use client";
/* Articles — reader route. Loads the library (cache-first, then the
   articles_api server list) and mounts the full Reader for one article. */
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useVocab } from "@/lib/store";
import {
  Article, EdgeResult,
  FALLBACK_ARTICLES, artApi, loadCache, saveCache, clearCache, mapArticles,
  uidOf, runMigrations,
} from "@/lib/articles";
import Reader from "@/components/articles/Reader";

/* the reader is immersive: no sidebar, just the way back */
export default function ArticleReaderPage() {
  return <ReaderRoute />;
}

function ReaderRoute() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(String(params?.id ?? ""));
  const v = useVocab();
  const uid = uidOf(v.user);

  const [articles, setArticles] = useState<Article[] | null>(null);
  const [ai, setAi] = useState(true);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [liked, setLiked] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [banned, setBanned] = useState(false);
  const [resume, setResume] = useState(false);

  useEffect(() => {
    try { setResume(new URLSearchParams(location.search).get("resume") === "1"); } catch {}
  }, []);

  useEffect(() => {
    if (!v.ready) return;
    let alive = true;
    runMigrations(uid);
    const cached = loadCache(uid);
    if (cached) {
      setArticles(cached.articles);
      setCounts(cached.counts);
      setLiked(cached.liked);
      setSaved(cached.saved);
      setAi(cached.ai);
    }
    (async () => {
      const d = await artApi("list");
      if (!alive) return;
      if (!d || !d.ok) { if (!cached) setArticles(FALLBACK_ARTICLES); return; }
      if (d.access === false) { setLocked(true); setArticles([]); clearCache(uid); return; }
      if (Array.isArray(d.articles) && d.articles.length) {
        setArticles(mapArticles(d.articles));
        setCounts((d.counts as Record<string, number>) || {});
        setLiked((d.liked as string[]) || []);
        setSaved((d.saved as string[]) || []);
        setAi(d.ai !== undefined ? !!d.ai : true);
        setBanned(!!d.banned);
        saveCache(uid, d as EdgeResult);
      } else if (!cached) {
        setArticles(FALLBACK_ARTICLES);
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.ready, uid]);

  if (locked) {
    return (
      <main className="wrap py-8 lg:py-10">
        <div className="max-w-[420px] mx-auto text-center card p-9 mt-14">
          <h2 className="font-display text-[25px] font-semibold">Articles are locked</h2>
          <p className="text-ink-2 text-[14.5px] leading-relaxed mt-2 mb-6 font-light">Access to the Articles section is granted by the admin. Ask the admin to enable it for your account.</p>
          <Link href="/dashboard" className="btn btn-primary">Back to app</Link>
        </div>
      </main>
    );
  }

  if (articles === null) {
    return (
      <main className="wrap py-8 lg:py-10">
        <div className="max-w-[760px] mx-auto animate-pulse">
          <div className="h-3 w-24 bg-paper-3 rounded" />
          <div className="h-9 w-4/5 bg-paper-3 rounded mt-5" />
          <div className="h-3 w-32 bg-paper-3 rounded mt-4" />
          <div className="mt-8 space-y-3">
            {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-4 w-full bg-paper-3 rounded" />)}
          </div>
        </div>
      </main>
    );
  }

  const article = articles.find((a) => a.id === id);
  if (!article) {
    return (
      <main className="wrap py-8 lg:py-10">
        <div className="text-center py-20">
          <h1 className="font-display text-[28px] font-semibold">Article not found</h1>
          <p className="text-ink-3 text-[14.5px] mt-3 font-light">It may have been removed, or the link is wrong.</p>
          <Link href="/articles" className="btn btn-primary mt-6 inline-flex">← Back to articles</Link>
        </div>
      </main>
    );
  }

  return (
    <Reader
      key={article.id}
      article={article}
      articles={articles}
      uid={uid}
      ai={ai}
      liked0={liked.includes(article.id)}
      saved0={saved.includes(article.id)}
      likeCount0={counts[article.id] || 0}
      banned0={banned}
      resume={resume}
    />
  );
}
