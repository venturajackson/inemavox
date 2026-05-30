"use client";

import { useEffect, useState } from "react";
import { getSystemStatus, listJobs } from "@/lib/api";

type Job = Record<string, unknown>;

const TASKS = [
  {
    href: "/new",
    title: "Dublar video",
    description: "Traduza, gere voz e entregue o MP4 sincronizado.",
    accent: "cyan",
    meta: "Video em outro idioma",
  },
  {
    href: "/cut",
    title: "Criar cortes",
    description: "Recorte por timestamps ou deixe a IA achar momentos fortes.",
    accent: "amber",
    meta: "Reels, Shorts e TikTok",
  },
  {
    href: "/transcribe",
    title: "Transcrever",
    description: "Gere SRT, TXT e JSON para legenda, SEO e edicao.",
    accent: "violet",
    meta: "Legenda e roteiro",
  },
  {
    href: "/tts",
    title: "Gerar audio",
    description: "Transforme texto em narracao pronta para usar.",
    accent: "sky",
    meta: "Locucao rapida",
  },
  {
    href: "/voice-clone",
    title: "Clonar voz",
    description: "Use uma referencia autorizada para sintetizar falas.",
    accent: "rose",
    meta: "Voz de marca",
  },
  {
    href: "/download",
    title: "Converter midia",
    description: "Baixe, extraia MP3 ou normalize arquivos locais.",
    accent: "emerald",
    meta: "Entrada de producao",
  },
];

const accentClasses: Record<string, string> = {
  cyan: "border-cyan-400/30 bg-cyan-400/[0.08] text-cyan-300 hover:border-cyan-300/60",
  amber: "border-amber-400/30 bg-amber-400/[0.08] text-amber-300 hover:border-amber-300/60",
  violet: "border-violet-400/30 bg-violet-400/[0.08] text-violet-300 hover:border-violet-300/60",
  sky: "border-sky-400/30 bg-sky-400/[0.08] text-sky-300 hover:border-sky-300/60",
  rose: "border-rose-400/30 bg-rose-400/[0.08] text-rose-300 hover:border-rose-300/60",
  emerald: "border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-300 hover:border-emerald-300/60",
};

function TaskCard({ task }: { task: (typeof TASKS)[number] }) {
  return (
    <a
      href={task.href}
      className={`group block rounded-lg border p-4 transition-all hover:-translate-y-0.5 hover:bg-white/[0.05] ${accentClasses[task.accent]}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase text-current/75">{task.meta}</span>
        <span className="text-slate-500 transition-transform group-hover:translate-x-1">-&gt;</span>
      </div>
      <h3 className="text-lg font-semibold text-white">{task.title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-400">{task.description}</p>
    </a>
  );
}

function MetricCard({ label, value, detail, tone = "slate" }: { label: string; value: string; detail?: string; tone?: string }) {
  const tones: Record<string, string> = {
    slate: "border-white/10 bg-white/[0.035]",
    green: "border-emerald-400/20 bg-emerald-400/[0.07]",
    red: "border-red-400/20 bg-red-400/[0.07]",
    yellow: "border-amber-400/20 bg-amber-400/[0.07]",
  };

  return (
    <div className={`rounded-lg border p-4 ${tones[tone] || tones.slate}`}>
      <div className="text-xs font-medium uppercase text-slate-500">{label}</div>
      <div className="mt-2 truncate text-2xl font-semibold text-white">{value}</div>
      {detail && <div className="mt-1 truncate text-xs text-slate-500">{detail}</div>}
    </div>
  );
}

function jobTypeLabel(job: Job) {
  const config = (job.config || {}) as Record<string, unknown>;
  const type = String(config.job_type || "dubbing");
  const labels: Record<string, string> = {
    dubbing: "Dublagem",
    cutting: "Corte",
    transcription: "Transcricao",
    download: "Download",
    tts_generate: "Audio",
    voice_clone: "Clone de voz",
  };
  return labels[type] || type;
}

function jobInfo(job: Job) {
  const config = (job.config || {}) as Record<string, unknown>;
  const type = String(config.job_type || "dubbing");

  if (type === "dubbing") return `${config.src_lang || "auto"} -> ${config.tgt_lang || "pt"}`;
  if (type === "cutting") return String(config.mode || "manual");
  if (type === "transcription") return String(config.asr_engine || "whisper");
  if (type === "download") return String(config.quality || "best");
  if (type === "tts_generate" || type === "voice_clone") return String(config.lang || "pt");
  return "";
}

export default function Dashboard() {
  const [system, setSystem] = useState<Record<string, unknown> | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [sys, jbs] = await Promise.all([getSystemStatus(), listJobs()]);
        setSystem(sys);
        setJobs(jbs);
        setError(null);
      } catch {
        setError("API offline. Inicie o backend em http://localhost:8010.");
      }
    };
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const gpu = (system?.gpu || {}) as Record<string, unknown>;
  const cpu = (system?.cpu || {}) as Record<string, unknown>;
  const memory = (system?.memory || {}) as Record<string, unknown>;
  const ollama = (system?.ollama || {}) as Record<string, unknown>;
  const activeJobs = jobs.filter((j) => j.status === "running" || j.status === "queued");
  const completedJobs = jobs.filter((j) => j.status === "completed");

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-white/10 bg-white/[0.035] p-6 lg:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/[0.08] px-3 py-1 text-xs font-medium text-cyan-200">
              Revoix v{String(system?.version || "1.14.5")}
            </div>
            <h1 className="text-3xl font-semibold text-white lg:text-5xl">
              Producao de voz e video em uma unica fila.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
              Comece por uma tarefa simples. O Revoix cuida de transcricao, cortes, dublagem,
              audio e conversao com acompanhamento em tempo real.
            </p>
          </div>
          <a
            href="/jobs"
            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.08] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/[0.12]"
          >
            Ver fila de jobs
          </a>
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-red-400/25 bg-red-400/[0.08] p-4 text-sm text-red-200">{error}</div>
      )}

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">O que voce quer fazer?</h2>
            <p className="mt-1 text-sm text-slate-500">Escolha um fluxo. As opcoes avancadas ficam dentro de cada tela.</p>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {TASKS.map((task) => <TaskCard key={task.href} task={task} />)}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="GPU"
          value={gpu.available ? String(gpu.name || "NVIDIA") : "Offline"}
          detail={gpu.temperature_c ? `${gpu.temperature_c}C | ${gpu.power_w}W` : "Sem leitura de GPU"}
          tone={gpu.available ? "green" : "red"}
        />
        <MetricCard
          label="CPU"
          value={`${cpu.usage_pct || 0}%`}
          detail={`${cpu.cores || 0} cores`}
          tone={Number(cpu.usage_pct) > 80 ? "yellow" : "slate"}
        />
        <MetricCard
          label="RAM"
          value={`${memory.usage_pct || 0}%`}
          detail={`${Math.round(Number(memory.available_mb || 0) / 1024)}GB livres`}
          tone={Number(memory.usage_pct) > 80 ? "yellow" : "slate"}
        />
        <MetricCard
          label="Ollama"
          value={ollama.online ? "Online" : "Offline"}
          detail={Array.isArray(ollama.running_models) && ollama.running_models.length > 0 ? String(ollama.running_models[0]) : "Nenhum modelo carregado"}
          tone={ollama.online ? "green" : "red"}
        />
      </section>

      {activeJobs.length > 0 && (
        <section className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.07] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Em andamento</h2>
            <span className="text-sm text-cyan-200">{activeJobs.length} job(s)</span>
          </div>
          <div className="space-y-3">
            {activeJobs.map((job) => {
              const progress = (job.progress || {}) as Record<string, unknown>;
              const percent = Number(progress.percent || 0);
              return (
                <a key={String(job.id)} href={`/jobs/${job.id}`} className="block rounded-lg border border-white/10 bg-black/20 p-4 hover:bg-black/28">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-mono text-sm text-cyan-200">{String(job.id)}</div>
                      <div className="mt-1 text-sm text-slate-400">{jobTypeLabel(job)} | {String(progress.stage_name || "Na fila")}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-lg font-semibold text-white">{percent}%</div>
                      {!!progress.eta_text && <div className="text-xs text-slate-500">ETA {String(progress.eta_text)}</div>}
                    </div>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-cyan-300 transition-all" style={{ width: `${percent}%` }} />
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-white/10 bg-white/[0.025] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Historico recente</h2>
            <p className="mt-1 text-sm text-slate-500">{completedJobs.length} concluidos de {jobs.length} jobs.</p>
          </div>
          <a href="/jobs" className="text-sm font-medium text-cyan-300 hover:text-cyan-200">Abrir todos</a>
        </div>
        {jobs.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">
            Nenhum job ainda. Escolha uma tarefa acima para comecar.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.08]">
            {jobs.slice(0, 8).map((job) => (
              <a key={String(job.id)} href={`/jobs/${job.id}`} className="grid gap-2 py-3 text-sm hover:bg-white/[0.025] md:grid-cols-[1fr_120px_120px_100px]">
                <span className="font-mono text-slate-300">{String(job.id)}</span>
                <span className="text-slate-400">{jobTypeLabel(job)}</span>
                <span className="text-slate-500">{jobInfo(job)}</span>
                <span className={String(job.status) === "completed" ? "text-emerald-300" : String(job.status) === "failed" ? "text-red-300" : "text-cyan-300"}>
                  {String(job.status)}
                </span>
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
