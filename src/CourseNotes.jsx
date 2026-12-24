import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { downloadNotesTxt, downloadNotesDocx } from "./notesExport";
import { getNote, saveNote } from "./localStore";

const TEAL = "#0E7C86";
const DARK = "#1D2B3A";
const MUTED = "#6B7A8D";
const CARD_BG = "#FFFFFF";
const LIGHT_BORDER = "#E8E6E1";
const FONT = "'Noto Sans TC', 'Outfit', sans-serif";

const DEBOUNCE_MS = 800;

function timeAgo(ts, lang) {
  if (!ts) return "";
  const seconds = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (seconds < 5)  return lang === "zh" ? "剛剛" : "just now";
  if (seconds < 60) return lang === "zh" ? `${seconds} 秒前` : `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60)    return lang === "zh" ? `${mins} 分鐘前` : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)     return lang === "zh" ? `${hrs} 小時前` : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return lang === "zh" ? `${days} 天前` : `${days}d ago`;
}

/**
 * CourseNotes — collapsible side drawer for per-course notes.
 *
 * Usage:
 *   <CourseNotes courseId={1} courseTitle="PICO Framework" lang={lang} />
 *
 * Pinned to right edge of viewport via createPortal — does not affect
 * the underlying course layout.
 */
export default function CourseNotes({ courseId, courseTitle, lang = "en" }) {
  const [open, setOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(`course_notes_open::${courseId}`) === "1";
    } catch {
      return false; // storage blocked by the browser
    }
  });
  const [content, setContent] = useState(() => getNote(courseId)?.content || "");
  const [status, setStatus] = useState("idle"); // idle | saving | saved | error
  const [savedAt, setSavedAt] = useState(() => getNote(courseId)?.updated_at || null);
  const [, force] = useState(0);

  const contentRef = useRef("");
  const dirtyRef = useRef(false);
  const timerRef = useRef(null);

  contentRef.current = content;

  const flush = useCallback(() => {
    if (!dirtyRef.current) return;
    dirtyRef.current = false;
    if (saveNote(courseId, contentRef.current)) {
      setStatus("saved");
      setSavedAt(new Date().toISOString());
    } else {
      setStatus("error");
    }
  }, [courseId]);

  // Save anything still pending when leaving the course page
  useEffect(() => () => {
    clearTimeout(timerRef.current);
    if (dirtyRef.current) saveNote(courseId, contentRef.current);
  }, [courseId]);

  // pagehide flush
  useEffect(() => {
    const handler = () => { flush(); };
    window.addEventListener("pagehide", handler);
    return () => window.removeEventListener("pagehide", handler);
  }, [flush]);

  // ⌘/Ctrl+S manual save
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s" && open) {
        e.preventDefault();
        if (timerRef.current) clearTimeout(timerRef.current);
        flush();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flush, open]);

  // Tick the "saved · 2 min ago" label
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  // Mobile body-scroll lock with scrollbar compensation
  useEffect(() => {
    if (!open) return;
    if (window.innerWidth >= 640) return;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPadding = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbarWidth}px`;
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPadding;
    };
  }, [open]);

  const toggle = () => {
    setOpen((prev) => {
      const next = !prev;
      try { localStorage.setItem(`course_notes_open::${courseId}`, next ? "1" : "0"); } catch {}
      if (prev) {
        if (timerRef.current) clearTimeout(timerRef.current);
        flush();
      }
      return next;
    });
  };

  const onChange = (e) => {
    const next = e.target.value;
    setContent(next);
    dirtyRef.current = true;
    setStatus("saving");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => { flush(); }, DEBOUNCE_MS);
  };

  const statusLabel =
    status === "saving"       ? (lang === "zh" ? "儲存中…" : "Saving…")
    : status === "error"        ? (lang === "zh" ? "⚠ 儲存失敗" : "⚠ Save failed")
    : savedAt                   ? (lang === "zh" ? `已儲存 · ${timeAgo(savedAt, lang)}` : `Saved · ${timeAgo(savedAt, lang)}`)
    : "";

  const drawerWidth = "min(360px, 92vw)";

  // ── Tab (collapsed handle) ──
  const tab = (
    <button
      onClick={toggle}
      aria-label={lang === "zh" ? "開啟筆記" : "Open notes"}
      style={{
        position: "fixed",
        right: open ? drawerWidth : 0,
        top: 140,
        transition: "right 0.28s ease",
        width: 40,
        minHeight: 120,
        background: TEAL,
        color: "#FFF",
        border: "none",
        borderRadius: "10px 0 0 10px",
        cursor: "pointer",
        zIndex: 2147483000,
        fontFamily: FONT,
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: 1,
        writingMode: "vertical-rl",
        padding: "16px 0",
        boxShadow: "-2px 2px 12px rgba(0,0,0,0.08)",
      }}
    >
      📝 {lang === "zh" ? "筆記" : "Notes"}
    </button>
  );

  // ── Drawer body ──
  const drawer = (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={() => open && toggle()}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(20,30,45,0.35)",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
          transition: "opacity 0.28s ease",
          zIndex: 2147482900,
          display: "block",
        }}
        className="course-notes-backdrop"
      />
      <aside
        style={{
          position: "fixed",
          right: 0,
          top: 0,
          height: "100vh",
          width: drawerWidth,
          background: CARD_BG,
          borderLeft: `1px solid ${LIGHT_BORDER}`,
          boxShadow: open ? "-8px 0 28px rgba(0,0,0,0.08)" : "none",
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.28s ease",
          zIndex: 2147482950,
          display: "flex",
          flexDirection: "column",
          fontFamily: FONT,
        }}
      >
        {/* Header */}
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${LIGHT_BORDER}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1.5, textTransform: "uppercase", color: TEAL }}>
              {lang === "zh" ? "我的筆記" : "My Notes"}
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: DARK, marginTop: 2 }}>{courseTitle}</div>
          </div>
          <button
            onClick={toggle}
            aria-label={lang === "zh" ? "關閉" : "Close"}
            style={{ background: "none", border: "none", fontSize: 22, color: MUTED, cursor: "pointer", lineHeight: 1, padding: 4 }}
          >×</button>
        </div>

        {/* Textarea */}
        <textarea
          value={content}
          onChange={onChange}
          placeholder={lang === "zh"
            ? "在這裡寫下你的筆記…\n\n會自動儲存。"
            : "Type your notes here…\n\nAutosaves as you type."}
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            resize: "none",
            padding: "16px 20px",
            fontFamily: FONT,
            fontSize: 14,
            lineHeight: 1.65,
            color: DARK,
            background: "#FAFAF7",
            boxSizing: "border-box",
          }}
        />

        {/* Status */}
        <div style={{ padding: "8px 20px", borderTop: `1px solid ${LIGHT_BORDER}`, fontSize: 13, color: MUTED, minHeight: 30, display: "flex", alignItems: "center" }}>
          {statusLabel}
        </div>

        <div style={{ padding: "12px 16px 0", borderTop: `1px solid ${LIGHT_BORDER}`, fontSize: 14, lineHeight: 1.6, color: MUTED }}>
          {lang === "zh" ? "筆記只存在這台裝置的瀏覽器。想帶走或留底，請下載：" : "Notes stay in this browser only. Download them to keep a copy:"}
        </div>

        {/* Downloads */}
        <div style={{ padding: "10px 16px 16px", display: "flex", gap: 8 }}>
          <button
            onClick={() => downloadNotesTxt({ content, courseTitle })}
            disabled={!content.trim()}
            style={btnSecondary(!!content.trim())}
          >.txt</button>
          <button
            onClick={() => downloadNotesDocx({ content, courseTitle })}
            disabled={!content.trim()}
            style={btnSecondary(!!content.trim())}
          >.docx</button>
        </div>
      </aside>
    </>
  );

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      <style>{`
        @media (min-width: 640px) {
          .course-notes-backdrop { display: none !important; }
        }
      `}</style>
      {tab}
      {drawer}
    </>,
    document.body
  );
}

function btnSecondary(enabled) {
  return {
    flex: 1,
    padding: "10px 14px",
    borderRadius: 10,
    border: `1.5px solid ${enabled ? TEAL + "55" : LIGHT_BORDER}`,
    background: "transparent",
    color: enabled ? TEAL : MUTED,
    fontSize: 14,
    fontWeight: 600,
    cursor: enabled ? "pointer" : "default",
    fontFamily: FONT,
  };
}
