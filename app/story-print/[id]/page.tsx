import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Story from "@/models/Story";
import Child from "@/models/Child";
import PrintTrigger from "./PrintTrigger";
import PrintButton from "./PrintButton";
import { formatLongDate } from "@/lib/format-date";

/**
 * Dynamic <title> = the default PDF filename the browser will offer
 * when the parent / kid taps Save-as-PDF. Embedding the story title +
 * kid name + date here means "Save" opens with e.g.
 *   "Magic Fairy's Sweet Adventure — Ayesha — WonderTales.pdf"
 * already typed into the filename field. Punctuation that's illegal
 * in filenames (slashes, colons) is normalised below.
 */
function sanitizeFilenameSegment(s: string): string {
  // Strip characters that Windows/macOS file systems disallow plus
  // newlines/control chars. Collapse repeated whitespace.
  return s
    .replace(/[<>:"/\|?*]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    await dbConnect();
    const story = (await Story.findById(id).lean()) as {
      title?: string;
      childId?: unknown;
    } | null;
    if (!story?.title) {
      return { title: "WonderTales Story" };
    }
    const child = await Child.findById(story.childId).select("name").lean();
    const kidName = (child as { name?: string } | null)?.name;
    const t = sanitizeFilenameSegment(story.title);
    const name = kidName ? sanitizeFilenameSegment(kidName) : "";
    return {
      title: name ? `${t} — ${name} — WonderTales` : `${t} — WonderTales`,
    };
  } catch {
    return { title: "WonderTales Story" };
  }
}

interface StoryDoc {
  _id: unknown;
  title: string;
  content: string;
  theme?: string;
  moral?: string;
  character?: string;
  level?: string;
  childId: unknown;
  language?: string;
  createdAt?: Date;
}

// Theme accent palettes — used to tint the decorative header strip
// + ornaments so the printed page hints at the story's setting.
const THEME_ACCENTS: Record<string, { from: string; to: string; emoji: string }> = {
  Space: { from: "#7C3AED", to: "#C084FC", emoji: "🚀" },
  Jungle: { from: "#059669", to: "#6EE7B7", emoji: "🌿" },
  Undersea: { from: "#2563EB", to: "#93C5FD", emoji: "🐠" },
  "Candy Land": { from: "#E96479", to: "#FFB347", emoji: "🍬" },
};
function themeAccent(theme: string | undefined) {
  if (theme && THEME_ACCENTS[theme]) return THEME_ACCENTS[theme];
  return { from: "#E96479", to: "#FFD93D", emoji: "✨" };
}

/**
 * Server-rendered print-friendly view of a single story.
 *
 * Lives at /story-print/[id] — INTENTIONALLY OUTSIDE the /parent/
 * tree so the ParentShell sidebar / "Welcome Back!" header / "Free
 * Plan" badge never wrap this view. Previous iteration nested under
 * /parent/history/[id]/print and a runtime pathname-check in the
 * shell tried to short-circuit; the check ran fine but layout
 * composition in Next.js still rendered ParentShell as the outer
 * wrapper for the SSR pass on print routes, and the chrome got
 * captured into the PDF. Top-level route is the bulletproof fix.
 *
 * Parent opens it, hits Ctrl/Cmd+P (or the in-page Save button), and
 * the browser writes a clean PDF — no extra dependency / library
 * needed beyond what the browser already ships.
 */
export default async function StoryPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/auth/signin");
  }
  const { id } = await params;
  await dbConnect();

  const story = (await Story.findById(id).lean()) as StoryDoc | null;
  const role = session.user.role;
  const homeRedirect = role === "child" ? "/child/stories" : "/parent/history";

  if (!story) redirect(homeRedirect);

  // Ownership check. Two valid paths:
  //   • Kid is logged in → story.childId must equal session.user.id
  //   • Parent is logged in → there must be a Child the parent owns
  //     whose _id matches story.childId
  let childDoc: { name?: string; avatar?: string } | null = null;
  if (role === "child") {
    if (String(story.childId) !== session.user.id) redirect(homeRedirect);
    childDoc = (await Child.findById(session.user.id)
      .select("name avatar")
      .lean()) as { name?: string; avatar?: string } | null;
  } else {
    childDoc = (await Child.findOne({
      _id: story.childId,
      parentId: session.user.id,
    })
      .select("name avatar")
      .lean()) as { name?: string; avatar?: string } | null;
  }
  if (!childDoc) redirect(homeRedirect);
  const child = childDoc;

  const isUrdu = story.language === "urdu" || /[؀-ۿ]/.test(story.content);
  const created = story.createdAt ? formatLongDate(story.createdAt) : "";
  const accent = themeAccent(story.theme);

  return (
    <div className="bg-[#FFFDD0] text-[#3D3548] min-h-screen">
      <PrintTrigger />

      <style>{`
        /* Aggressive reset: this route has NO parent layout, but global
           CSS still applies (scrollbars, html bg, etc.). The PWA install
           banner mounts at app-root and would otherwise float on top of
           the print preview — hide it sitewide on this route. */
        html, body {
          background: #FFFDD0;
        }
        /* Sitewide chrome that has no place on a print-preview route. */
        [data-pwa-install],
        [data-toast-container],
        [role="status"][data-sonner],
        .pwa-install-banner {
          display: none !important;
        }
        ::-webkit-scrollbar { width: 0 !important; height: 0 !important; }
        ::-webkit-scrollbar-thumb { background: transparent !important; }
        html, body { scrollbar-width: none !important; }

        @media print {
          @page {
            margin: 0.4in 0.45in;
            size: A4 portrait;
          }
          html, body {
            background: white !important;
          }
          .no-print,
          .no-print * {
            display: none !important;
          }
          /* Keep top padding so the absolute header band (top: 0)
             doesn't overlay the eyebrow. Bottom kept tight so the
             footer fits comfortably without spilling onto page 2. */
          .print-page {
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0.45in 0 0.1in !important;
            max-width: none !important;
            border-radius: 0 !important;
            background: white !important;
            border: none !important;
          }
          /* Drop the corner ornaments in print — pure decoration that
             can push layout near page edges. The header band stays
             (it's the brand cue). */
          .print-corner-emoji {
            display: none !important;
          }
          /* Print-only typographic shrink so a ~250-word story + moral
             + footer all live on a single A4 page. */
          .print-title {
            font-size: 24pt !important;
            margin-bottom: 6pt !important;
          }
          .print-title-urdu {
            font-size: 14pt !important;
            margin-bottom: 12pt !important;
          }
          .print-byline {
            margin-bottom: 14pt !important;
            padding: 8pt 12pt !important;
          }
          .print-body {
            font-size: 11.5pt !important;
            line-height: 1.6 !important;
          }
          .print-body[dir="ltr"]::first-letter {
            font-size: 32pt !important;
            padding: 2pt 6pt 0 0 !important;
          }
          .print-body[dir="rtl"] {
            font-size: 15pt !important;
            line-height: 1.85 !important;
          }
          .print-moral {
            margin-top: 14pt !important;
            padding: 10pt 12pt !important;
          }
          .print-moral-text {
            font-size: 10.5pt !important;
            line-height: 1.4 !important;
          }
          .print-footer {
            margin-top: 16pt !important;
            padding-top: 8pt !important;
          }
          .print-signature {
            font-size: 16pt !important;
          }
          /* page-break-inside avoids on the moral + footer keep them
             whole if they sit on a page boundary. The body is allowed
             to break naturally — better than ejecting the moral. */
          .print-moral,
          .print-footer {
            page-break-inside: avoid;
            break-inside: avoid;
          }
        }
        @media screen {
          .print-page {
            max-width: 8.27in;
            margin: 1.25rem auto;
            padding: 0.9in 1in 1in;
            background: white;
            box-shadow: 0 30px 60px -20px rgba(45, 39, 64, 0.35);
            border-radius: 12px;
            position: relative;
            overflow: hidden;
          }
          @media (max-width: 720px) {
            .print-page {
              margin: 0.5rem;
              padding: 1.5rem 1rem 1.25rem;
              border-radius: 14px;
            }
          }
        }
        /* === Decorative top band (themed gradient) === */
        .print-header-band {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 12px;
          background: linear-gradient(90deg, ${accent.from} 0%, ${accent.to} 100%);
        }
        .print-corner-emoji {
          position: absolute;
          font-size: 36pt;
          opacity: 0.12;
          pointer-events: none;
          user-select: none;
        }
        .print-corner-tl { top: 24px; left: 16px; }
        .print-corner-br { bottom: 24px; right: 16px; transform: rotate(15deg); }
        /* === Eyebrow + title === */
        .print-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 9pt;
          font-weight: 900;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: ${accent.from};
          margin-bottom: 10px;
        }
        .print-eyebrow::before,
        .print-eyebrow::after {
          content: "";
          display: inline-block;
          width: 18px;
          height: 1px;
          background: ${accent.from};
          opacity: 0.6;
        }
        .print-title {
          font-family: 'Baloo 2', ui-rounded, sans-serif;
          font-size: 32pt;
          font-weight: 900;
          color: #3D3548;
          line-height: 1.05;
          margin: 0 0 0.1in;
          letter-spacing: -0.015em;
        }
        .print-title-urdu {
          font-family: 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif;
          font-size: 18pt;
          color: ${accent.from};
          line-height: 1.7;
          padding-top: 0.1em;
          margin-bottom: 0.3in;
          direction: rtl;
        }
        /* === Byline panel === */
        .print-byline {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 0.35in;
          padding: 10px 14px;
          border-radius: 14px;
          background: linear-gradient(135deg, ${accent.from}15 0%, ${accent.to}10 100%);
          border: 1px solid ${accent.from}33;
        }
        .print-avatar {
          width: 38px;
          height: 38px;
          border-radius: 12px;
          background: white;
          border: 2px solid ${accent.from}55;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 22pt;
          flex-shrink: 0;
        }
        .print-byline-text {
          flex: 1;
          min-width: 0;
        }
        .print-byline-eyebrow {
          font-size: 7.5pt;
          font-weight: 900;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #707070;
        }
        .print-byline-line {
          font-size: 11pt;
          font-weight: 700;
          color: #3D3548;
          margin-top: 1px;
        }
        .print-byline-line strong { color: ${accent.from}; }
        /* === Body === */
        .print-body {
          font-size: 13pt;
          line-height: 1.85;
          font-family: 'Baloo 2', 'Georgia', ui-rounded, sans-serif;
          white-space: pre-wrap;
          color: #2D2738;
        }
        .print-body[dir="ltr"]::first-letter {
          font-size: 42pt;
          font-weight: 900;
          float: left;
          line-height: 0.9;
          padding: 4pt 8pt 0 0;
          color: ${accent.from};
          font-family: 'Baloo 2', Georgia, ui-rounded, sans-serif;
        }
        .print-body[dir="rtl"] {
          text-align: right;
          font-family: 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif;
          font-size: 18pt;
          line-height: 2.1;
        }
        /* === Moral box === */
        .print-moral {
          margin-top: 0.4in;
          padding: 14px 16px;
          border-radius: 14px;
          background: linear-gradient(135deg, #FFFDD0 0%, ${accent.to}22 100%);
          border: 1.5px dashed ${accent.from}66;
          page-break-inside: avoid;
        }
        .print-moral-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 8pt;
          font-weight: 900;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: ${accent.from};
          margin-bottom: 4px;
        }
        .print-moral-text {
          font-size: 12pt;
          line-height: 1.5;
          font-weight: 700;
          color: #3D3548;
          font-family: 'Baloo 2', ui-rounded, sans-serif;
        }
        /* === Footer / Wonder signature === */
        .print-footer {
          margin-top: 0.45in;
          padding-top: 0.18in;
          border-top: 1.5px solid ${accent.from}33;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .print-signature {
          font-family: 'Georgia', serif;
          font-style: italic;
          font-size: 20pt;
          color: ${accent.from};
          line-height: 1;
          transform: rotate(-3deg);
          display: inline-block;
        }
        .print-sig-meta {
          font-size: 8.5pt;
          font-weight: 900;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #3D3548;
          margin-top: 4px;
        }
        .print-sig-sub {
          font-size: 7.5pt;
          font-weight: 700;
          color: #707070;
        }
        .print-watermark {
          text-align: right;
        }
        .print-watermark-mark {
          font-size: 10pt;
          font-weight: 900;
          color: #3D3548;
          letter-spacing: -0.01em;
        }
        .print-watermark-tag {
          font-size: 7.5pt;
          font-weight: 700;
          color: #707070;
          margin-top: 2px;
        }
        @media screen and (max-width: 720px) {
          .print-title { font-size: 24pt; }
          .print-title-urdu { font-size: 15pt; }
          .print-body { font-size: 12pt; }
          .print-body[dir="ltr"]::first-letter { font-size: 34pt; }
          .print-body[dir="rtl"] { font-size: 16pt; }
        }
      `}</style>

      <div className="no-print" style={{
        position: "sticky",
        top: 0,
        background: "#FFFDD0",
        borderBottom: "1px solid #E5E5E5",
        padding: "10px 16px",
        display: "flex",
        gap: "8px",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 10,
        flexWrap: "wrap",
      }}>
        <div style={{
          fontWeight: 800,
          color: "#3D3548",
          fontSize: "14px",
          minWidth: 0,
          flex: 1,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}>
          {story.title}{" "}
          <span style={{ color: "#707070", fontWeight: 600, fontSize: "12px" }}>
            · Print preview
          </span>
        </div>
        <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
          <a
            href="/parent/history"
            style={{
              padding: "8px 14px",
              borderRadius: "10px",
              background: "white",
              border: "1px solid #E5E5E5",
              color: "#707070",
              fontWeight: 700,
              fontSize: "13px",
              textDecoration: "none",
            }}
          >
            Back
          </a>
          <PrintButton />
        </div>
      </div>

      <div className="print-page">
        {/* Decorative themed top band + faded corner emoji */}
        <span className="print-header-band" aria-hidden />
        <span className="print-corner-emoji print-corner-tl" aria-hidden>
          {accent.emoji}
        </span>
        <span className="print-corner-emoji print-corner-br" aria-hidden>
          ✨
        </span>

        {/* Eyebrow + bilingual title */}
        <p className="print-eyebrow">
          {accent.emoji} A WonderTales Original Story
        </p>
        <h1 className="print-title">{story.title}</h1>
        <p className="print-title-urdu" lang="ur">
          ایک کہانی برائے {child.name}
        </p>

        {/* Byline panel — kid avatar + author chip + date + theme */}
        <div className="print-byline">
          <span className="print-avatar" aria-hidden>
            {child.avatar || "🦋"}
          </span>
          <div className="print-byline-text">
            <p className="print-byline-eyebrow">Story by</p>
            <p className="print-byline-line">
              <strong>{child.name}</strong>
              {created ? <> · {created}</> : null}
              {story.theme ? <> · {story.theme}</> : null}
              {story.character ? <> · Hero: {story.character}</> : null}
            </p>
          </div>
        </div>

        {/* Story body with drop cap */}
        <div className="print-body" dir={isUrdu ? "rtl" : "ltr"}>
          {story.content}
        </div>

        {/* Moral box — only rendered when the story carries one */}
        {story.moral ? (
          <div className="print-moral">
            <p className="print-moral-label">
              💖 The Moral{isUrdu ? " · سبق" : ""}
            </p>
            <p className="print-moral-text">{story.moral}</p>
          </div>
        ) : null}

        {/* Footer — Wonder signature + brand mark */}
        <div className="print-footer">
          <div>
            <p className="print-signature">Wonder</p>
            <p className="print-sig-meta">Wonder the Owl</p>
            <p className="print-sig-sub">Chief Story Officer · WonderTales</p>
          </div>
          <div className="print-watermark">
            <p className="print-watermark-mark">✦ WonderTales ✦</p>
            <p className="print-watermark-tag">
              Made with care in Pakistan · wondertales.app
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
