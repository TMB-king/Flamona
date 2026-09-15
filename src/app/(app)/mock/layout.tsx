import MockShell from "@/components/mock/MockShell";

export default function MockLayout({ children }: { children: React.ReactNode }) {
  return <MockShell>{children}</MockShell>;
}
