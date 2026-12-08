import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Supabase Test",
  robots: { index: false, follow: false },
};

export default function TestSupabaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
