import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Revoix - Estudio de voz e video com IA",
  description: "Estudio local de IA para dublagem, cortes, transcricao, voz e conversao de videos.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const navItems = [
    { href: "/", label: "Inicio" },
    { href: "/new", label: "Dublar" },
    { href: "/cut", label: "Cortar" },
    { href: "/transcribe", label: "Transcrever" },
    { href: "/tts", label: "Gerar audio" },
    { href: "/voice-clone", label: "Clonar voz" },
    { href: "/download", label: "Converter" },
    { href: "/jobs", label: "Jobs" },
  ];

  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-[#090b10] text-slate-100 antialiased">
        <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#090b10]/88 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
            <a href="/" className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-cyan-400 text-sm font-black text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)]">
                R
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-lg font-semibold tracking-normal text-white">Revoix</span>
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">AI production studio</span>
              </span>
            </a>
            <div className="flex gap-1 overflow-x-auto rounded-lg border border-white/10 bg-white/[0.03] p-1 text-sm">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap rounded-md px-3 py-2 text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </nav>
        <main className="mx-auto max-w-7xl px-4 py-6 lg:py-8">{children}</main>
      </body>
    </html>
  );
}
