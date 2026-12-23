import { getJob, setStatus, type JobRow } from '../jobs.ts';
import { STEP_RESULT, STEP_START, STEPS, type Step } from '../state.ts';
import { transcribe } from './transcribe.ts';
import { cut } from './cut.ts';
import { captions } from './captions.ts';
import { grade } from './grade.ts';
import { render, type RenderOut } from './render.ts';
import { qc } from './qc.ts';
import { jobPitches, requestPitches } from '../pitches.ts';
import { exportToEditor } from '../editorBridge.ts';
import { placeGraphics, styleAutoPlaces } from '../placements.ts';

// Runs a job from `from` to QC, one step at a time. Each step's result goes into the event log.
export async function runJob(jobId: string, from: Step = 'transcribe') {
  const job = getJob(jobId);
  let renders: RenderOut[] = [];
  // Re-runs and resumed jobs: put the job back where the first step starts.
  if (job.status !== STEP_START[from]) {
    setStatus(job, STEP_START[from], 'watcher', { rerun: from }, { force: true });
  }
  try {
    for (const step of STEPS.slice(STEPS.indexOf(from))) {
      if (step === 'qc') {
        const result = await qc(job, renders.length ? renders : await render(job).then((r) => r.renders));
        setStatus(job, result.pass ? 'qc_passed' : 'qc_failed', 'watcher', {
          failed: result.checks.filter((c) => !c.pass).map((c) => `${c.check}: ${c.value} (${c.detail})`),
        });
        if (result.pass) {
          setStatus(job, 'in_review', 'watcher');
          // First time a video reaches review, pitch graphics for it (in the background).
          if (!jobPitches(job.id).length) void requestPitches(job.id);
        }
        continue;
      }
      const detail = await runStep(job, step);
      if (step === 'render') renders = (detail as { renders: RenderOut[] }).renders;
      // Once the cut exists, the video can open in the editor.
      if (step === 'cut') {
        const editor = await exportToEditor(job).catch((err) => ({ error: String(err?.message ?? err) }));
        Object.assign(detail, { editor });
        // A new project in a style that places its own templates: Claude places them (background).
        if ('project' in editor && !('skipped' in editor) && styleAutoPlaces(job.style)) {
          void placeGraphics(editor.project, { styleSlug: job.style!, jobId: job.id, brandId: job.brand_id })
            .catch((err) => console.error(`[place ${job.id}]`, (err as Error).message));
        }
      }
      setStatus(job, STEP_RESULT[step], 'watcher', step === 'render' ? summarizeRenders(renders) : detail);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[job ${jobId}] failed:`, message);
    setStatus(job, 'error', 'watcher', { error: message });
  }
}

function runStep(job: JobRow, step: Exclude<Step, 'qc'>) {
  switch (step) {
    case 'transcribe': return transcribe(job);
    case 'cut': return cut(job);
    case 'captions': return captions(job);
    case 'grade': return grade(job);
    case 'render': return render(job);
  }
}

function summarizeRenders(renders: RenderOut[]) {
  return { renders: renders.map((r) => ({ id: r.id, kind: r.kind, output_s: r.edl.output_duration })) };
}
