import Link from "next/link";

export function LegalLayout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Link href="/" className="text-sm text-[#9aa0ae]">
        ← Guildkit
      </Link>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-xs text-[#9aa0ae]">Stand: 13. August 2026</p>
      <article className="prose-legal mt-8 space-y-6 text-sm leading-relaxed text-[#c5c8d2] [&_h2]:mt-8 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-white [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_a]:text-[#8b7cff] [&_a]:underline">
        {children}
      </article>
      <footer className="mt-16 flex gap-4 text-xs text-[#9aa0ae]">
        <Link href="/privacy">Datenschutz</Link>
        <Link href="/terms">Nutzungsbedingungen</Link>
      </footer>
    </main>
  );
}
