import Link from "next/link";
import Brand from "./Brand";
export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="wrap py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Brand />
            <p className="mt-4 text-sm leading-relaxed text-ink-3 max-w-xs font-light">
              A quiet, beautiful place to master advanced English vocabulary — word by word.
            </p>
          </div>
          <div>
            <div className="label mb-4">Learn</div>
            <ul className="space-y-2.5 text-sm text-ink-2">
              <li><Link href="/study" className="underline-grow">Study</Link></li>
              <li><Link href="/quiz" className="underline-grow">Quiz</Link></li>
              <li><Link href="/review" className="underline-grow">Review</Link></li>
              <li><Link href="/library" className="underline-grow">Library</Link></li>
            </ul>
          </div>
          <div>
            <div className="label mb-4">Account</div>
            <ul className="space-y-2.5 text-sm text-ink-2">
              <li><Link href="/pricing" className="underline-grow">Pricing</Link></li>
              <li><Link href="/dashboard" className="underline-grow">Dashboard</Link></li>
              <li><Link href="/profile" className="underline-grow">Profile</Link></li>
              <li><Link href="/auth" className="underline-grow">Sign in</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-6 border-t border-line flex flex-wrap items-center justify-between gap-3">
          <span className="label">© {new Date().getFullYear()} Flamona</span>
          <span className="label">4000 Essential English Words · B2–C1</span>
        </div>
      </div>
    </footer>
  );
}
