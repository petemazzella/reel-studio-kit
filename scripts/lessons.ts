// Lessons learned from finished videos. Nothing is a rule until the user approves it.
//   npm run lessons                                    waiting + approved
//   npm run lessons -- add "<rule>" [--style <slug>] --proof "<video>: <what happened>" [--proof …]
//   npm run lessons -- approve <id> | reject <id>      only on the user's word
import { decideLesson, listLessons, proposeLesson, type Evidence } from '../server/lessons.ts';

const [cmd = 'list', ...args] = process.argv.slice(2);
if (cmd === 'add') {
  const evidence: Evidence[] = []; let style: string | null = null, rule = '';
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--style') style = args[++i];
    else if (args[i] === '--proof') { const [video, ...what] = (args[++i] ?? '').split(': '); evidence.push({ video, what: what.join(': ') }); }
    else rule = args[i];
  }
  const l = proposeLesson(rule, evidence, style);
  console.log(`Proposed ${l.id}: ${l.rule}`);
} else if (cmd === 'approve' || cmd === 'reject') {
  decideLesson(args[0], cmd === 'approve' ? 'approved' : 'rejected');
  console.log(`${args[0]}: ${cmd === 'approve' ? 'approved' : 'rejected'}`);
} else if (cmd === 'list') {
  for (const status of ['proposed', 'approved'] as const) {
    console.log(`\n${status === 'proposed' ? 'Waiting on the user' : 'Approved'}`);
    for (const l of listLessons(status)) { console.log(`- ${l.rule} [${l.style ?? 'all styles'}] ${l.id}`); for (const e of l.evidence) console.log(`    ${e.video}: ${e.what}`); }
  }
} else { console.error('Use: list | add | approve | reject'); process.exit(1); }
