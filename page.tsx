 "use client";

import { useEffect, useMemo, useState } from "react";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { Heart, MapPin, ShoppingBag, Utensils, Sparkles, Plus, Link as LinkIcon, Image as ImageIcon, CalendarDays, Wallet, Camera, Trash2, Check, Plane } from "lucide-react";

type Category = "place" | "food" | "shopping" | "experience";
type Idea = { id: string; title: string; category: Category; note: string | null; url: string | null; image_url: string | null; added_by: string; priority: string; done: boolean; created_at: string };

const categories: { id: Category; label: string; icon: typeof MapPin }[] = [
  { id: "place", label: "行きたい場所", icon: MapPin },
  { id: "food", label: "食べたいもの", icon: Utensils },
  { id: "shopping", label: "買いたいもの", icon: ShoppingBag },
  { id: "experience", label: "やりたいこと", icon: Sparkles }
];

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

export default function Home() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [tab, setTab] = useState<"all" | Category>("all");
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("place");
  const [note, setNote] = useState("");
  const [link, setLink] = useState("");
  const [who, setWho] = useState("ゆめ");
  const [priority, setPriority] = useState("行きたい！");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [demo, setDemo] = useState(false);

  async function load() {
    if (!supabase) { setDemo(true); setLoading(false); return; }
    const { data, error } = await supabase.from("ideas").select("*").order("created_at", { ascending: false });
    if (error) setError("共有データを読み込めません。Supabaseの設定を確認してください。");
    else setIdeas((data ?? []) as Idea[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
    if (!supabase) return;
    const channel = supabase.channel("ideas-live").on("postgres_changes", { event: "*", schema: "public", table: "ideas" }, () => load()).subscribe();
    return () => { supabase?.removeChannel(channel); };
  }, []);

  const filtered = useMemo(() => tab === "all" ? ideas : ideas.filter(x => x.category === tab), [ideas, tab]);

  async function addIdea(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    if (!supabase) {
      setError("現在はプレビュー表示です。共有保存を有効にするにはSupabaseの接続が必要です。");
      return;
    }
    const { error } = await supabase.from("ideas").insert({
      title: title.trim(), category, note: note.trim() || null, url: link.trim() || null,
      added_by: who, priority, done: false
    });
    if (error) setError("追加できませんでした。データベースの設定を確認してください。");
    else { setTitle(""); setNote(""); setLink(""); setShowForm(false); setError(""); await load(); }
  }

  async function toggleDone(idea: Idea) {
    if (!supabase) return;
    await supabase.from("ideas").update({ done: !idea.done }).eq("id", idea.id);
    await load();
  }
  async function removeIdea(id: string) {
    if (!supabase || !confirm("このアイデアを削除しますか？")) return;
    await supabase.from("ideas").delete().eq("id", id); await load();
  }

  return <main className="shell">
    <header className="hero">
      <div className="topline"><span>YUME & MOM</span><span className="trip-pill">KOREA TRIP · 2027</span></div>
      <div className="hero-copy">
        <div className="eyebrow">A LITTLE TRIP, A LOT OF MEMORIES</div>
        <h1>Our Seoul<br/><em>Trip ♡</em></h1>
        <p>ふたりで見つけて、ふたりで決める。<br/>韓国旅行の「好き」をここに集めよう。</p>
        <button className="primary hero-add" onClick={() => setShowForm(true)}><Plus size={17}/> アイデアを追加する</button>
      </div>
      <div className="hero-sticker">SEOUL<br/><span>우리의 여행</span></div>
      <div className="sparkle s1">✳</div><div className="sparkle s2">✧</div>
    </header>

    <section className="intro-row">
      <div><div className="section-kicker">OUR SHARED WISHLIST</div><h2>ふたりのやりたいこと</h2><p>思いついたら、写真やリンクと一緒に気軽に追加。</p></div>
      <div className="count"><strong>{ideas.length}</strong><span>IDEAS</span></div>
    </section>

    <nav className="tabs">
      <button className={tab === "all" ? "active" : ""} onClick={() => setTab("all")}>すべて</button>
      {categories.map(c => <button key={c.id} className={tab === c.id ? "active" : ""} onClick={() => setTab(c.id)}>{c.label}</button>)}
    </nav>

    {error && <div className="notice">{error}</div>}
    {demo && <div className="notice demo">これはデザインプレビューです。複数端末で共有するには、Supabaseを接続して公開設定を行います。</div>}

    {loading ? <div className="empty">読み込み中…</div> : filtered.length === 0 ? <div className="empty-card"><div className="empty-icon"><Heart/></div><h3>最初のアイデアを追加しよう ♡</h3><p>行きたいカフェ、食べたい韓国料理、気になるショップ。<br/>どんな小さなメモでも大歓迎！</p><button className="secondary" onClick={() => setShowForm(true)}><Plus size={16}/> 追加する</button></div> :
      <div className="idea-grid">{filtered.map(idea => {
        const cat = categories.find(c => c.id === idea.category)!; const Icon = cat.icon;
        return <article className={`idea-card ${idea.done ? "is-done" : ""}`} key={idea.id}>
          <div className="card-top"><span className={`cat-tag ${idea.category}`}><Icon size={13}/>{cat.label}</span><button className="icon-button" title="削除" onClick={() => removeIdea(idea.id)}><Trash2 size={15}/></button></div>
          <h3>{idea.title}</h3>{idea.note && <p>{idea.note}</p>}
          <div className="card-bottom"><span>by {idea.added_by}</span><span className="priority">{idea.priority}</span></div>
          {idea.url && <a className="source-link" href={idea.url} target="_blank" rel="noreferrer"><LinkIcon size={14}/> リンクを開く</a>}
          <button className="done-button" onClick={() => toggleDone(idea)}>{idea.done ? <><Check size={14}/> 行きたいリストに追加済み</> : "行きたい候補にする"}</button>
        </article>;
      })}</div>
    }

    <section className="next-section">
      <div className="section-kicker">AFTER WISHLIST</div><h2>この先、旅のすべてをここに。</h2>
      <div className="future-grid">
        <div><CalendarDays/><b>Schedule</b><span>日程・1日ごとの予定</span></div>
        <div><MapPin/><b>Map</b><span>行きたい場所を地図で</span></div>
        <div><Wallet/><b>Budget</b><span>航空券・ホテル・予算</span></div>
        <div><Camera/><b>Memories</b><span>写真・動画・旅の記録</span></div>
      </div>
      <p className="coming">COMING NEXT · まずはWishlistから一緒に作ろう ♡</p>
    </section>

    <footer>MADE WITH LOVE · YUME & MOM <Heart size={12} fill="currentColor"/></footer>

    {showForm && <div className="modal-backdrop" onClick={() => setShowForm(false)}><form className="modal" onClick={e => e.stopPropagation()} onSubmit={addIdea}>
      <div className="modal-head"><div><div className="section-kicker">ADD TO OUR TRIP</div><h2>アイデアを追加 ♡</h2></div><button type="button" className="close" onClick={() => setShowForm(false)}>×</button></div>
      <label>なにを追加する？<input required autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="例：聖水洞のかわいいカフェ"/></label>
      <label>カテゴリー<select value={category} onChange={e => setCategory(e.target.value as Category)}>{categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
      <label>メモ<textarea value={note} onChange={e => setNote(e.target.value)} placeholder="気になる理由、住所、予算など自由に！"/></label>
      <label>写真・SNS・地図のリンク<input value={link} onChange={e => setLink(e.target.value)} placeholder="https://..."/></label>
      <div className="form-two"><label>追加した人<select value={who} onChange={e => setWho(e.target.value)}><option>ゆめ</option><option>ママ</option></select></label><label>優先度<select value={priority} onChange={e => setPriority(e.target.value)}><option>行きたい！</option><option>絶対行く</option><option>時間があれば</option></select></label></div>
      <button className="primary submit" type="submit">リストに追加する ♡</button>
      <p className="modal-hint">※ 写真の直接アップロード機能は次の開発ステップで追加します。今は写真共有リンクを貼れます。</p>
    </form></div>}
  </main>;
}