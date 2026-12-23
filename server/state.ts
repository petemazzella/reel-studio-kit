// Status machines. Illegal transitions throw.

export const JOB_STATUSES = [
  'new', 'transcribed', 'cut', 'captioned', 'graded', 'rendered',
  'qc_failed', 'qc_passed', 'in_review', 'approved', 'changes_requested', 'done', 'error',
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

const JOB_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
  new: ['transcribed'],
  transcribed: ['cut'],
  cut: ['captioned'],
  captioned: ['graded'],
  graded: ['rendered'],
  rendered: ['qc_passed', 'qc_failed'],
  qc_failed: ['cut', 'captioned'],
  qc_passed: ['in_review'],
  in_review: ['approved', 'changes_requested'],
  approved: ['done'],
  changes_requested: ['cut', 'captioned'],
  done: [],
  error: [],
};

// Any running step can fail into `error`, and a re-run can restart a job from an earlier step.
const RERUN_TARGETS: JobStatus[] = ['new', 'transcribed', 'cut', 'captioned'];

export function canTransitionJob(from: JobStatus, to: JobStatus): boolean {
  if (to === 'error') return from !== 'done';
  if (from === 'error') return RERUN_TARGETS.includes(to);
  return JOB_TRANSITIONS[from].includes(to);
}

export function assertJobTransition(from: JobStatus, to: JobStatus) {
  if (!canTransitionJob(from, to)) throw new Error(`Illegal job transition ${from} → ${to}`);
}

export const PITCH_STATUSES = [
  'pitched', 'passed', 'approved', 'directions_generating', 'directions_ready',
  'directions_rejected', 'direction_picked', 'building', 'in_library',
  'clip_generating', 'clip_ready', 'clip_rejected', 'placed', 'error',
] as const;
export type PitchStatus = (typeof PITCH_STATUSES)[number];

// `error`: making directions failed. Retrying goes back through directions_generating.
const PITCH_TRANSITIONS: Record<PitchStatus, PitchStatus[]> = {
  pitched: ['passed', 'approved'],
  passed: ['pitched'],
  approved: ['directions_generating', 'pitched'],
  directions_generating: ['directions_ready', 'error'],
  directions_ready: ['direction_picked', 'directions_rejected'],
  directions_rejected: ['directions_generating'],
  direction_picked: ['building', 'clip_generating'],
  building: ['in_library', 'error'],
  in_library: ['directions_rejected', 'passed'],
  clip_generating: ['clip_ready', 'error'],
  clip_ready: ['placed', 'clip_rejected', 'directions_rejected', 'passed'],
  clip_rejected: ['direction_picked'],
  placed: ['directions_rejected', 'passed'],
  error: ['directions_generating'],
};

// building is only for graphics, clip_generating only for B-roll.
const KIND_ONLY: Partial<Record<PitchStatus, 'graphic' | 'broll'>> = { building: 'graphic', clip_generating: 'broll' };

export function assertPitchTransition(from: PitchStatus, to: PitchStatus, kind?: 'graphic' | 'broll') {
  if (!PITCH_TRANSITIONS[from].includes(to)) throw new Error(`Illegal pitch transition ${from} → ${to}`);
  if (kind && KIND_ONLY[to] && KIND_ONLY[to] !== kind) throw new Error(`Illegal pitch transition ${from} → ${to} for a ${kind} pitch`);
}

// Pipeline order: which status each step produces.
export const STEPS = ['transcribe', 'cut', 'captions', 'grade', 'render', 'qc'] as const;
export type Step = (typeof STEPS)[number];

export const STEP_RESULT: Record<Exclude<Step, 'qc'>, JobStatus> = {
  transcribe: 'transcribed',
  cut: 'cut',
  captions: 'captioned',
  grade: 'graded',
  render: 'rendered',
};

// Status a job must be in before a step re-runs from scratch.
export const STEP_START: Record<Step, JobStatus> = {
  transcribe: 'new',
  cut: 'transcribed',
  captions: 'cut',
  grade: 'captioned',
  render: 'graded',
  qc: 'rendered',
};
