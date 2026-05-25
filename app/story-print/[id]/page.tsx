import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import Story from "@/models/Story";
import Child from "@/models/Child";
import PrintTrigger from "./PrintTrigger";
import PrintButton from "./PrintButton";

export const metadata = {
  title: "Save Story as PDF",
};

interface StoryDoc {
  _id: unknown;
  title: string;
  content: string;
  theme?: string;
  childId: unknown;
  language?: string;
  createdAt?: Date;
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
  if (!session || session.user.role === "child") {
    redirect("/auth/signin");
  }
  const { id } = await params;
  await dbConnect();

  const story = (await Story.findById(id).lean()) as StoryDoc | null;
  if (!story) {
    redirect("/parent/history");
  }

  // Make sure the parent owns this story (via the child it belongs to).
  const child = await Child.findOne({
    _id: story.childId,
    parentId: session.user.id,
  })
    .select("name avatar")
    .lean();
  if (!child) {
    redirect("/parent/history");
  }

  const isUrdu = story.language === "urdu" || /[؀-ۿ]/.test(story.content);
  const created = story.createdAt
    ? new Date(story.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div className="bg-[#FFFDD0] text-[#3D3548] min-h-screen">
      <PrintTrigger />

      <style>{`
        /* Aggressive reset: this route has NO parent layout, but global
           CSS still applies (scrollbars, html bg, etc.). At print-time
           we force everything back to plain white + invisible chrome
           so nothing leaks into the saved PDF. */
        html, body {
          background: #FFFDD0;
        }
        /* Hide the global coral scrollbar on this route — the
           saved-PDF preview view shouldn't show our app's themed
           scrollbar styling. */
        ::-webkit-scrollbar { width: 0 !important; height: 0 !important; }
        ::-webkit-scrollbar-thumb { background: transparent !important; }
        html, body { scrollbar-width: none !important; }

        @media print {
          @page {
            margin: 0.6in 0.55in;
            size: letter;
          }
          html, body {
            background: white !important;
          }
          .no-print,
          .no-print * {
            display: none !important;
          }
          [data-pwa-install],
          [data-toast-container],
          [role="status"][data-sonner] {
            display: none !important;
          }
          .print-page {
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0 !important;
            max-width: none !important;
            border-radius: 0 !important;
            background: white !important;
          }
          .print-body p,
          .print-title,
          .print-meta {
            page-break-inside: avoid;
            break-inside: avoid;
          }
        }
        @media screen {
          .print-page {
            max-width: 8.5in;
            margin: 1.25rem auto;
            padding: 1.25in 1in;
            background: white;
            box-shadow: 0 10px 40px rgba(0,0,0,0.10);
            border-radius: 6px;
          }
          @media (max-width: 720px) {
            .print-page {
              margin: 0.5rem;
              padding: 1.25rem 1rem;
              border-radius: 12px;
            }
          }
        }
        .print-title {
          font-family: 'Baloo 2', ui-rounded, sans-serif;
          font-size: 28pt;
          font-weight: 800;
          color: #D9536C;
          line-height: 1.1;
          margin: 0 0 0.2in;
          letter-spacing: -0.01em;
        }
        .print-meta {
          font-size: 9pt;
          color: #707070;
          margin-bottom: 0.4in;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          font-weight: 700;
        }
        .print-body {
          font-size: 13pt;
          line-height: 1.75;
          font-family: 'Baloo 2', ui-rounded, sans-serif;
          white-space: pre-wrap;
          color: #2D2738;
        }
        .print-body[dir="rtl"] {
          text-align: right;
          font-family: 'Noto Nastaliq Urdu', 'Jameel Noori Nastaleeq', serif;
          font-size: 18pt;
          line-height: 2;
        }
        .print-footer {
          margin-top: 0.5in;
          padding-top: 0.2in;
          border-top: 1px solid #E5E5E5;
          font-size: 9pt;
          color: #A0A0A0;
          text-align: center;
          letter-spacing: 0.04em;
        }
        @media screen and (max-width: 720px) {
          .print-title { font-size: 22pt; }
          .print-body { font-size: 12pt; }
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
        <h1 className="print-title">{story.title}</h1>
        <p className="print-meta">
          A WonderTales story by {child.name} · {created}
          {story.theme ? ` · Theme: ${story.theme}` : ""}
        </p>
        <div className="print-body" dir={isUrdu ? "rtl" : "ltr"}>
          {story.content}
        </div>
        <div className="print-footer">
          Made with WonderTales · wondertales.app
        </div>
      </div>
    </div>
  );
}
