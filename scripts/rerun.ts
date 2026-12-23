// Re-run one job from a given step, outside the dev server.
// Usage: npm run rerun -- <job_id> <transcribe|cut|captions|grade|render|qc>
import { getDb } from '../server/db/index.ts';
import { runJob } from '../server/pipeline/runner.ts';
import { getJob } from '../server/jobs.ts';
import { STEPS, type Step } from '../server/state.ts';

const [jobId, step = 'transcribe'] = process.argv.slice(2);
if (!jobId || !STEPS.includes(step as Step)) {
  console.error(`Usage: npm run rerun -- <job_id> <${STEPS.join('|')}>`);
  process.exit(1);
}
getDb();
await runJob(jobId, (step === 'qc' ? 'render' : step) as Step);
const job = getJob(jobId);
console.log(`${job.title}: ${job.status}${job.error ? ` (${job.error})` : ''}`);
