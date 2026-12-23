import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getDb, newId, now } from './db/index.ts';
import { loadConfig, paths } from './config.ts';

// Headless Claude Code for the judgment steps. Uses the user's logged-in CLI and
// subscription. Runs one at a time; every run is logged and recorded in `claude_runs`.

interface Task { runId: string; prompt: string; resolve: (text: string) => void; reject: (err: Error) => void }
const pending: Task[] = [];
let active = 0;

export function runClaude(skill: string, targetId: string, prompt: string): Promise<string> {
  const runId = newId();
  getDb().prepare("INSERT INTO claude_runs (id, skill, target_id, status, created_at) VALUES (?, ?, ?, 'queued', ?)")
    .run(runId, skill, targetId, now());
  return new Promise((resolve, reject) => {
    pending.push({ runId, prompt, resolve, reject });
    void drain();
  });
}

export function claudeBusy() {
  return active + pending.length;
}

async function drain() {
  if (active >= loadConfig().claude.concurrency) return;
  const task = pending.shift();
  if (!task) return;
  active++;
  const db = getDb();
  db.prepare("UPDATE claude_runs SET status = 'running', started_at = ? WHERE id = ?").run(now(), task.runId);
  try {
    let out: { text: string; cost: number | null };
    try {
      out = await once(task);
    } catch {
      out = await once(task); // one retry
    }
    db.prepare("UPDATE claude_runs SET status = 'done', cost_usd = ?, finished_at = ? WHERE id = ?").run(out.cost, now(), task.runId);
    task.resolve(out.text);
  } catch (err) {
    db.prepare("UPDATE claude_runs SET status = 'error', error = ?, finished_at = ? WHERE id = ?").run((err as Error).message, now(), task.runId);
    task.reject(err as Error);
  } finally {
    active--;
    void drain();
  }
}

function once(task: Task): Promise<{ text: string; cost: number | null }> {
  const timeoutMs = loadConfig().claude.timeout_s * 1000;
  const logDir = join(paths.work, '_claude');
  mkdirSync(logDir, { recursive: true });
  return new Promise((resolve, reject) => {
    // No tools: the server hands Claude all the context and writes the results itself.
    const child = spawn('claude', ['-p', '--output-format', 'json', '--tools', '', '--no-session-persistence'], {
      cwd: paths.root, stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => { child.kill('SIGTERM'); reject(new Error(`Claude timed out after ${timeoutMs / 1000}s`)); }, timeoutMs);
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('error', (err) => { clearTimeout(timer); reject(err); });
    child.on('close', (code) => {
      clearTimeout(timer);
      writeFileSync(join(logDir, `${task.runId}.log`), `# prompt\n${task.prompt}\n\n# stdout\n${stdout}\n\n# stderr\n${stderr}\n`);
      if (code !== 0) return reject(new Error(`claude exited ${code}: ${(stderr || stdout).trim().slice(-400)}`));
      try {
        const res = JSON.parse(stdout);
        if (res.is_error) return reject(new Error(`Claude returned an error: ${String(res.result).slice(0, 400)}`));
        resolve({ text: String(res.result ?? ''), cost: typeof res.total_cost_usd === 'number' ? res.total_cost_usd : null });
      } catch {
        reject(new Error(`Could not read Claude's output: ${stdout.slice(0, 300)}`));
      }
    });
    child.stdin.end(task.prompt);
  });
}

export { extractJson } from './text.ts';
