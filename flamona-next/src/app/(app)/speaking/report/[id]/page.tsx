"use client";
/* Mock report — the full-page home of one graded IELTS mock.
   1:1 port of legacy mock-report.html: sticky report toolbar, band-dial hero,
   tabbed Results / Practice / Questions / Transcript panels, skeleton and
   empty states. The report body itself is shared with the /speaking overlay. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { mockGet, mockDeleteRecording, mockRecordingUrl, type MockRow } from "@/lib/speaking";
import { MockReportBody, ReportCss } from "@/components/speaking/MockOverlays";

type PageState =
  | { kind: "loading" }
  | { kind: "none" } /* no id in the URL */
  | { kind: "missing" } /* row not found / no access */
  | { kind: "unscored"; } /* row exists but has no feedback yet */
  | { kind: "report"; m: MockRow };

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" />
  </svg>
);
const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
);

function StateBox({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rp-state">
      <div className="rp-state-ic">{icon}</div>
      <h2>{title}</h2>
      <p>{children}</p>
      <Link className="rp-btn" href="/speaking">← Back to Speaking</Link>
    </div>
  );
}

export default function MockReportPage() {
  const { id } = useParams<{ id: string }>();
  const [st, setSt] = useState<PageState>({ kind: "loading" });

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!id) { setSt({ kind: "none" }); return; }
      const m: MockRow | null = await mockGet(String(id));
      if (!alive) return;
      if (!m) setSt({ kind: "missing" });
      else if (!m.feedback || !Object.keys(m.feedback).length) setSt({ kind: "unscored" });
      else setSt({ kind: "report", m });
    })();
    return () => { alive = false; };
  }, [id]);

  return (
    <div className="rp-page rp-scope">
      <ReportCss />

      {st.kind === "report" && (
        <header className="rp-top">
          <div className="rp-top-in">
            <Link className="rp-back" href="/speaking">← Speaking</Link>
            <span className="rp-crumb">Mock report</span>
            <div className="rp-top-spring" />
          </div>
        </header>
      )}

      <div className="rp-shell">
        {st.kind === "loading" && (
          <div className="rp-skel">
            <div className="rp-skel-b" style={{ height: 60, width: "100%" }} />
            <div className="rp-skel-b" style={{ height: 220, width: "100%", marginTop: 24 }} />
            <div className="rp-skel-b" style={{ height: 46, width: 340 }} />
            <div className="rp-skel-b" style={{ height: 150, width: "100%", marginTop: 18 }} />
            <div className="rp-skel-b" style={{ height: 150, width: "100%" }} />
          </div>
        )}

        {st.kind === "none" && (
          <StateBox icon={<LockIcon />} title="No report selected">
            Open a mock from your history to see its report.
          </StateBox>
        )}
        {st.kind === "missing" && (
          <StateBox icon={<LockIcon />} title="Report not found">
            This report doesn&apos;t exist or you don&apos;t have access to it.
          </StateBox>
        )}
        {st.kind === "unscored" && (
          <StateBox icon={<ClockIcon />} title="Report not ready yet">
            This mock hasn&apos;t been scored yet. Open <Link href="/speaking" style={{ textDecoration: "underline" }}>Speaking → Mock history</Link> to generate it.
          </StateBox>
        )}

        {st.kind === "report" && (
          <main className="rp-wrap">
            <MockReportBody
              m={st.m}
              canRegen={false}
              onRegen={() => {}}
              onPlayRecording={(path) => mockRecordingUrl(path)}
              onDownloadRecording={async (path) => {
                const url = await mockRecordingUrl(path);
                if (!url) return;
                try {
                  const resp = await fetch(url);
                  const blob = await resp.blob();
                  const ext = blob.type.includes("mp4") ? "mp4" : blob.type.includes("mpeg") ? "mp3" : "webm";
                  const obj = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = obj; a.download = `mock-recording.${ext}`;
                  document.body.appendChild(a); a.click(); a.remove();
                  setTimeout(() => URL.revokeObjectURL(obj), 4000);
                } catch {
                  const a = document.createElement("a");
                  a.href = url; a.download = "mock-recording.webm";
                  document.body.appendChild(a); a.click(); a.remove();
                }
              }}
              onDeleteRecording={async (mid, path) => {
                await mockDeleteRecording(mid, path);
                const m = await mockGet(String(id));
                if (m && m.feedback) setSt({ kind: "report", m });
              }}
            />
          </main>
        )}
      </div>
    </div>
  );
}
