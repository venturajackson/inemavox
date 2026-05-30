"use client";

import { useEffect, useState } from "react";
import { deleteJob, listJobs } from "@/lib/api";

type Job = Record<string, unknown>;

const TYPE_LABELS: Record<string, string> = {
  all: "Todos",
  dubbing: "Dublagem",
  cutting: "Cortes",
  transcription: "Transcricoes",
  download: "Conversoes",
  tts_generate: "Audio",
  voice_clone: "Clone de voz",
};

const STATUS_LABELS: Record<string, string> = {
  all: "Todos",
  running: "Rodando",
  queued: "Fila",
  completed: "Concluidos",
  failed: "Falhas",
  cancelled: "Cancelados",
};

function jobType(job: Job) {
  return String(((job.config || {}) as Record<string, unknown>).job_type || "dubbing");
}

function jobSummary(job: Job) {
  const config = (job.config || {}) as Record<string, unknown>;
  const type = jobType(job);
  if (type === "dubbing") return `${config.src_lang || "auto"} -> ${config.tgt_lang || "pt"} | ${config.tts_engine || "edge"}`;
  if (type === "cutting") return `Modo ${config.mode || "manual"}`;
  if (type === "transcription") return `ASR ${config.asr_engine || "whisper"}`;
  if (type === "download") return String(config.quality || "best");
  if (type === "tts_generate" || type === "voice_clone") return String(config.text || "").slice(0, 90);
  return "";
}

function statusClass(status: string) {
  if (status === "completed") return "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-200";
  if (status === "running") return "border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-200";
  if (status === "queued") return "border-amber-400/25 bg-amber-400/[0.08] text-amber-200";
  if (status === "failed") return "border-red-400/25 bg-red-400/[0.08] text-red-200";
  return "border-white/10 bg-white/[0.05] text-slate-300";
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = () => {
    listJobs()
      .then((data) => {
        setJobs(data);
        setError(null);
      })
      .catch(() => setError("API offline. Verifique o backend em http://localhost:8010."));
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const filtered = jobs
    .filter((job) => statusFilter === "all" || job.status === statusFilter)
    .filter((job) => typeFilter === "all" || jobType(job) === typeFilter);

  const typeKeys = ["all", "dubbing", "cutting", "transcription", "download", "tts_generate", "voice_clone"];
  const statusKeys = ["all", "running", "queued", "completed", "failed", "cancelled"];

  async function handleDelete(e: React.MouseEvent, jobId: string) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(`Excluir job ${jobId} e todos os arquivos?`)) return;
    setDeleting(jobId);
    try {
      await deleteJob(jobId);
      load();
    } catch {
      setError("Erro ao excluir job.");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="rounded-xl border border-white/10 bg-white/[0.035] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-white">Jobs</h1>
            <p className="mt-2 text-sm text-slate-500">Acompanhe tudo que esta na fila, em execucao ou pronto para baixar.</p>
          </div>
          <a href="/" className="rounded-lg border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-white hover:bg-white/[0.1]">
            Nova tarefa
          </a>
        </div>
      </section>

      {error && <div className="rounded-lg border border-red-400/25 bg-red-400/[0.08] p-4 text-sm text-red-200">{error}</div>}

      <section className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {typeKeys.map((key) => {
            const count = key === "all" ? jobs.length : jobs.filter((job) => jobType(job) === key).length;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTypeFilter(key)}
                className={`rounded-md px-3 py-2 text-sm transition-colors ${typeFilter === key ? "bg-cyan-300 text-slate-950" : "bg-white/[0.05] text-slate-400 hover:text-white"}`}
              >
                {TYPE_LABELS[key]} ({count})
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          {statusKeys.map((key) => {
            const count = key === "all" ? jobs.length : jobs.filter((job) => job.status === key).length;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`rounded-md px-3 py-2 text-sm transition-colors ${statusFilter === key ? "bg-white text-slate-950" : "bg-white/[0.05] text-slate-400 hover:text-white"}`}
              >
                {STATUS_LABELS[key]} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="rounded-xl border border-dashed border-white/10 p-10 text-center text-sm text-slate-500">
          {jobs.length === 0 ? "Nenhum job criado ainda. Comece uma tarefa pela pagina inicial." : "Nenhum job corresponde aos filtros atuais."}
        </section>
      ) : (
        <section className="space-y-3">
          {filtered.map((job) => {
            const progress = (job.progress || {}) as Record<string, unknown>;
            const type = jobType(job);
            const status = String(job.status || "");
            const percent = Number(progress.percent || (status === "completed" ? 100 : 0));
            const jobId = String(job.id);

            return (
              <a
                key={jobId}
                href={`/jobs/${jobId}`}
                className="group relative block rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:bg-white/[0.055]"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm text-cyan-200">{jobId}</span>
                      <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-1 text-xs text-slate-300">{TYPE_LABELS[type] || type}</span>
                      <span className={`rounded-md border px-2 py-1 text-xs ${statusClass(status)}`}>{STATUS_LABELS[status] || status}</span>
                    </div>
                    <p className="mt-2 truncate text-sm text-slate-400">{jobSummary(job) || "Sem resumo disponivel"}</p>
                    <p className="mt-1 text-xs text-slate-600">
                      {job.created_at ? new Date(Number(job.created_at) * 1000).toLocaleString("pt-BR") : ""}
                      {job.duration_s ? ` | ${String(job.duration_s)}s` : ""}
                    </p>
                  </div>

                  <div className="w-full lg:w-64">
                    <div className="mb-1 flex justify-between text-xs text-slate-500">
                      <span>{String(progress.stage_name || status)}</span>
                      <span>{percent}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-cyan-300 transition-all" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleDelete(e, jobId)}
                  disabled={deleting === jobId}
                  className="absolute right-3 top-3 rounded-md px-2 py-1 text-xs text-slate-600 opacity-0 transition-opacity hover:bg-red-400/[0.08] hover:text-red-200 disabled:opacity-50 group-hover:opacity-100"
                >
                  {deleting === jobId ? "..." : "Excluir"}
                </button>
              </a>
            );
          })}
        </section>
      )}
    </div>
  );
}
