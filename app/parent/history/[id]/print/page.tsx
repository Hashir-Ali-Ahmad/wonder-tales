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
 * Parent opens it, hits Ctrl/Cmd+P, "Save as PDF" — done. We avoid a
 * heavyweight PDF library by leaning on the browser's built-in print.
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
    <div className="bg-white text-[#3D3548]">
      <PrintTrigger />

      <style>{`
        @media print {
          @page { margin: 0.75in; }
          .no-print { display: none !important; }
          body { background: white !important; }
        }
        @media screen {
          .print-page {
            max-width: 8.5in;
            margin: 1.5rem auto;
            padding: 1.5in 1in;
            background: white;
            box-shadow: 0 10px 40px rgba(0,0,0,0.08);
            border-radius: 4px;
          }
        }
        .print-title {
          font-family: 'Baloo 2', serif;
          font-size: 32pt;
          font-weight: 800;
          color: #D9536C;
          line-height: 1.1;
          margin: 0 0 0.25in;
        }
        .print-meta {
          font-size: 10pt;
          color: #707070;
          margin-bottom: 0.5in;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          font-weight: 700;
        }
        .print-body {
          font-size: 14pt;
          line-height: 1.7;
          font-family: 'Baloo 2', serif;
          white-space: pre-wrap;
        }
        .print-body[dir="rtl"] { text-align: right; }
        .print-footer {
          margin-top: 0.5in;
          padding-top: 0.25in;
          border-top: 1px solid #E5E5E5;
          font-size: 9pt;
          color: #A0A0A0;
          text-align: center;
        }
      `}</style>

      <div className="no-print" style={{
        position: "sticky",
        top: 0,
        background: "#FFFDD0",
        borderBottom: "1px solid #E5E5E5",
        padding: "12px 24px",
        display: "flex",
        gap: "12px",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 10,
      }}>
        <div style={{ fontWeight: 800, color: "#3D3548" }}>
          {story.title} <span style={{ color: "#707070", fontWeight: 600 }}>· Print preview</span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <a
            href="/parent/history"
            style={{
              padding: "8px 16px",
              borderRadius: "8px",
              background: "white",
              border: "1px solid #E5E5E5",
              color: "#707070",
              fontWeight: 700,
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
