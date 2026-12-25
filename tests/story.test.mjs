import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateAgainstSchema } from './mini-schema.mjs';

const ROOT = process.cwd();
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

const schema = readJson('schema/story.schema.json');
const story = readJson('story/story.json');
const en = readJson('story/locales/en.json');
const deductionsData = readJson('story/deductions.json');
const outfitsData = readJson('story/outfits.json');
const timedData = readJson('story/timed.json');
const bonusData = readJson('story/bonus.json');
const endingsData = readJson('story/endings.json');

const ALL_CHARACTERS = ['chr_daniel', 'chr_julian', 'chr_elena'];
const CRITICAL_CLUES = ['C01', 'C02', 'C03', 'C05', 'C07'];
const OPTIONAL_CLUES = ['C04', 'C06', 'C08'];
const ALL_CLUES = [...CRITICAL_CLUES, ...OPTIONAL_CLUES].sort();
const ENDING_IDS = ['E1', 'E2', 'E3', 'E4'];

const chaptersById = new Map();
const nodes = new Map();
const cluesById = new Map(story.clues.map((c) => [c.id, c]));
const charactersById = new Map(story.characters.map((c) => [c.id, c]));

for (const chapter of story.chapters) {
  assert.equal(chaptersById.has(chapter.id), false, `duplicate chapter ${chapter.id}`);
  chaptersById.set(chapter.id, chapter);
  for (const node of chapter.nodes) {
    assert.equal(nodes.has(node.id), false, `duplicate node ${node.id}`);
    nodes.set(node.id, node);
  }
}

function newState() {
  const meters = {};
  for (const c of story.characters) meters[c.id] = { ...c.startingMeters };
  return {
    chapterId: null,
    nodeId: null,
    meters,
    clues: [],
    flags: {},
    style: { sweet: 0, bold: 0, mysterious: 0 },
    loveLines: [],
    completedChapters: [],
    lastEnding: null,
  };
}

function applyEffects(state, effects) {
  if (!effects) return;
  for (const ch of effects.stats || []) {
    const meter = state.meters[ch.characterId];
    assert.ok(meter, `unknown char ${ch.characterId}`);
    if (ch.romance !== undefined) meter.romance = Math.max(0, Math.min(100, meter.romance + ch.romance));
    if (ch.trust !== undefined) meter.trust = Math.max(0, Math.min(100, meter.trust + ch.trust));
  }
  for (const id of effects.addClueIds || []) {
    assert.ok(cluesById.has(id), `unknown clue ${id}`);
    if (!state.clues.includes(id)) state.clues.push(id);
  }
  for (const f of effects.setMemoryFlags || []) state.flags[f] = true;
}

function conditionMet(state, cond) {
  if (cond.type === 'hasClue') return state.clues.includes(cond.clueId);
  if (cond.type === 'memoryFlag') return Boolean(state.flags[cond.flag]) === (cond.equals === undefined ? true : cond.equals);
  if (cond.type === 'stat') {
    const val = state.meters[cond.characterId][cond.stat];
    if (cond.op === 'gte') return val >= cond.value;
    if (cond.op === 'lte') return val <= cond.value;
    if (cond.op === 'gt') return val > cond.value;
    if (cond.op === 'lt') return val < cond.value;
    if (cond.op === 'eq') return val === cond.value;
  }
  throw new Error(`bad condition ${JSON.stringify(cond)}`);
}

const conditionsMet = (state, list) => (list || []).every((c) => conditionMet(state, c));
const availableChoices = (state, node) => node.choices.filter((c) => conditionsMet(state, c.conditions));

function enter(state, nodeId) {
  let id = nodeId;
  for (let i = 0; i < 1000; i += 1) {
    const node = nodes.get(id);
    assert.ok(node, `missing node ${id}`);
    state.nodeId = id;
    if (node.effects) applyEffects(state, node.effects);
    if (node.type === 'dialogue' || node.type === 'choice') return node;
    if (node.type === 'branch') {
      let next = node.defaultNextNodeId;
      for (const b of node.branches) {
        if (conditionsMet(state, b.when)) { next = b.nextNodeId; break; }
      }
      id = next;
      continue;
    }
    if (node.type === 'end') {
      if (!state.completedChapters.includes(state.chapterId)) state.completedChapters.push(state.chapterId);
      if (node.endingId) { state.lastEnding = node.endingId; return node; }
      const nextCh = chaptersById.get(node.nextChapterId);
      assert.ok(nextCh, `missing chapter ${node.nextChapterId}`);
      state.chapterId = nextCh.id;
      id = nextCh.entryNodeId;
      continue;
    }
  }
  throw new Error('guard limit reached');
}

function runPath(pickByNode) {
  const s = newState();
  const start = chaptersById.get(story.startChapterId);
  s.chapterId = start.id;
  enter(s, start.entryNodeId);
  for (let i = 0; i < 1000; i += 1) {
    const node = nodes.get(s.nodeId);
    if (node.type === 'end') return s;
    if (node.type === 'dialogue') { enter(s, node.nextNodeId); continue; }
    const avail = availableChoices(s, node);
    const wanted = pickByNode[node.id] || avail[0].id;
    const ch = avail.find((c) => c.id === wanted);
    assert.ok(ch, `choice ${wanted} unavailable at ${node.id}; available: ${avail.map((c) => c.id).join(', ')}`);
    if (ch.effects) applyEffects(s, ch.effects);
    if (ch.lineType) {
      s.style[ch.lineType] += 1;
      s.loveLines.push(ch.id);
    }
    enter(s, ch.nextNodeId);
  }
  throw new Error('runPath did not end');
}

test('schema validates Season 1 story document', () => {
  assert.deepEqual(validateAgainstSchema(schema, story), []);
  assert.equal(story.chapters.length, 3);
  assert.deepEqual(story.chapters.map((c) => c.id), ['ch01', 'ch02', 'ch03']);
});

test('cast matches Maya + Daniel (childhood friend) + Julian (heir) + Elena (best friend)', () => {
  assert.deepEqual(story.characters.map((c) => c.id), ALL_CHARACTERS);
  assert.equal(charactersById.get('chr_daniel').routeType, 'romance');
  assert.equal(charactersById.get('chr_julian').routeType, 'romance');
  assert.equal(charactersById.get('chr_elena').routeType, 'platonic');
});

test('all localization keys resolve and story.json has zero raw prose', () => {
  const rawFields = new Set(['text', 'label', 'title', 'prompt', 'summary', 'quote', 'speakerName', 'description']);
  const violations = [];
  const walk = (val, p) => {
    if (!val || typeof val !== 'object') return;
    if (Array.isArray(val)) { val.forEach((v, i) => walk(v, `${p}[${i}]`)); return; }
    for (const [k, v] of Object.entries(val)) {
      if (rawFields.has(k)) violations.push(`${p}.${k}`);
      if (k.endsWith('Key') && typeof v === 'string') {
        assert.ok(en.messages[v] && en.messages[v].trim().length > 0, `missing locale key ${v}`);
      }
      walk(v, `${p}.${k}`);
    }
  };
  walk(story, '$');
  walk(deductionsData, 'deductions');
  walk(outfitsData, 'outfits');
  walk(endingsData, 'endings');
  walk(bonusData, 'bonus');
  assert.deepEqual(violations, []);
});

test('every node, choice arm, and branch arm is reachable and reaches E1-E4', () => {
  const reachable = new Set();
  const q = [chaptersById.get('ch01').entryNodeId];
  while (q.length) {
    const id = q.shift();
    if (reachable.has(id)) continue;
    reachable.add(id);
    const n = nodes.get(id);
    assert.ok(n, `dangling node ${id}`);
    if (n.type === 'dialogue') q.push(n.nextNodeId);
    if (n.type === 'choice') n.choices.forEach((c) => q.push(c.nextNodeId));
    if (n.type === 'branch') { n.branches.forEach((b) => q.push(b.nextNodeId)); q.push(n.defaultNextNodeId); }
    if (n.type === 'end' && n.nextChapterId) q.push(chaptersById.get(n.nextChapterId).entryNodeId);
  }
  assert.equal(reachable.size, nodes.size, `unreachable: ${[...nodes.keys()].filter((k) => !reachable.has(k)).join(', ')}`);
  const endings = [...nodes.values()].filter((n) => n.type === 'end' && n.endingId).map((n) => n.endingId).sort();
  assert.deepEqual(endings, ENDING_IDS);
});

test('all four Season 1 endings (Daniel, Julian, Yourself, True Balance) are reachable', () => {
  const e1 = runPath({
    ch01_cafe_choice: 'ch01_cafe_bold',
    ch01_cliff_choice: 'ch01_cliff_daniel',
    ch02_daniel_line: 'ch02_daniel_sweet',
    ch03_future_choice: 'ch03_future_harbor',
    ch03_heart: 'ch03_choose_daniel',
  });
  assert.equal(e1.lastEnding, 'E1');

  const e2 = runPath({
    ch01_julian_choice: 'ch01_julian_bold',
    ch01_cliff_choice: 'ch01_cliff_julian',
    ch02_julian_line: 'ch02_julian_bold',
    ch03_future_choice: 'ch03_future_paris',
    ch03_heart: 'ch03_choose_julian',
  });
  assert.equal(e2.lastEnding, 'E2');

  const e3 = runPath({
    ch01_cafe_choice: 'ch01_cafe_receipt',
    ch01_cliff_choice: 'ch01_cliff_self',
    ch02_studio_choice: 'ch02_studio_press',
    ch03_future_choice: 'ch03_future_both',
    ch03_heart: 'ch03_choose_self',
  });
  assert.equal(e3.lastEnding, 'E3');

  const e4 = runPath({
    ch01_cafe_choice: 'ch01_cafe_sweet',
    ch01_career_choice: 'ch01_career_shared',
    ch01_julian_choice: 'ch01_julian_mysterious',
    ch01_cliff_choice: 'ch01_cliff_self',
    ch02_studio_choice: 'ch02_studio_check_log',
    ch02_daniel_line: 'ch02_daniel_sweet',
    ch02_julian_line: 'ch02_julian_sweet',
    ch02_family_choice: 'ch02_family_honest',
    ch03_future_choice: 'ch03_future_both',
    ch03_heart: 'ch03_choose_sapphire',
  });
  assert.equal(e4.lastEnding, 'E4');
});

test('300 randomized playthroughs always finish cleanly in E1-E4 with all critical clues', () => {
  const seen = new Set();
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 300; i += 1) {
    const s = newState();
    s.chapterId = 'ch01';
    enter(s, chaptersById.get('ch01').entryNodeId);
    for (let g = 0; g < 1000; g += 1) {
      const node = nodes.get(s.nodeId);
      if (node.type === 'end') break;
      if (node.type === 'dialogue') { enter(s, node.nextNodeId); continue; }
      const avail = availableChoices(s, node);
      assert.ok(avail.length >= (node.id === 'ch03_heart' ? 1 : 2), `insufficient choices at ${node.id}`);
      const ch = avail[Math.floor(rand() * avail.length)];
      if (ch.effects) applyEffects(s, ch.effects);
      if (ch.lineType) { s.style[ch.lineType] += 1; s.loveLines.push(ch.id); }
      enter(s, ch.nextNodeId);
    }
    assert.ok(ENDING_IDS.includes(s.lastEnding), `bad ending ${s.lastEnding}`);
    for (const cid of CRITICAL_CLUES) assert.ok(s.clues.includes(cid), `missing critical clue ${cid}`);
    assert.equal(s.completedChapters.length, 3);
    seen.add(s.lastEnding);
  }
  assert.ok(seen.size === 4, `expected all 4 endings sampled randomly, got ${[...seen].sort().join(', ')}`);
});

test('no ad IDs leak into story data and deduction pairs use valid clues', () => {
  const raw = JSON.stringify(story).toLowerCase();
  assert.ok(!raw.includes('admob') && !raw.includes('ca-app-pub'));
  assert.equal(deductionsData.deductions.length, 2);
  for (const d of deductionsData.deductions) {
    for (const pair of d.pairs) {
      for (const cid of pair) assert.ok(ALL_CLUES.includes(cid), `unknown deduction clue ${cid}`);
    }
  }
  assert.deepEqual(timedData.choices, {});
});

test('all referenced illustrated WebP art, fonts, splash, and icons exist', () => {
  const bgs = new Set();
  const exprs = new Set();
  for (const ch of story.chapters) {
    for (const n of ch.nodes) {
      if (n.backgroundId) bgs.add(n.backgroundId);
      if (n.speakerId && n.expressionId) exprs.add(n.expressionId);
    }
  }
  for (const bg of bgs) {
    assert.ok(fs.existsSync(path.join(ROOT, 'assets/backgrounds', `${bg}.webp`)), `missing bg ${bg}.webp`);
  }
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/backgrounds/bg_title.webp')));
  for (const who of ['maya', 'daniel', 'julian', 'elena']) {
    for (const e of ['neutral', 'happy', 'sad', 'blush']) {
      assert.ok(fs.existsSync(path.join(ROOT, 'assets/characters', `${who}_${e}.webp`)), `missing ${who}_${e}.webp`);
    }
  }
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/ui/splash.png')));
  assert.ok(fs.existsSync(path.join(ROOT, 'icon.png')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/ui/launcher_192.png')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/ui/adaptive_fg_432.png')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/ui/adaptive_bg_432.png')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/fonts/CormorantGaramond.ttf')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/fonts/Lora.ttf')));
});
