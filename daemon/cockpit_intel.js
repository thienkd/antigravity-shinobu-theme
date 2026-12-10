'use strict';

/**
 * Unified Cockpit Intelligence Module (`daemon/cockpit_intel.js`) — Pure MIT, Zero-Dep Node.js >= 22
 * Distills high-leverage capabilities for Antigravity 2.39+:
 * - Zero-Git-Binary Branch, Worktree, Rebase/Merge & Workspace Environment Safety Guard (`prod`/`staging`/`dev`)
 * - Reference Token Pricing, Cache Hit Rate %, Short-Interval Cache-Drop Alert, Streaming Speed (`tok/s`) & 30-Day Desktop+CLI Heatmap
 * - 7-Day Weekly Linear Quota Pacing (`ahead` / `watch` / `burning_fast`)
 * - Native `/swarm` Reader (`.system_generated/swarm/plan.json` & `swarm_view/view.json`) with Deterministic Role Classification & System Lock (`monitor*`/`narrator*`)
 * - Task Checklist (`task.md`) Progress Parser & PII-Redacted Markdown Session Exporter
 * - `.agytheme` v3.0 Schema Compatibility Normalizer
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_GIT_DEPTH = 12;
const MAX_GIT_BYTES = 4096;

const DANGEROUS_KEYS = new Set([
  '__proto__', 'constructor', 'prototype', 'toString', 'valueOf',
  'hasOwnProperty', 'isPrototypeOf', 'propertyIsEnumerable', 'toLocaleString',
]);

const MODEL_RATES = Object.freeze([
  { prefix: 'gemini-4-hydrogen', input: 1.25, cacheRead: 0.125, output: 10.0 },
  { prefix: 'gemini-4-neon', input: 0.50, cacheRead: 0.05, output: 3.0 },
  { prefix: 'gemini-4-argon', input: 2.00, cacheRead: 0.20, output: 12.0 },
  { prefix: 'gemini-4-carbon', input: 0.30, cacheRead: 0.03, output: 2.50 },
  { prefix: 'gemini-2.5-pro', input: 1.25, cacheRead: 0.31, output: 10.0 },
  { prefix: 'gemini-2.5-flash', input: 0.15, cacheRead: 0.0375, output: 0.60 },
  { prefix: 'claude-opus', input: 15.0, cacheRead: 1.50, output: 75.0 },
  { prefix: 'claude-sonnet', input: 3.0, cacheRead: 0.30, output: 15.0 },
  { prefix: 'claude-haiku', input: 0.80, cacheRead: 0.08, output: 4.0 },
]);
const DEFAULT_RATE = Object.freeze({ prefix: 'default', input: 1.0, cacheRead: 0.10, output: 5.0 });

const GIT_OP_MARKERS = [
  ['rebase-merge', 'rebase'],
  ['rebase-apply', 'rebase'],
  ['MERGE_HEAD', 'merge'],
  ['CHERRY_PICK_HEAD', 'cherry-pick'],
  ['REVERT_HEAD', 'revert'],
  ['BISECT_LOG', 'bisect'],
];

const SYSTEM_SWARM_ROLES = new Set(['monitor', 'narrator']);

function stripProto(val, depth = 0) {
  if (depth > 10 || val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.slice(0, 250).map((x) => stripProto(x, depth + 1));
  const out = Object.create(null);
  for (const [k, v] of Object.entries(val)) {
    if (DANGEROUS_KEYS.has(k)) continue;
    out[k] = stripProto(v, depth + 1);
  }
  return Object.assign({}, out);
}

function readJsonSafe(filePath, fallback = null) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return fallback;
    return stripProto(JSON.parse(fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '')));
  } catch (_) {
    return fallback;
  }
}

function isUncOrDevicePath(rawPath) {
  const s = String(rawPath || '').trim();
  return !s || s.includes('\0') || s.startsWith('\\\\') || s.startsWith('//') || /^\\\\[.?]\\/.test(s);
}

function readSmallText(filePath) {
  try {
    const st = fs.statSync(filePath);
    if (!st.isFile() || st.size > MAX_GIT_BYTES) return '';
    return fs.readFileSync(filePath, 'utf8').trim();
  } catch (_) {
    return '';
  }
}

/* ==========================================================================
 * 1. ZERO-GIT BRANCH, WORKTREE & ENVIRONMENT SAFETY GUARD
 * ========================================================================== */

function locateGitDir(startDir) {
  if (!startDir || isUncOrDevicePath(startDir)) return null;
  let dir = path.resolve(startDir);
  for (let depth = 0; depth < MAX_GIT_DEPTH; depth++) {
    const dotGit = path.join(dir, '.git');
    try {
      const st = fs.lstatSync(dotGit);
      if (st.isDirectory()) return { repoRoot: dir, gitDir: dotGit, isWorktree: false };
      if (st.isFile()) {
        const raw = readSmallText(dotGit);
        const m = raw.match(/^gitdir:\s*(.+)$/i);
        if (m) {
          const resolvedGitDir = path.resolve(dir, m[1].trim());
          const commonRel = readSmallText(path.join(resolvedGitDir, 'commondir'));
          const isWorktree = Boolean(commonRel || /[\\/]worktrees[\\/]/i.test(resolvedGitDir));
          return { repoRoot: dir, gitDir: resolvedGitDir, isWorktree };
        }
      }
    } catch (_) {}
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function classifyWorkspaceEnv(workspaceDir, branch, repoRoot) {
  for (const d of [repoRoot, workspaceDir].filter(Boolean)) {
    const cfg = readJsonSafe(path.join(d, '.agents', 'cockpit.json'));
    if (cfg && ['prod', 'staging', 'dev'].includes(String(cfg.env || '').toLowerCase())) {
      return { envType: String(cfg.env).toLowerCase(), source: '.agents/cockpit.json' };
    }
  }
  const b = String(branch || '').toLowerCase();
  const folder = path.basename(String(repoRoot || workspaceDir || '')).toLowerCase();
  if (/^(prod|production|release\/|hotfix\/)/.test(b) || /(^|[-_])(prod|production)($|[-_])/.test(folder)) {
    return { envType: 'prod', source: 'heuristic' };
  }
  if (/^(staging|stage|preprod|uat)/.test(b) || /(^|[-_])(staging|stage|uat)($|[-_])/.test(folder)) {
    return { envType: 'staging', source: 'heuristic' };
  }
  return { envType: 'dev', source: 'default' };
}

function readGitContext(workspaceDir) {
  if (!workspaceDir || typeof workspaceDir !== 'string' || isUncOrDevicePath(workspaceDir)) {
    return { isGitRepo: false, repoName: '', branch: '', detached: false, isWorktree: false, operation: '', envType: 'dev', envSource: 'default' };
  }
  const located = locateGitDir(workspaceDir);
  if (!located) {
    const envInfo = classifyWorkspaceEnv(workspaceDir, '', '');
    return { isGitRepo: false, repoName: path.basename(path.resolve(workspaceDir)), branch: '', detached: false, isWorktree: false, operation: '', envType: envInfo.envType, envSource: envInfo.source };
  }
  const headRaw = readSmallText(path.join(located.gitDir, 'HEAD'));
  let branch = '';
  let detached = false;
  if (headRaw.startsWith('ref:')) branch = headRaw.slice(4).trim().replace(/^refs\/heads\//, '');
  else if (/^[0-9a-f]{7,40}$/i.test(headRaw)) { branch = headRaw.slice(0, 7); detached = true; }

  let operation = '';
  for (const [marker, op] of GIT_OP_MARKERS) {
    if (fs.existsSync(path.join(located.gitDir, marker))) { operation = op; break; }
  }
  const envInfo = classifyWorkspaceEnv(workspaceDir, branch, located.repoRoot);
  return {
    isGitRepo: true,
    repoName: path.basename(located.repoRoot),
    branch,
    detached,
    isWorktree: located.isWorktree,
    operation,
    envType: envInfo.envType,
    envSource: envInfo.source,
  };
}

/* ==========================================================================
 * 2. PRICING, CACHE HIT / DROP DETECTOR, STREAMING SPEED & 30-DAY HEATMAP
 * ========================================================================== */

function normalizeModelKey(rawModel) {
  const s = String(rawModel || '').trim().toLowerCase();
  if (!s) return 'gemini-4-neon';
  if (/hydrogen/i.test(s)) return 'gemini-4-hydrogen';
  if (/neon/i.test(s)) return 'gemini-4-neon';
  if (/argon/i.test(s)) return 'gemini-4-argon';
  if (/carbon/i.test(s)) return 'gemini-4-carbon';
  const claude = s.match(/claude[\s-]*(opus|sonnet|haiku)/i);
  if (claude) return `claude-${claude[1].toLowerCase()}`;
  const g25 = s.match(/gemini[\s-]*2\.5[\s-]*(pro|flash)/i);
  if (g25) return `gemini-2.5-${g25[1].toLowerCase()}`;
  return s.replace(/[^a-z0-9._-]+/g, '-').slice(0, 48);
}

function estimateCostUsd({ model = '', inputTokens = 0, cacheReadTokens = 0, outputTokens = 0 }) {
  const key = normalizeModelKey(model);
  const rate = MODEL_RATES.find((r) => key.startsWith(r.prefix)) || DEFAULT_RATE;
  const inp = Math.max(0, Number(inputTokens) || 0);
  const cache = Math.max(0, Number(cacheReadTokens) || 0);
  const out = Math.max(0, Number(outputTokens) || 0);
  const uncached = Math.max(0, inp - cache);
  return Number(((uncached * rate.input + cache * rate.cacheRead + out * rate.output) / 1_000_000).toFixed(6));
}

function computeCacheMetrics(turns = []) {
  let totalInput = 0;
  let totalCacheRead = 0;
  let prevRate = null;
  let prevTs = 0;
  let cacheDropCount = 0;
  let lastCacheDrop = null;

  for (const t of turns) {
    const inp = Math.max(0, Number(t.inputTokens) || 0);
    const cache = Math.max(0, Number(t.cacheReadTokens) || 0);
    const denom = inp >= cache ? inp : inp + cache;
    if (denom <= 0) continue;
    totalInput += denom;
    totalCacheRead += Math.min(cache, denom);
    const rate = Math.min(1, cache / denom);
    const ts = Number(t.timestampMs) || 0;
    if (
      prevRate !== null &&
      prevRate >= 0.45 &&
      rate <= prevRate - 0.35 &&
      denom >= 4000 &&
      (ts === 0 || prevTs === 0 || (ts - prevTs >= 0 && ts - prevTs <= 5 * 60 * 1000))
    ) {
      cacheDropCount++;
      lastCacheDrop = { fromPct: Math.round(prevRate * 100), toPct: Math.round(rate * 100), timestampMs: ts };
    }
    prevRate = rate;
    if (ts > 0) prevTs = ts;
  }

  const hitRate = totalInput > 0 ? totalCacheRead / totalInput : 0;
  return {
    hitRate: Number(hitRate.toFixed(4)),
    hitPct: Math.round(hitRate * 100),
    totalInput,
    totalCacheRead,
    cacheDropCount,
    cacheDropAlert: cacheDropCount > 0,
    lastCacheDrop,
  };
}

function computeSpeedMetrics(turns = []) {
  const speeds = [];
  const ttfts = [];
  for (const t of turns) {
    const outTok = Math.max(0, Number(t.outputTokens) || 0);
    const ms = Number(t.streamingMs) || Number(t.durationMs) || 0;
    const ttft = Number(t.ttftMs) || 0;
    if (ttft > 0 && ttft < 120_000) ttfts.push(ttft);
    if (outTok >= 10 && ms >= 100 && ms < 600_000) {
      const tps = outTok / (ms / 1000);
      if (tps > 0.5 && tps < 2000) speeds.push(tps);
    }
  }
  const avg = speeds.length ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;
  const last = speeds.length ? speeds[speeds.length - 1] : 0;
  const avgTtftMs = ttfts.length ? ttfts.reduce((a, b) => a + b, 0) / ttfts.length : 0;
  return {
    lastTokPerSec: Number(last.toFixed(1)),
    avgTokPerSec: Number(avg.toFixed(1)),
    avgTtftMs: Math.round(avgTtftMs),
    samples: speeds.length,
  };
}

function scanTranscriptQuickStats(trPath) {
  const out = { tokens: 0, inputTokens: 0, cacheReadTokens: 0, outputTokens: 0, turns: 0, model: '', costUsd: 0, dayKey: '' };
  try {
    const st = fs.statSync(trPath);
    if (!st.isFile() || st.size === 0) return out;
    out.dayKey = new Date(st.mtimeMs).toISOString().slice(0, 10);
    const readLen = Math.min(st.size, 512 * 1024);
    const fd = fs.openSync(trPath, 'r');
    const buf = Buffer.allocUnsafe(readLen);
    try { fs.readSync(fd, buf, 0, readLen, st.size - readLen); } finally { fs.closeSync(fd); }
    for (const line of buf.toString('utf8').split(/\r?\n/)) {
      if (!line || line[0] !== '{') continue;
      let ev;
      try { ev = JSON.parse(line); } catch (_) { continue; }
      if (ev.model && typeof ev.model === 'string') out.model = normalizeModelKey(ev.model);
      const inp = Number(ev.input_tokens) || 0;
      const cache = Number(ev.cache_read_tokens) || 0;
      const ot = Number(ev.output_tokens) || 0;
      if (inp > 0 || cache > 0 || ot > 0) {
        out.inputTokens += inp;
        out.cacheReadTokens += cache;
        out.outputTokens += ot;
        out.tokens += inp + ot;
        out.turns++;
        out.costUsd += estimateCostUsd({ model: out.model, inputTokens: inp, cacheReadTokens: cache, outputTokens: ot });
      }
    }
    out.costUsd = Number(out.costUsd.toFixed(4));
  } catch (_) {}
  return out;
}

function scanBrainDir(brainDir, sourceLabel, limit = 60) {
  const rows = [];
  if (!brainDir || !fs.existsSync(brainDir)) return rows;
  try {
    const dirs = fs.readdirSync(brainDir, { withFileTypes: true }).filter((e) => e.isDirectory() && /^[0-9a-f-]{8,}$/i.test(e.name));
    const list = [];
    for (const d of dirs) {
      const tr = path.join(brainDir, d.name, '.system_generated', 'logs', 'transcript.jsonl');
      try {
        const st = fs.statSync(tr);
        if (st.isFile() && st.size > 0) list.push({ cid: d.name, tr, mtimeMs: st.mtimeMs });
      } catch (_) {}
    }
    list.sort((a, b) => b.mtimeMs - a.mtimeMs);
    for (const item of list.slice(0, limit)) {
      const stats = scanTranscriptQuickStats(item.tr);
      if (stats.turns > 0) rows.push({ ...stats, source: sourceLabel, cid: item.cid });
    }
  } catch (_) {}
  return rows;
}

function aggregateUsageHistory({ desktopBrainDir, cliBrainDir, days = 30, nowMs = Date.now() } = {}) {
  const desktopRows = scanBrainDir(desktopBrainDir, 'desktop');
  const cliRows = scanBrainDir(cliBrainDir, 'cli');
  const dayMap = new Map();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(nowMs - i * 86_400_000).toISOString().slice(0, 10);
    dayMap.set(date, { date, tokens: 0, turns: 0, costUsd: 0, level: 0 });
  }
  const modelMap = new Map();
  let desktopTokens = 0;
  let cliTokens = 0;
  let totalCostUsd = 0;

  for (const r of [...desktopRows, ...cliRows]) {
    if (r.source === 'desktop') desktopTokens += r.tokens;
    else cliTokens += r.tokens;
    totalCostUsd += r.costUsd;
    if (dayMap.has(r.dayKey)) {
      const cell = dayMap.get(r.dayKey);
      cell.tokens += r.tokens;
      cell.turns += r.turns;
      cell.costUsd = Number((cell.costUsd + r.costUsd).toFixed(4));
    }
    const mk = r.model || 'unknown';
    const cur = modelMap.get(mk) || { model: mk, inputTokens: 0, cacheReadTokens: 0, outputTokens: 0, turns: 0, costUsd: 0 };
    cur.inputTokens += r.inputTokens;
    cur.cacheReadTokens += r.cacheReadTokens;
    cur.outputTokens += r.outputTokens;
    cur.turns += r.turns;
    cur.costUsd = Number((cur.costUsd + r.costUsd).toFixed(4));
    modelMap.set(mk, cur);
  }

  const heatmap = Array.from(dayMap.values());
  const maxTok = Math.max(1, ...heatmap.map((c) => c.tokens));
  for (const c of heatmap) {
    c.level = c.tokens <= 0 ? 0 : c.tokens < maxTok * 0.25 ? 1 : c.tokens < maxTok * 0.5 ? 2 : c.tokens < maxTok * 0.75 ? 3 : 4;
  }
  const models = Array.from(modelMap.values())
    .map((m) => ({
      ...m,
      cacheHitPct: m.inputTokens > 0 ? Math.round((Math.min(m.cacheReadTokens, m.inputTokens) / m.inputTokens) * 100) : 0,
    }))
    .sort((a, b) => (b.inputTokens + b.outputTokens) - (a.inputTokens + a.outputTokens));

  return {
    days,
    heatmap,
    models,
    sources: { desktopTokens, cliTokens, desktopConversations: desktopRows.length, cliConversations: cliRows.length },
    totalTokens: desktopTokens + cliTokens,
    totalCostUsd: Number(totalCostUsd.toFixed(4)),
  };
}

/* ==========================================================================
 * 3. 7-DAY WEEKLY LINEAR QUOTA PACING
 * ========================================================================== */

function computeWeeklyQuotaPacing(quotaSnap, nowMs = Date.now()) {
  const empty = { available: false, remainingPct: 100, expectedRemainingPct: 100, deltaPct: 0, hoursToReset: 0, status: 'unknown' };
  const windows = (quotaSnap && quotaSnap.windows) || quotaSnap || {};
  let weekly = null;
  for (const [k, v] of Object.entries(windows)) {
    if (!v || !Number.isFinite(v.fraction)) continue;
    if (/week|7d/i.test(k) || (v.id && /week|7d/i.test(v.id))) {
      if (!weekly || v.fraction < weekly.fraction) weekly = v;
    }
  }
  if (!weekly) return empty;
  const frac = Math.max(0, Math.min(1, Number(weekly.fraction)));
  const resetMs = weekly.resetTime ? Date.parse(weekly.resetTime) : NaN;
  const remainingMs = Number.isFinite(resetMs) ? Math.max(0, resetMs - nowMs) : SEVEN_DAYS_MS / 2;
  const expected = Math.max(0, Math.min(1, remainingMs / SEVEN_DAYS_MS));
  const delta = frac - expected;
  const status = delta < -0.15 ? 'burning_fast' : delta < -0.05 ? 'watch' : 'ahead';
  return {
    available: true,
    remainingPct: Math.round(frac * 100),
    expectedRemainingPct: Math.round(expected * 100),
    deltaPct: Math.round(delta * 100),
    hoursToReset: Number((remainingMs / 3_600_000).toFixed(1)),
    status,
  };
}

/* ==========================================================================
 * 4. NATIVE /SWARM READER (plan.json + view.json) & CHECKLIST PARSER
 * ========================================================================== */

function isSystemSwarmWorkerName(name) {
  const n = String(name || '').trim().toLowerCase();
  return SYSTEM_SWARM_ROLES.has(n) || n.startsWith('monitor-') || n.startsWith('narrator-');
}

function classifySwarmWorkerRole(workerName, roleText = '') {
  const n = String(workerName || '').trim().toLowerCase();
  if (isSystemSwarmWorkerName(n)) return { category: 'system', archetype: 'neutral', systemLocked: true };
  const hay = `${n} ${String(roleText || '').toLowerCase()}`;
  if (/verif|audit|review|security|test|guard/.test(hay)) return { category: 'verifier', archetype: 'sentinel', systemLocked: false };
  if (/research|scout|explor|inspect|docs|doc|write/.test(hay)) return { category: 'research', archetype: 'scout', systemLocked: false };
  if (/browser|ui|web|visual|design|css/.test(hay)) return { category: 'browser', archetype: 'designer', systemLocked: false };
  if (/coord|plan|lead|arch/.test(hay)) return { category: 'coordinator', archetype: 'architect', systemLocked: false };
  return { category: 'builder', archetype: 'forger', systemLocked: false };
}

function readNativeSwarmState(brainDir, cid) {
  const empty = { active: false, goal: '', phase: '', progressPct: 0, groups: [], workers: [], source: 'none' };
  if (!brainDir || !cid) return empty;
  const sysDir = path.join(brainDir, cid, '.system_generated');
  const plan = readJsonSafe(path.join(sysDir, 'swarm', 'plan.json'));
  const view = readJsonSafe(path.join(sysDir, 'swarm_view', 'view.json'));
  if (!plan && !view) return empty;

  const byName = new Map();
  const upsert = (name, patch = {}) => {
    const clean = String(name || '').trim();
    if (!clean) return;
    const prev = byName.get(clean) || { name: clean, status: 'active', role: '', group: '', progressPct: 0 };
    const merged = { ...prev, ...patch };
    const cls = classifySwarmWorkerRole(clean, `${merged.role} ${merged.group}`);
    byName.set(clean, { ...merged, ...cls });
  };

  const groups = [];
  if (plan && Array.isArray(plan.groups)) {
    for (const g of plan.groups) {
      if (!g || typeof g !== 'object') continue;
      groups.push({ id: String(g.id || g.title || ''), title: String(g.title || g.name || ''), status: String(g.status || 'active') });
      if (Array.isArray(g.workers)) {
        for (const w of g.workers) {
          if (typeof w === 'string') upsert(w, { group: g.title || '', status: g.status || 'active' });
          else if (w && typeof w === 'object') upsert(w.name || w.id, { group: g.title || '', role: w.role || w.task || '', status: w.status || g.status || 'active' });
        }
      }
    }
  }
  if (view && Array.isArray(view.workers)) {
    for (const w of view.workers) {
      if (w && typeof w === 'object') upsert(w.name || w.id, { status: String(w.status || 'active'), role: String(w.summary || w.role || ''), progressPct: Number.isFinite(Number(w.progress)) ? Math.round(Number(w.progress)) : 0 });
    }
  } else if (view && Array.isArray(view.threads)) {
    for (const th of view.threads) {
      if (th && typeof th === 'object') upsert(th.owner || th.worker || th.name, { status: String(th.status || 'active'), role: String(th.title || th.summary || '') });
    }
  }

  const workers = Array.from(byName.values());
  const doneCount = workers.filter((w) => ['done', 'completed'].includes(String(w.status).toLowerCase())).length;
  const fallbackPct = workers.length > 0 ? Math.round((doneCount / workers.length) * 100) : 0;
  return {
    active: workers.length > 0 || groups.length > 0,
    goal: String((plan && plan.goal) || (view && view.goal) || ''),
    phase: String((view && view.phase) || (plan && plan.phase) || ''),
    progressPct: (view && view.progress != null && Number.isFinite(Number(view.progress))) ? Math.round(Number(view.progress)) : fallbackPct,
    groups,
    workers,
    source: plan && view ? 'plan+view' : plan ? 'plan.json' : 'view.json',
  };
}

function parseChecklistProgress(brainDir, cid) {
  const empty = { available: false, done: 0, inProgress: 0, pending: 0, total: 0, pct: 0, items: [] };
  if (!brainDir || !cid) return empty;
  const taskPath = path.join(brainDir, cid, 'task.md');
  if (!fs.existsSync(taskPath)) return empty;
  try {
    const items = [];
    for (const line of fs.readFileSync(taskPath, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*[-*]\s+\[([ xX/])\]\s+(.+)$/);
      if (!m) continue;
      const mark = m[1].toLowerCase();
      items.push({ status: mark === 'x' ? 'done' : mark === '/' ? 'in_progress' : 'pending', text: m[2].trim().slice(0, 140) });
    }
    const done = items.filter((i) => i.status === 'done').length;
    const inProgress = items.filter((i) => i.status === 'in_progress').length;
    const total = items.length;
    return { available: total > 0, done, inProgress, pending: total - done - inProgress, total, pct: total > 0 ? Math.round((done / total) * 100) : 0, items: items.slice(0, 24) };
  } catch (_) {
    return empty;
  }
}

/* ==========================================================================
 * 5. PII-REDACTED MARKDOWN SESSION EXPORTER & .AGYTHEME v3.0 NORMALIZER
 * ========================================================================== */

function redactSessionText(text) {
  let out = String(text || '');
  const home = os.homedir();
  if (home) {
    const esc = home.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(esc, 'gi'), '~');
    out = out.replace(new RegExp(home.replace(/\\/g, '/').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '~');
  }
  out = out.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '[redacted-id]');
  return out;
}

function exportConversationMarkdown(brainDir, cid, { redact = true } = {}) {
  const trPath = path.join(brainDir, cid, '.system_generated', 'logs', 'transcript.jsonl');
  if (!fs.existsSync(trPath)) return { ok: false, error: 'Transcript not found', turns: 0, markdown: '' };
  const lines = fs.readFileSync(trPath, 'utf8').split(/\r?\n/).filter((l) => l && l[0] === '{');
  const out = [
    '# Antigravity Session Export',
    '',
    `- **Conversation:** \`${redact ? '[redacted-id]' : cid}\``,
    `- **Exported At:** ${new Date().toISOString()}`,
    `- **PII Redaction:** ${redact ? 'Enabled' : 'Disabled'}`,
    '',
    '---',
    '',
  ];
  let turns = 0;
  for (const line of lines) {
    let ev;
    try { ev = JSON.parse(line); } catch (_) { continue; }
    const type = String(ev.type || '').toUpperCase();
    const content = typeof ev.content === 'string' ? ev.content.trim() : '';
    if (!content) continue;
    const clean = redact ? redactSessionText(content) : content;
    if (type === 'USER_INPUT') {
      turns++;
      out.push(`## Turn ${turns} — User`, '', clean, '');
    } else if (type === 'PLANNER_RESPONSE') {
      out.push(`### Assistant${ev.model ? ` (\`${ev.model}\`)` : ''}`, '', clean, '');
    }
  }
  return { ok: true, turns, markdown: out.join('\n') };
}

function normalizeAgyThemeV3Pack(rawObj) {
  const clean = stripProto(rawObj);
  if (!clean || typeof clean !== 'object') return { ok: false, error: 'Invalid pack JSON' };
  const schema = String(clean.schema || '').trim();
  if (schema !== 'agytheme/3.0' && schema !== 'agytheme/2.0') {
    return { ok: false, error: `Unsupported schema "${schema || 'missing'}"` };
  }
  const rawThemes = Array.isArray(clean.themes) ? clean.themes : (clean.theme ? [clean.theme] : []);
  if (!rawThemes.length) return { ok: false, error: 'Pack contains no themes' };
  const normalizedThemes = [];
  for (const rt of rawThemes.slice(0, 32)) {
    if (!rt || typeof rt !== 'object') continue;
    const name = String(rt.name || rt.id || '').trim().slice(0, 80);
    if (!name) continue;
    const tok = (rt.tokens && typeof rt.tokens === 'object') ? rt.tokens : rt;
    normalizedThemes.push({
      id: String(rt.id || name).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 64),
      name,
      concept: String(rt.concept || '').slice(0, 140),
      fxMode: String(rt.fxPreset || rt.fxMode || 'mist').replace(/[^a-z0-9_-]+/gi, '').slice(0, 32),
      primary: String(tok.primary || '#38bdf8').slice(0, 48),
      secondary: String(tok.secondary || '#818cf8').slice(0, 48),
      accent: String(tok.accent || tok.primary || '#38bdf8').slice(0, 48),
      overlayRgb: String(tok.overlayRgb || '12, 16, 28').slice(0, 32),
      defaultDimming: Number.isFinite(Number(tok.defaultDimming)) ? Math.max(0, Math.min(90, Math.round(Number(tok.defaultDimming)))) : 40,
      wallpaper: typeof rt.wallpaper === 'string' ? rt.wallpaper : '',
      companion: rt.companion && typeof rt.companion === 'object' ? rt.companion : null,
    });
  }
  if (!normalizedThemes.length) return { ok: false, error: 'No valid themes in pack' };
  const pack = {
    schema: 'agytheme/3.0',
    id: String(clean.id || 'custom-pack').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 64),
    name: String(clean.name || clean.id || 'Custom Pack').slice(0, 96),
    version: String(clean.version || '1.0.0').slice(0, 32),
    license: String(clean.license || 'MIT').slice(0, 80),
    themes: normalizedThemes,
  };
  pack.sha256 = crypto.createHash('sha256').update(JSON.stringify(pack), 'utf8').digest('hex');
  return { ok: true, pack };
}

module.exports = {
  readGitContext,
  normalizeModelKey,
  estimateCostUsd,
  computeCacheMetrics,
  computeSpeedMetrics,
  aggregateUsageHistory,
  computeWeeklyQuotaPacing,
  isSystemSwarmWorkerName,
  classifySwarmWorkerRole,
  readNativeSwarmState,
  parseChecklistProgress,
  exportConversationMarkdown,
  normalizeAgyThemeV3Pack,
};
