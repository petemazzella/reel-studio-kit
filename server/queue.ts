import type { Step } from './state.ts';
import { runJob } from './pipeline/runner.ts';

// One job at a time: ffmpeg and whisper already use every core.
const pending: { jobId: string; from: Step }[] = [];
let running: string | null = null;

export function enqueue(jobId: string, from: Step = 'transcribe') {
  if (running === jobId || pending.some((p) => p.jobId === jobId)) return;
  pending.push({ jobId, from });
  void drain();
}

export function queueState() {
  return { running, pending: pending.map((p) => p.jobId) };
}

async function drain() {
  if (running) return;
  const next = pending.shift();
  if (!next) return;
  running = next.jobId;
  try {
    await runJob(next.jobId, next.from);
  } finally {
    running = null;
    void drain();
  }
}
