"use client";
import { useState, useEffect, useRef, useCallback } from "react";

const LANGS = [
  { c: "ko", l: "한국어", f: "🇰🇷" },
  { c: "en", l: "English", f: "🇺🇸" },
  { c: "ja", l: "日本語", f: "🇯🇵" },
  { c: "zh", l: "中文", f: "🇨🇳" },
  { c: "tw", l: "繁體", f: "🇹🇼" },
  { c: "th", l: "ไทย", f: "🇹🇭" },
];

const LABELS = {
  ko: { hero1: "피부의 진실을", hero2: "과학으로 풀어드립니다", desc: "디오레의원 대표원장이 전하는 피부미용 전문 지식과 최신 트렌드", all: "전체", min: "분", read: "읽기", back: "목록으로", consult: "궁금하신 점이 있으시다면", cta: "상담 예약하기", disclaimer: "개인의 피부 상태에 따라 결과가 다를 수 있으며, 정확한 진단과 상담은 피부미용 전문 의료진과 함께하시기 바랍니다.", loading: "불러오는 중...", empty: "게시물이 없습니다." },
  en: { hero1: "The Science Behind", hero2: "Beautiful Skin", desc: "Expert insights and latest trends from DIORE Clinic", all: "All", min: "min", read: "read", back: "Back", consult: "Have questions?", cta: "Book Consultation", disclaimer: "Results may vary depending on individual skin conditions. Please consult with our medical team for personalized recommendations.", loading: "Loading...", empty: "No articles found." },
  ja: { hero1: "肌の真実を", hero2: "科学で解き明かします", desc: "ディオレクリニック代表院長がお届けする美容医療の専門知識", all: "全て", min: "分", read: "読み", back: "戻る", consult: "ご質問がございましたら", cta: "カウンセリング予約", disclaimer: "個人の肌状態により結果が異なる場合があります。専門医療チームとご相談ください。", loading: "読み込み中...", empty: "記事がありません。" },
  zh: { hero1: "用科学", hero2: "揭开肌肤的秘密", desc: "迪奥蕾诊所代表院长为您带来专业护肤知识", all: "全部", min: "分钟", read: "阅读", back: "返回", consult: "有任何疑问？", cta: "预约咨询", disclaimer: "效果因个人肤质而异。请咨询我们的专业医疗团队。", loading: "加载中...", empty: "暂无文章。" },
  tw: { hero1: "用科學", hero2: "揭開肌膚的秘密", desc: "迪奧蕾診所代表院長為您帶來專業護膚知識", all: "全部", min: "分鐘", read: "閱讀", back: "返回", consult: "有任何疑問？", cta: "預約諮詢", disclaimer: "效果因個人膚質而異。請諮詢我們的專業醫療團隊。", loading: "載入中...", empty: "暫無文章。" },
  th: { hero1: "วิทยาศาสตร์", hero2: "เบื้องหลังผิวสวย", desc: "ข้อมูลเชิงลึกจากแพทย์ผู้เชี่ยวชาญ DIORE Clinic", all: "ทั้งหมด", min: "นาที", read: "อ่าน", back: "กลับ", consult: "มีคำถาม?", cta: "นัดปรึกษา", disclaimer: "ผลลัพธ์อาจแตกต่างกันตามสภาพผิว กรุณาปรึกษาทีมแพทย์ของเรา", loading: "กำลังโหลด...", empty: "ไม่มีบทความ" },
};

function useInView(t = 0.12) {
  const [v, s] = useState(false);
  const r = useRef(null);
  useEffect(() => {
    const e = r.current;
    if (!e) return;
    const o = new IntersectionObserver(([x]) => { if (x.isIntersecting) s(true); }, { threshold: t });
    o.observe(e);
    return () => o.disconnect();
  }, [t]);
  return [r, v];
}

export default function BlogPage() {
  const [lang, setLang] = useState("ko");
  const [articles, setArticles] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [articleContent, setArticleContent] = useState("");
  const [activeKeyword, setActiveKeyword] = useState(null);
  const [langOpen, setLangOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [contentLoading, setContentLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  const lb = LABELS[lang] || LABELS.ko;
  const cl = LANGS.find(l => l.c === lang);

  // Fetch article list
  useEffect(() => {
    setLoading(true);
    setActiveKeyword(null);
    fetch(`/api/articles?lang=${lang}`)
      .then(r => r.json())
      .then(data => { setArticles(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => { setArticles([]); setLoading(false); });
  }, [lang]);

  useEffect(() => { setTimeout(() => setMounted(true), 50); }, []);

  const openArticle = useCallback((a) => {
    setContentLoading(true);
    setSelectedArticle(a);
    window.scrollTo(0, 0);
    fetch(`/api/articles?lang=${lang}&id=${a.id}`)
      .then(r => r.json())
      .then(data => { setArticleContent(data.content || ""); setContentLoading(false); })
      .catch(() => { setArticleContent(""); setContentLoading(false); });
  }, [lang]);

  const goBack = useCallback(() => {
    setSelectedArticle(null);
    setArticleContent("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Get all unique keywords from articles
  const allKeywords = [...new Set(articles.flatMap(a => Array.isArray(a.keywords) ? a.keywords : []))];
  const filtered = activeKeyword ? articles.filter(a => Array.isArray(a.keywords) && a.keywords.includes(activeKeyword)) : articles;

  // ─── Article Detail ───
  if (selectedArticle) {
    const a = selectedArticle;
    return (
      <div style={S.page}>
        <button style={S.floatBack} onClick={goBack}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <div style={S.dtHero}>
          <div style={S.dtHeroGrain} />
          <div style={{ ...S.dtHeroContent, animation: "fadeUp 0.9s 0.1s cubic-bezier(0.22,1,0.36,1) both" }}>
            <span style={S.dtCat}>{a.category}</span>
            <h1 style={S.dtTitle}>{a.title}</h1>
            <p style={S.dtMeta}>{a.date}<span style={S.dot}>·</span>DIORE Clinic, Gangnam</p>
          </div>
        </div>
        <div style={S.dtBody}>
          {contentLoading ? (
            <p style={{ textAlign: "center", color: "var(--txd)", padding: "60px 0" }}>{lb.loading}</p>
          ) : (
            articleContent.split("\n\n").map((block, i) => {
              if (block.startsWith("# ")) return <h1 key={i} style={S.h1}>{block.slice(2)}</h1>;
              if (block.startsWith("## ")) return <h2 key={i} style={S.h2}>{block.slice(3)}</h2>;
              if (block.startsWith("### ")) return <h3 key={i} style={S.h3}>{block.slice(4)}</h3>;
              if (block === "---") return <div key={i} style={S.divider} />;
              if (block.startsWith("• ")) return <p key={i} style={S.bullet}>• {block.slice(2)}</p>;
              return <p key={i} style={S.para}>{block}</p>;
            })
          )}
          <div style={S.dtTags}>
            {(Array.isArray(a.keywords) ? a.keywords : []).map(k => (
              <span key={k} style={S.dtTag}>{k}</span>
            ))}
          </div>
          <div style={S.dtDisc}>{lb.disclaimer}</div>
          <div style={S.dtCta}>
            <p style={S.dtCtaL}>{lb.consult}</p>
            <button style={S.dtCtaB} onClick={() => window.open("https://dioreclinic.com", "_blank")}>{lb.cta}</button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Main List ───
  return (
    <div style={S.page}>
      {/* Header */}
      <header style={S.hd}>
        <div style={S.hdI}>
          <div style={S.lg}>
            <div style={S.lgD}>✦</div>
            <div style={S.lgT}>
              <span style={S.lgM}>DIORE</span>
              <span style={S.lgS}>BEAUTY INSIGHT</span>
            </div>
          </div>
          <div style={{ position: "relative" }}>
            <button style={S.lnB} onClick={() => setLangOpen(!langOpen)}>
              {cl.f}<span style={{ marginLeft: 6 }}>{cl.l}</span>
              <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor" style={{ marginLeft: 6 }}><path d="M2 4.5L6 8.5L10 4.5" /></svg>
            </button>
            {langOpen && (
              <div style={S.lnM}>
                {LANGS.map(l => (
                  <button key={l.c} style={{ ...S.lnI, background: lang === l.c ? "rgba(194,163,120,0.1)" : "transparent", color: lang === l.c ? "var(--g)" : "#999" }} onClick={() => { setLang(l.c); setLangOpen(false); }}>
                    <span>{l.f}</span><span>{l.l}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section style={{ ...S.hero, opacity: mounted ? 1 : 0, transform: mounted ? "none" : "translateY(20px)", transition: "all 1s cubic-bezier(0.22,1,0.36,1)" }}>
        <div style={S.heroBg}>
          <div style={{ ...S.heroOrb, width: 500, height: 500, left: "-10%", top: "20%", background: "rgba(194,163,120,0.04)" }} />
          <div style={{ ...S.heroOrb, width: 400, height: 400, right: "-5%", bottom: "10%", background: "rgba(160,130,100,0.03)", animationDelay: "-6s" }} />
        </div>
        <div style={S.heroInner}>
          <div style={S.heroEye}>GANGNAM · SEOUL · EST. 2024</div>
          <h1 style={S.heroH1}>
            <span style={S.heroLine}>{lb.hero1}</span>
            <span style={S.heroLine}>{lb.hero2}</span>
          </h1>
          <p style={S.heroP}>{lb.desc}</p>
          <div style={S.heroAL} />
        </div>
      </section>

      {/* Filter */}
      {allKeywords.length > 0 && (
        <section style={S.fb}>
          <div style={S.fbI}>
            <span style={S.fbL}>KEYWORDS</span>
            <div style={S.fbS}>
              <button style={{ ...S.fc, background: !activeKeyword ? "var(--g)" : "transparent", color: !activeKeyword ? "#0a0a0a" : "var(--txd)", borderColor: !activeKeyword ? "var(--g)" : "var(--bd)" }} onClick={() => setActiveKeyword(null)}>{lb.all}</button>
              {allKeywords.map(k => (
                <button key={k} style={{ ...S.fc, background: activeKeyword === k ? "var(--g)" : "transparent", color: activeKeyword === k ? "#0a0a0a" : "var(--txd)", borderColor: activeKeyword === k ? "var(--g)" : "var(--bd)" }} onClick={() => setActiveKeyword(activeKeyword === k ? null : k)}>{k}</button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Articles */}
      <section style={S.al}>
        <div style={S.alI}>
          {loading ? (
            <p style={{ gridColumn: "1/-1", textAlign: "center", padding: "80px 0", color: "var(--txd)" }}>{lb.loading}</p>
          ) : filtered.length === 0 ? (
            <p style={{ gridColumn: "1/-1", textAlign: "center", padding: "80px 0", color: "var(--txd)" }}>{lb.empty}</p>
          ) : (
            filtered.map((a, i) => <Card key={a.id} a={a} i={i} onClick={() => openArticle(a)} mounted={mounted} lb={lb} />)
          )}
        </div>
      </section>

      {/* Footer */}
      <footer style={S.ft}>
        <div style={S.ftI}>
          <div style={S.ftBr}><span style={{ color: "var(--g)", fontSize: 12 }}>✦</span><span style={S.ftN}>DIORE CLINIC</span></div>
          <div style={S.ftInf}>
            <p>서울 강남구 강남대로 428, 만이빌딩 9층</p>
            <p>02-553-5533 · 평일 10:30–20:30 · 주말 10:00–17:00</p>
          </div>
          <div style={S.ftLn} />
          <p style={S.ftCp}>© 2026 DIORE CLINIC. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function Card({ a, i, onClick, mounted, lb }) {
  const [ref, inView] = useInView(0.1);
  const show = mounted && inView;
  const kws = Array.isArray(a.keywords) ? a.keywords : [];
  return (
    <article ref={ref} onClick={onClick} style={{ ...S.cd, opacity: show ? 1 : 0, transform: show ? "translateY(0)" : "translateY(32px)", transitionDelay: `${0.1 + i * 0.12}s` }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(194,163,120,0.2)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--bd)"; e.currentTarget.style.transform = "translateY(0)"; }}
    >
      <div style={S.cdCnt}>
        <div style={S.cdTop}><span style={S.cdCat}>{a.category}</span><span style={S.cdDt}>{a.date}</span></div>
        <h2 style={S.cdTt}>{a.title}</h2>
        <p style={S.cdSm}>{a.summary}</p>
        <div style={S.cdBot}>
          <div style={S.cdTgs}>{kws.slice(0, 3).map(k => <span key={k} style={S.cdTg}>{k}</span>)}</div>
          <span style={S.cdCta}>→</span>
        </div>
      </div>
    </article>
  );
}

const S = {
  page: { minHeight: "100vh", background: "var(--bg)", color: "var(--tx)", fontFamily: "var(--sn)" },

  // Header
  hd: { position: "fixed", top: 0, left: 0, right: 0, zIndex: 200, background: "rgba(7,7,7,0.8)", backdropFilter: "blur(24px) saturate(140%)", borderBottom: "1px solid rgba(194,163,120,0.06)" },
  hdI: { maxWidth: 1120, margin: "0 auto", padding: "0 28px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" },
  lg: { display: "flex", alignItems: "center", gap: 12 },
  lgD: { color: "var(--g)", fontSize: 14, animation: "dp 4s ease-in-out infinite" },
  lgT: { display: "flex", flexDirection: "column" },
  lgM: { fontFamily: "var(--sf)", fontSize: 22, fontWeight: 400, letterSpacing: 5, color: "var(--tx)", lineHeight: 1 },
  lgS: { fontSize: 8, letterSpacing: 4.5, color: "var(--txd)", fontWeight: 300, marginTop: 2 },
  lnB: { display: "flex", alignItems: "center", background: "transparent", border: "1px solid var(--bd)", color: "var(--txd)", padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontFamily: "var(--sn)", transition: "all 0.3s" },
  lnM: { position: "absolute", top: "calc(100% + 8px)", right: 0, background: "#111", border: "1px solid #1e1c1a", borderRadius: 12, overflow: "hidden", minWidth: 150, boxShadow: "0 24px 80px rgba(0,0,0,0.6)" },
  lnI: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "11px 16px", border: "none", fontSize: 13, cursor: "pointer", fontFamily: "var(--sn)", transition: "all 0.15s" },

  // Hero
  hero: { position: "relative", minHeight: "75vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" },
  heroBg: { position: "absolute", inset: 0 },
  heroOrb: { position: "absolute", borderRadius: "50%", filter: "blur(100px)", animation: "orbFloat 12s ease-in-out infinite" },
  heroInner: { position: "relative", textAlign: "center", padding: "120px 28px 80px", maxWidth: 680, zIndex: 1 },
  heroEye: { fontSize: 10, letterSpacing: 6, color: "var(--g)", marginBottom: 36, fontWeight: 400 },
  heroH1: { display: "flex", flexDirection: "column", gap: 4, marginBottom: 28 },
  heroLine: { fontFamily: "var(--sf)", fontWeight: 300, lineHeight: 1.45, fontSize: "clamp(30px, 5vw, 50px)", color: "#f2ede7" },
  heroP: { fontSize: 14, color: "var(--txd)", lineHeight: 1.9, fontWeight: 300, maxWidth: 420, margin: "0 auto" },
  heroAL: { width: 36, height: 1, margin: "44px auto 0", background: "linear-gradient(90deg, transparent, var(--g), transparent)" },

  // Filter
  fb: { borderTop: "1px solid var(--bd)", borderBottom: "1px solid var(--bd)", background: "rgba(10,10,10,0.6)", backdropFilter: "blur(12px)", position: "sticky", top: 64, zIndex: 90 },
  fbI: { maxWidth: 1120, margin: "0 auto", padding: "14px 28px", display: "flex", alignItems: "center", gap: 18 },
  fbL: { fontSize: 9, letterSpacing: 4, color: "var(--txm)", fontWeight: 500, flexShrink: 0 },
  fbS: { display: "flex", gap: 7, overflowX: "auto", padding: "2px 0" },
  fc: { padding: "5px 15px", borderRadius: 100, border: "1px solid var(--bd)", fontSize: 12, cursor: "pointer", fontFamily: "var(--sn)", whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.3s", fontWeight: 500 },

  // Articles
  al: { maxWidth: 1120, margin: "0 auto", padding: "56px 28px 100px" },
  alI: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: 20 },

  // Card
  cd: { position: "relative", background: "var(--bgc)", border: "1px solid var(--bd)", borderRadius: 18, cursor: "pointer", overflow: "hidden", transition: "all 0.65s cubic-bezier(0.22,1,0.36,1)" },
  cdCnt: { padding: "32px 28px 24px", display: "flex", flexDirection: "column", gap: 14 },
  cdTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  cdCat: { fontSize: 10, letterSpacing: 2.5, color: "var(--g)", fontWeight: 500, textTransform: "uppercase" },
  cdDt: { fontSize: 11, color: "var(--txm)" },
  cdTt: { fontFamily: "var(--sf)", fontSize: 21, fontWeight: 400, lineHeight: 1.55, color: "var(--tx)" },
  cdSm: { fontSize: 13, color: "var(--txd)", lineHeight: 1.75, fontWeight: 300 },
  cdBot: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 16, borderTop: "1px solid var(--bd)" },
  cdTgs: { display: "flex", gap: 5, flexWrap: "wrap" },
  cdTg: { fontSize: 10, color: "var(--txm)", padding: "3px 10px", borderRadius: 100, background: "var(--gd)" },
  cdCta: { fontSize: 14, color: "var(--g)", fontWeight: 400 },

  // Detail
  floatBack: { position: "fixed", top: 20, left: 20, zIndex: 300, width: 44, height: 44, borderRadius: "50%", background: "rgba(7,7,7,0.7)", backdropFilter: "blur(16px)", border: "1px solid var(--bd)", color: "var(--txd)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.3s" },
  dtHero: { position: "relative", minHeight: "55vh", display: "flex", alignItems: "flex-end", justifyContent: "center", background: "linear-gradient(135deg, #1a1510 0%, #0d1117 50%, #111518 100%)" },
  dtHeroGrain: { position: "absolute", inset: 0, opacity: 0.3 },
  dtHeroContent: { position: "relative", textAlign: "center", padding: "80px 28px 56px", maxWidth: 640, zIndex: 1 },
  dtCat: { fontSize: 10, letterSpacing: 4, color: "var(--g)", fontWeight: 500, textTransform: "uppercase" },
  dtTitle: { fontFamily: "var(--sf)", fontSize: "clamp(26px, 4.5vw, 40px)", fontWeight: 300, lineHeight: 1.5, color: "#f2ede7", margin: "20px 0 18px" },
  dtMeta: { fontSize: 12, color: "var(--txd)", letterSpacing: 0.5 },
  dot: { margin: "0 8px", opacity: 0.4 },
  dtBody: { maxWidth: 660, margin: "0 auto", padding: "56px 28px 100px" },
  h1: { fontFamily: "var(--sf)", fontSize: 28, fontWeight: 400, color: "var(--tx)", margin: "40px 0 20px" },
  h2: { fontFamily: "var(--sf)", fontSize: 22, fontWeight: 400, color: "var(--tx)", margin: "40px 0 20px", paddingLeft: 16, borderLeft: "2px solid var(--g)" },
  h3: { fontFamily: "var(--sf)", fontSize: 18, fontWeight: 400, color: "var(--tx)", margin: "32px 0 16px" },
  para: { fontSize: 15, lineHeight: 2, color: "#a09890", fontWeight: 300, marginBottom: 20 },
  bullet: { fontSize: 15, lineHeight: 2, color: "#a09890", fontWeight: 300, marginBottom: 8, paddingLeft: 8 },
  divider: { height: 1, background: "linear-gradient(90deg, transparent, #222, transparent)", margin: "40px 0" },
  dtTags: { display: "flex", gap: 8, flexWrap: "wrap", margin: "56px 0 32px" },
  dtTag: { fontSize: 12, color: "var(--g)", padding: "6px 18px", borderRadius: 100, background: "var(--gd)", border: "1px solid rgba(194,163,120,0.1)" },
  dtDisc: { fontSize: 13, color: "var(--txd)", lineHeight: 1.9, padding: "24px 28px", background: "var(--gg)", borderRadius: 14, border: "1px solid rgba(194,163,120,0.06)", fontStyle: "italic", fontWeight: 300 },
  dtCta: { textAlign: "center", marginTop: 48, paddingTop: 48, borderTop: "1px solid var(--bd)" },
  dtCtaL: { fontSize: 13, color: "var(--txd)", marginBottom: 20 },
  dtCtaB: { display: "inline-block", padding: "14px 40px", borderRadius: 100, background: "transparent", border: "1px solid var(--g)", color: "var(--g)", fontSize: 14, fontFamily: "var(--sn)", cursor: "pointer", letterSpacing: 1, transition: "all 0.4s" },

  // Footer
  ft: { borderTop: "1px solid var(--bd)", background: "#050505" },
  ftI: { maxWidth: 1120, margin: "0 auto", padding: "56px 28px", textAlign: "center" },
  ftBr: { display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 20 },
  ftN: { fontFamily: "var(--sf)", fontSize: 16, letterSpacing: 5, color: "var(--tx)" },
  ftInf: { color: "var(--txm)", fontSize: 12, fontWeight: 300 },
  ftLn: { width: 28, height: 1, background: "var(--bd)", margin: "28px auto" },
  ftCp: { fontSize: 10, color: "var(--txm)", letterSpacing: 2 },
};
