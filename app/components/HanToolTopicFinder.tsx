"use client";
import { useEffect, useState } from "react";
import groups from "../hantool-guide.json";
import styles from "./HanToolMagazine.module.css";

const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/\s+/gu, "");
const topics = groups.flatMap(group => group.topics.map((topic, index) => ({
  ...topic, label: group.label, target: group.id + "-tip-" + (index + 1),
  fields: [group.label, topic.title, topic.body].map(normalize)
})));
const HISTORY_KEY = "hantoolTopicQuery";

export function HanToolTopicFinder() {
  const [query, setQuery] = useState("");
  useEffect(() => {
    const readState = () => {
      const saved = window.history.state?.[HISTORY_KEY];
      setQuery(typeof saved === "string" ? saved : "");
    };
    readState();
    window.addEventListener("popstate", readState);
    return () => window.removeEventListener("popstate", readState);
  }, []);
  const updateQuery = (next: string) => {
    setQuery(next);
    if (typeof window !== "undefined") {
      window.history.replaceState({ ...(window.history.state ?? {}), [HISTORY_KEY]: next }, "");
    }
  };
  const terms = query.trim().split(/\s+/u).map(normalize).filter(Boolean);
  const results = terms.length ? topics.filter(topic => terms.every(term => topic.fields.some(field => field.includes(term)))) : [];
  return <section className={styles.finder}><div className={styles.shell}>
    <h2>기능 사용법 찾기</h2>
    <label htmlFor="guide-search">{topics.length}개 설명 항목에서 검색</label>
    <input id="guide-search" type="search" value={query} placeholder="예: 화면 녹화, 자막, 한영" onChange={e => updateQuery(e.target.value)} />
    <div className={styles.suggestions}>{["화면 녹화", "자막", "한영"].map(s => <button key={s} onClick={() => updateQuery(s)}>{s}</button>)}<a href="/apps/hantool/manual">전체 설명서 열기</a></div>
    <p aria-live="polite">{terms.length > 0 && (results.length ? results.length+"개 항목을 찾았습니다." : "일치하는 항목이 없습니다. 짧은 기능명으로 다시 찾아보세요.")}</p>
    {results.length > 0 && <ul>{results.map(r => <li key={r.target}><a href={"/apps/hantool/manual#"+r.target}><small>{r.label}</small>{r.title}</a></li>)}</ul>}
  </div></section>;
}
