import Link from "next/link";
export default function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 group" aria-label="Flamona">
      <span className="grid place-items-center w-8 h-8 leading-none transition-transform group-hover:-rotate-6">
        <img src="/logo.png?v=3" alt="" className="block dark:hidden w-full h-full object-contain" />
        <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block w-full h-full object-contain" />
      </span>
      <span className="font-display text-[19px] font-semibold tracking-tightest leading-none">
        <span className="font-medium">Flamona</span>
      </span>
    </Link>
  );
}
