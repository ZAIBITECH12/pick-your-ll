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
const sample = readJson('story/sample-chapter.json');

const ALL_CHARACTERS = ['chr_wren', 'chr_theo', 'chr_dahlia', 'chr_milo'];
const ROMANCEABLE = ['chr_wren', 'chr_theo', 'chr_dahlia'];
const CRITICAL_CLUES = ['C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C09', 'C10', 'C12', 'C13', 'C15', 'C16'];
const OPTIONAL_CLUES = ['C08', 'C11', 'C14', 'C17', 'C18'];
const ALL_CLUES = [...CRITICAL_CLUES, ...OPTIONAL_CLUES].sort();
const EXPECTED_CLUE_CHAPTER = {
  C01: 'ch01', C02: 'ch01', C03: 'ch02', C04: 'ch02', C05: 'ch02',
  C06: 'ch03', C07: 'ch03', C08: 'ch03', C09: 'ch04', C10: 'ch04', C11: 'ch04',
  C12: 'ch05', C13: 'ch05', C14: 'ch05', C15: 'ch06', C16: 'ch06', C17: 'ch06', C18: 'ch07',
};
const ENDING_IDS = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6'];

// ---------- Indexes ----------
const chaptersById = new Map();
const nodes = new Map();
const nodeChapter = new Map();
const choicesById = new Map();
const cluesById = new Map(story.clues.map((c) => [c.id, c]));
const charactersById = new Map(story.characters.map((c) => [c.id, c]));
for (const chapter of story.chapters) {
  assert.equal(chaptersById.has(chapter.id), false, `duplicate chapter ${chapter.id}`);
  chaptersById.set(chapter.id, chapter);
  for (const node of chapter.nodes) {
    assert.equal(nodes.has(node.id), false, `duplicate node ${node.id}`);
    nodes.set(node.id, node);
    nodeChapter.set(node.id, chapter.id);
    if (node.type === 'choice') {
      for (const choice of node.choices) {
        assert.equal(choicesById.has(choice.id), false, `duplicate choice ${choice.id}`);
        choicesById.set(choice.id, { choice, node, chapterId: chapter.id });
      }
    }
  }
}
const deductionsById = new Map(deductionsData.deductions.map((d) => [d.id, d]));
const outfitsById = new Map(outfitsData.outfits.map((o) => [o.id, o]));

// ---------- Reference simulator (mirrors scripts/story_engine.gd semantics) ----------
function newState() {
  const meters = {};
  for (const character of story.characters) meters[character.id] = { ...character.startingMeters };
  return {
    chapterId: null,
    nodeId: null,
    meters,
    clues: [],
    flags: {},
    style: { sweet: 0, bold: 0, mysterious: 0 },
    loveLines: [],
    deductions: [],
    completedChapters: [],
    lastEnding: null,
    backgroundId: null,
    musicId: null,
  };
}
function cloneState(state) { return JSON.parse(JSON.stringify(state)); }

function getMeter(state, characterId, stat) {
  const meter = state.meters[characterId];
  assert.ok(meter, `unknown character ${characterId}`);
  assert.ok(Object.prototype.hasOwnProperty.call(meter, stat), `${characterId} has no ${stat} meter`);
  return meter[stat];
}
function adjustMeter(state, characterId, stat, delta) {
  const meter = state.meters[characterId];
  assert.ok(meter, `unknown character ${characterId}`);
  assert.ok(Object.prototype.hasOwnProperty.call(meter, stat), `${characterId} has no ${stat} meter`);
  meter[stat] = Math.max(0, Math.min(100, meter[stat] + delta));
}
function applyEffects(state, effects) {
  if (!effects) return;
  for (const change of effects.stats || []) {
    if (change.romance !== undefined) adjustMeter(state, change.characterId, 'romance', change.romance);
    if (change.trust !== undefined) adjustMeter(state, change.characterId, 'trust', change.trust);
  }
  for (const clueId of effects.addClueIds || []) {
    assert.ok(cluesById.has(clueId), `unknown clue ${clueId}`);
    if (!state.clues.includes(clueId)) state.clues.push(clueId);
  }
  for (const flag of effects.setMemoryFlags || []) state.flags[flag] = true;
}
function solveDeductions(state) {
  for (const deduction of deductionsData.deductions) {
    if (state.deductions.includes(deduction.id)) continue;
    const allOwned = deduction.pairs.every(([a, b]) => state.clues.includes(a) && state.clues.includes(b));
    if (allOwned) {
      state.deductions.push(deduction.id);
      state.flags[deduction.flag] = true;
    }
  }
}
function conditionMet(state, condition) {
  if (condition.type === 'hasClue') return state.clues.includes(condition.clueId);
  if (condition.type === 'memoryFlag') {
    const actual = Boolean(state.flags[condition.flag]);
    return actual === (condition.equals === undefined ? true : condition.equals);
  }
  if (condition.type === 'stat') {
    const actual = getMeter(state, condition.characterId, condition.stat);
    switch (condition.op) {
      case 'gte': return actual >= condition.value;
      case 'lte': return actual <= condition.value;
      case 'gt': return actual > condition.value;
      case 'lt': return actual < condition.value;
      case 'eq': return actual === condition.value;
      default: throw new Error(`unknown op ${condition.op}`);
    }
  }
  throw new Error(`unknown condition ${condition.type}`);
}
function conditionsMet(state, conditions) {
  return (conditions || []).every((condition) => conditionMet(state, condition));
}
function availableChoices(state, node) {
  return node.choices.filter((choice) => conditionsMet(state, choice.conditions));
}
function enterNode(state, nodeId, opts = {}) {
  const autoSolve = opts.autoSolve !== false;
  let currentId = nodeId;
  for (let guard = 0; guard < 5000; guard += 1) {
    const node = nodes.get(currentId);
    assert.ok(node, `unknown node ${currentId}`);
    state.nodeId = currentId;
    if (node.backgroundId) state.backgroundId = node.backgroundId;
    if (node.musicId) state.musicId = node.musicId;
    if (node.effects) {
      applyEffects(state, node.effects);
      if (autoSolve) solveDeductions(state);
    }
    if (node.type === 'dialogue') {
      if (autoSolve && node.id === 'ch07_board_reminder') {
        solveDeductions(state);
        currentId = node.nextNodeId;
        continue;
      }
      if (!autoSolve && node.id === 'ch07_board_reminder' && opts.autoBoard !== false) {
        return { node, atReminder: true };
      }
      return { node };
    }
    if (node.type === 'choice') return { node };
    if (node.type === 'branch') {
      let target = node.defaultNextNodeId;
      let matched = false;
      for (const branch of node.branches) {
        if (conditionsMet(state, branch.when)) {
          target = branch.nextNodeId;
          matched = true;
          break;
        }
      }
      assert.ok(nodes.has(target), `branch ${node.id} -> missing ${target} (matched=${matched})`);
      currentId = target;
      continue;
    }
    if (node.type === 'end') {
      if (node.endingId) {
        state.lastEnding = node.endingId;
        if (!state.completedChapters.includes(state.chapterId)) state.completedChapters.push(state.chapterId);
        return { node, ended: true };
      }
      if (node.nextChapterId) {
        if (!state.completedChapters.includes(state.chapterId)) state.completedChapters.push(state.chapterId);
        const nextChapter = chaptersById.get(node.nextChapterId);
        assert.ok(nextChapter, `unknown next chapter ${node.nextChapterId}`);
        state.chapterId = nextChapter.id;
        currentId = nextChapter.entryNodeId;
        continue;
      }
    }
    throw new Error(`unhandled node ${JSON.stringify(node)}`);
  }
  throw new Error('node guard exceeded');
}
function startNewGame(opts = {}) {
  const state = newState();
  const startChapter = chaptersById.get(story.startChapterId);
  assert.ok(startChapter, 'start chapter missing');
  state.chapterId = startChapter.id;
  enterNode(state, startChapter.entryNodeId, opts);
  return state;
}
function advanceDialogue(state, opts = {}) {
  const node = nodes.get(state.nodeId);
  assert.equal(node.type, 'dialogue', `advanceDialogue at non-dialogue ${state.nodeId}`);
  return enterNode(state, node.nextNodeId, opts);
}
function choose(state, choiceId, opts = {}) {
  const node = nodes.get(state.nodeId);
  assert.equal(node.type, 'choice', `choose at non-choice ${state.nodeId}`);
  if (node.id === 'ch07_board_reminder') throw new Error('board reminder is not a choice');
  const allowed = availableChoices(state, node);
  const choice = allowed.find((c) => c.id === choiceId);
  assert.ok(choice, `choice ${choiceId} not available at ${node.id}; offered: ${allowed.map((c) => c.id).join(', ')}`);
  if (choice.effects) {
    applyEffects(state, choice.effects);
    if (opts.autoSolve !== false) solveDeductions(state);
  }
  if (choice.lineType) {
    state.style[choice.lineType] += 1;
    state.loveLines.push({
      choiceId: choice.id,
      nodeId: node.id,
      chapterId: state.chapterId,
      lineType: choice.lineType,
      textKey: choice.textKey,
    });
  }
  return enterNode(state, choice.nextNodeId, opts);
}

// Scripted path policy
const FOCUS_CHAPTERS = ['ch01', 'ch02', 'ch03', 'ch04', 'ch06', 'ch07'];
const TEAM_GROUP_CHOICES = {
  ch01: 'ch01_team_shared',
  ch02: 'ch02_team_shared',
  ch03: 'ch03_team_shared',
  ch04: 'ch04_team_shared',
  ch07: 'ch07_team_shared',
};
const TEAM_ALT_CHOICES = {
  ch01: 'ch01_team_wren',
  ch02: 'ch02_team_milo',
  ch03: 'ch03_team_wren',
  ch04: 'ch04_team_dahlia',
  ch07: 'ch07_team_wren',
};
const OBSERVE_CLUE_CHOICES = {
  ch03_observe: 'ch03_observe_look',
  ch04_observe: 'ch04_observe_take',
  ch05_observe: 'ch05_observe_stop',
  ch06_observe: 'ch06_observe_ask',
  ch07_observe: 'ch07_observe_read',
};
const OBSERVE_SKIP_CHOICES = {
  ch03_observe: 'ch03_observe_privacy',
  ch04_observe: 'ch04_observe_return',
  ch05_observe: 'ch05_observe_pass',
  ch06_observe: 'ch06_observe_nopry',
  ch07_observe: 'ch07_observe_leave',
};

function scriptedPick(node, config) {
  if (node.id === 'ch07_board_reminder') return null; // handled by simulator
  if (node.id.endsWith('_focus')) {
    const ch = node.id.slice(0, -'_focus'.length);
    let key = config.focus || 'wren';
    if (config.focusByChapter) key = config.focusByChapter[ch];
    return `${node.id}_${key}`;
  }
  if (node.id.endsWith('_line')) return `${node.id}_${config.line || 'sweet'}`;
  if (node.id === 'ch03_timed') return config.timedChoice || 'ch03_timed_wait';
  if (node.id === 'ch05_dance') return `ch05_dance_${config.dance || 'wren'}`;
  if (node.id === 'ch06_theo') return config.theoChoice || 'ch06_theo_stand';
  if (node.id === 'ch06_dahlia') return config.dahliaChoice || 'ch06_dahlia_promise';
  if (node.id.endsWith('_team')) {
    const ch = node.id.slice(0, -'_team'.length);
    return config.group === false ? TEAM_ALT_CHOICES[ch] : TEAM_GROUP_CHOICES[ch];
  }
  if (Object.prototype.hasOwnProperty.call(OBSERVE_CLUE_CHOICES, node.id)) {
    return config.optionalClues ? OBSERVE_CLUE_CHOICES[node.id] : OBSERVE_SKIP_CHOICES[node.id];
  }
  if (node.id === 'ch07_accuse') return `ch07_accuse_${config.accuse || 'milo'}`;
  if (node.id === 'ch08_heart') return `ch08_choose_${config.heart || 'company'}`;
  throw new Error(`scriptedPick has no rule for choice node ${node.id}`);
}

function runScript(config, opts = {}) {
  let state = startNewGame(opts);
  const trace = [];
  for (let guard = 0; guard < 5000; guard += 1) {
    const node = nodes.get(state.nodeId);
    if (node.type === 'end') return { state, trace };
    if (node.type === 'dialogue') {
      if (node.id === 'ch07_board_reminder') {
        if (opts.autoSolve === false) solveDeductions(state);
      }
      advanceDialogue(state, opts);
      continue;
    }
    if (node.type === 'choice') {
      if (opts.dryRunAtHeart && node.id === 'ch08_heart') return { state, trace };
      const pick = scriptedPick(node, config);
      trace.push({ node: node.id, choice: pick });
      choose(state, pick, opts);
      continue;
    }
    throw new Error(`unexpected node type ${node.type}`);
  }
  throw new Error(`scripted run did not terminate (${state.nodeId})`);
}

function pickRandom(items, rng) {
  return items[Math.floor(rng() * items.length)];
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function runRandom(seed) {
  const rng = mulberry32(seed);
  const state = startNewGame();
  for (let guard = 0; guard < 5000; guard += 1) {
    const node = nodes.get(state.nodeId);
    if (node.type === 'end') return state;
    if (node.type === 'dialogue') {
      advanceDialogue(state);
      continue;
    }
    const allowed = availableChoices(state, node);
    assert.ok(allowed.length >= (node.id === 'ch08_heart' ? 1 : 2), `choice node ${node.id} offered ${allowed.length} choices`);
    choose(state, pickRandom(allowed, rng).id);
  }
  throw new Error(`random run seed ${seed} did not terminate`);
}

// ---------- Tests ----------
test('schema validates canonical story and sample chapter', () => {
  assert.deepEqual(validateAgainstSchema(schema, sample), []);
  assert.deepEqual(validateAgainstSchema(schema, story), []);
  assert.equal(story.storyId, 'pick-your-love-lines');
  assert.equal(story.schemaVersion, '1.0.0');
  assert.equal(story.defaultLocale, 'en');
});

test('canonical story contains 8 ordered chapters with 5-7 minute targets metadata', () => {
  assert.equal(story.chapters.length, 8);
  assert.deepEqual(story.chapters.map((c) => c.id), ['ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06', 'ch07', 'ch08']);
  assert.deepEqual(story.chapters.map((c) => c.order), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(story.startChapterId, 'ch01');
});

test('characters match the four adult cast members and meter baseline', () => {
  assert.deepEqual(story.characters.map((c) => c.id), ALL_CHARACTERS);
  for (const character of story.characters) {
    if (character.routeType === 'romance') {
      assert.deepEqual(character.startingMeters, { romance: 20, trust: 30 });
    } else {
      assert.deepEqual(character.startingMeters, { trust: 30 });
    }
  }
  assert.equal(charactersById.get('chr_milo').routeType, 'platonic');
});

test('clue inventory, chapters, kinds, and localization keys are complete', () => {
  assert.deepEqual([...cluesById.keys()].sort(), ALL_CLUES);
  assert.equal(cluesById.size, 18);
  for (const id of ALL_CLUES) {
    const clue = cluesById.get(id);
    assert.equal(clue.chapterId, EXPECTED_CLUE_CHAPTER[id], `${id} chapter`);
    assert.equal(clue.kind, OPTIONAL_CLUES.includes(id) ? 'optional' : 'critical', `${id} kind`);
    for (const field of ['titleKey', 'summaryKey', 'sourceKey']) assert.ok(en.messages[clue[field]], `${id} missing ${field}`);
  }
});

test('all story and auxiliary localization keys resolve to complete English messages', () => {
  const referenced = new Set();
  const collectKeyFields = (value) => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) { value.forEach(collectKeyFields); return; }
    for (const [k, v] of Object.entries(value)) {
      if (k.endsWith('Key') && typeof v === 'string') referenced.add(v);
      else if (k === 'bodyKeys' || k === 'textKey') { if (typeof v === 'string') referenced.add(v); else collectKeyFields(v); }
      else collectKeyFields(v);
    }
  };
  collectKeyFields(story);
  collectKeyFields(deductionsData);
  collectKeyFields(outfitsData);
  collectKeyFields(bonusData);
  collectKeyFields(endingsData);
  for (const key of referenced) {
    assert.match(key, /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)+$/, `bad localization key ${key}`);
    assert.equal(typeof en.messages[key], 'string', `missing localization key ${key}`);
    assert.ok(en.messages[key].trim().length > 0, `empty localization value ${key}`);
    const placeholders = [...en.messages[key].matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
    for (const p of placeholders) assert.equal(p, 'name', `unsupported placeholder {${p}} in ${key}`);
  }
  const requiredUiKeys = ['ui.title', 'ui.result.share_summary', 'ui.bonus.note', 'ui.consent.body', 'ui.credits.body'];
  for (const key of requiredUiKeys) assert.ok(en.messages[key], `missing required UI key ${key}`);
});

test('story JSON contains no raw-prose fields or unkeyed player-facing strings', () => {
  const rawFields = new Set(['text', 'label', 'title', 'prompt', 'summary', 'quote', 'speakerName', 'description']);
  const violations = [];
  (function walk(value, p) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) { value.forEach((v, i) => walk(v, `${p}[${i}]`)); return; }
    for (const [k, v] of Object.entries(value)) {
      if (rawFields.has(k)) violations.push(`${p}.${k}`);
      walk(v, `${p}.${k}`);
    }
  })(story, '$');
  assert.deepEqual(violations, []);
  assert.ok(!JSON.stringify(story).includes('The Arden Theatre glows'), 'prose leaked into story.json');
});

test('all node, branch, chapter, and choice references resolve', () => {
  assert.ok(chaptersById.has(story.startChapterId));
  for (const chapter of story.chapters) {
    assert.ok(chapter.nodes.some((n) => n.id === chapter.entryNodeId), `${chapter.id} entry missing`);
    for (const node of chapter.nodes) {
      if (node.type === 'dialogue') assert.ok(nodes.has(node.nextNodeId), `${node.id} -> ${node.nextNodeId}`);
      if (node.type === 'choice') {
        assert.ok(node.choices.length >= 2 && node.choices.length <= 6);
        for (const choice of node.choices) assert.ok(nodes.has(choice.nextNodeId), `${choice.id} -> ${choice.nextNodeId}`);
      }
      if (node.type === 'branch') {
        assert.ok(nodes.has(node.defaultNextNodeId), `${node.id} default -> ${node.defaultNextNodeId}`);
        for (const branch of node.branches) assert.ok(nodes.has(branch.nextNodeId), `${node.id} branch -> ${branch.nextNodeId}`);
      }
      if (node.type === 'dialogue' && node.speakerId && node.speakerId !== 'protagonist') {
        assert.ok(charactersById.has(node.speakerId), `${node.id} speaker ${node.speakerId}`);
      }
      if (node.type === 'end' && node.nextChapterId) assert.ok(chaptersById.has(node.nextChapterId), `${node.id} next chapter`);
    }
  }
});

test('every node and every choice/branch arm can reach one of the six endings', () => {
  // Structural reachability from the start.
  const reachable = new Set();
  const queue = [chaptersById.get(story.startChapterId).entryNodeId];
  while (queue.length) {
    const id = queue.shift();
    if (reachable.has(id)) continue;
    reachable.add(id);
    const node = nodes.get(id);
    if (node.type === 'dialogue') queue.push(node.nextNodeId);
    if (node.type === 'choice') node.choices.forEach((c) => queue.push(c.nextNodeId));
    if (node.type === 'branch') {
      node.branches.forEach((b) => queue.push(b.nextNodeId));
      queue.push(node.defaultNextNodeId);
    }
    if (node.type === 'end' && node.nextChapterId) queue.push(chaptersById.get(node.nextChapterId).entryNodeId);
  }
  assert.equal(reachable.size, nodes.size, 'unreachable nodes: ' + [...nodes.keys()].filter((id) => !reachable.has(id)).join(', '));
  for (const chapter of story.chapters) assert.ok(reachable.has(chapter.entryNodeId), `${chapter.id} not reachable`);

  // Fixed point: which nodes can reach a valid endingId?
  const canEnd = new Set();
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of nodes.values()) {
      let ok = false;
      if (node.type === 'end') {
        ok = Boolean(node.endingId) || Boolean(node.nextChapterId && canEnd.has(chaptersById.get(node.nextChapterId).entryNodeId));
      }
      if (node.type === 'dialogue') ok = canEnd.has(node.nextNodeId);
      if (node.type === 'choice') ok = node.choices.some((c) => canEnd.has(c.nextNodeId));
      if (node.type === 'branch') {
        ok = canEnd.has(node.defaultNextNodeId) || node.branches.some((b) => canEnd.has(b.nextNodeId));
      }
      if (ok && !canEnd.has(node.id)) { canEnd.add(node.id); changed = true; }
    }
  }
  assert.equal(canEnd.size, nodes.size, 'nodes that cannot reach an ending: ' + [...nodes.keys()].filter((id) => !canEnd.has(id)).join(', '));
  // Every individual choice and branch arm must reach an ending.
  for (const node of nodes.values()) {
    if (node.type === 'choice') for (const choice of node.choices) assert.ok(canEnd.has(choice.nextNodeId), `choice ${choice.id} cannot reach an ending`);
    if (node.type === 'branch') {
      for (const branch of node.branches) assert.ok(canEnd.has(branch.nextNodeId), `branch ${node.id} arm cannot reach an ending`);
      assert.ok(canEnd.has(node.defaultNextNodeId), `branch ${node.id} default cannot reach an ending`);
    }
  }
  const endingsSeen = [...nodes.values()].filter((n) => n.type === 'end' && n.endingId).map((n) => n.endingId).sort();
  assert.deepEqual(endingsSeen, ENDING_IDS);
});

test('typed Love Line choices match baseline effects and neutral/timed rules', () => {
  const baseline = {
    sweet: { romance: 2, trust: 4 },
    bold: { romance: 4, trust: 1 },
    mysterious: { romance: 1, trust: 3 },
  };
  const timedNodes = new Set(Object.keys(timedData.choices));
  let typedCount = 0;
  for (const node of nodes.values()) {
    if (node.type !== 'choice') continue;
    for (const choice of node.choices) {
      if (!choice.lineType) continue;
      typedCount += 1;
      assert.ok(['sweet', 'bold', 'mysterious'].includes(choice.lineType));
      assert.ok(choice.effects && Array.isArray(choice.effects.stats) && choice.effects.stats.length === 1, `${choice.id} needs one stat target`);
      assert.equal(choice.effects.stats[0].romance, baseline[choice.lineType].romance, `${choice.id} romance baseline`);
      assert.equal(choice.effects.stats[0].trust, baseline[choice.lineType].trust, `${choice.id} trust baseline`);
      assert.ok(!choice.effects.addClueIds, `${choice.id} typed choice must not carry clue grants`);
      assert.ok(!timedNodes.has(node.id), `${node.id} timed node must not be a Love Line`);
      assert.ok(choice.effects.setMemoryFlags && choice.effects.setMemoryFlags.length === 1, `${choice.id} should set a memory flag`);
      assert.ok(!choice.conditions, `${choice.id} typed choice should not be hidden by conditions`);
    }
  }
  assert.equal(typedCount, 21, 'expected 7 typed Love Line nodes with 3 options each');
});

test('critical and optional clue grants are consistent and optional clues are non-timed choices', () => {
  const grants = new Map();
  for (const node of nodes.values()) {
    for (const clueId of node.effects?.addClueIds || []) {
      const list = grants.get(clueId) || [];
      list.push({ nodeId: node.id, via: 'node', timed: false, lineType: null });
      grants.set(clueId, list);
    }
    if (node.type === 'choice') {
      for (const choice of node.choices) {
        for (const clueId of choice.effects?.addClueIds || []) {
          const list = grants.get(clueId) || [];
          list.push({ nodeId: node.id, choiceId: choice.id, via: 'choice', timed: Object.prototype.hasOwnProperty.call(timedData.choices, node.id), lineType: choice.lineType || null });
          grants.set(clueId, list);
        }
      }
    }
  }
  for (const clueId of ALL_CLUES) {
    assert.ok(grants.has(clueId), `clue ${clueId} is never granted (orphan)`);
    assert.equal(grants.get(clueId).length, 1, `clue ${clueId} should have exactly one grant`);
  }
  for (const id of CRITICAL_CLUES) {
    const grant = grants.get(id)[0];
    assert.equal(grant.timed, false, `critical clue ${id} behind a timed choice`);
    assert.equal(grant.lineType, null, `critical clue ${id} tied to a Love Line type`);
  }
  for (const id of OPTIONAL_CLUES) {
    const grant = grants.get(id)[0];
    assert.equal(grant.via, 'choice', `optional clue ${id} must be an optional choice`);
    assert.equal(grant.timed, false, `optional clue ${id} must not be timed`);
    assert.equal(grant.lineType, null, `optional clue ${id} must not require a Love Line`);
  }
  // A normal playthrough that skips optional observations owns exactly the critical clues.
  const { state } = runScript({ focus: 'wren', optionalClues: false, accuse: 'milo', heart: 'wren' });
  assert.deepEqual([...state.clues].sort(), [...CRITICAL_CLUES].sort());
});

test('deductions D1-D4 match the matrix and never require optional clues', () => {
  assert.deepEqual(deductionsData.deductions.map((d) => d.id), ['D1', 'D2', 'D3', 'D4']);
  assert.deepEqual(deductionsById.get('D1').pairs, [['C03', 'C06']]);
  assert.deepEqual(deductionsById.get('D2').pairs, [['C09', 'C02']]);
  assert.deepEqual(deductionsById.get('D3').pairs, [['C15', 'C13']]);
  assert.deepEqual(deductionsById.get('D4').pairs, [['C10', 'C07'], ['C01', 'C05'], ['C15', 'C13']]);
  for (const deduction of deductionsData.deductions) {
    assert.equal(deduction.pairs.flat().some((clueId) => OPTIONAL_CLUES.includes(clueId)), false, `${deduction.id} uses optional clue`);
    assert.ok(en.messages[deduction.titleKey] && en.messages[deduction.questionKey] && en.messages[deduction.conclusionKey]);
    assert.match(deduction.flag, /^flag\.[a-z0-9_]+(?:\.[a-z0-9_]+)+$/);
  }
  assert.equal(deductionsById.get('D4').required, true);
  assert.equal(deductionsById.get('D4').flag, 'flag.ch07.d4_solved');
});

test('D4 gate blocks the accusation until the final board is solved', () => {
  // Run without auto-solving deductions until the board reminder.
  let state = startNewGame({ autoSolve: false });
  for (let guard = 0; guard < 5000; guard += 1) {
    const node = nodes.get(state.nodeId);
    if (node.type === 'end') throw new Error('unexpected end before board reminder');
    if (node.type === 'dialogue') {
      if (node.id === 'ch07_board_reminder') break;
      advanceDialogue(state, { autoSolve: false });
      continue;
    }
    const config = {
      focusByChapter: { ch01: 'wren', ch02: 'wren', ch03: 'wren', ch04: 'wren', ch06: 'wren', ch07: 'wren' },
      optionalClues: false, accuse: 'milo', heart: 'wren',
    };
    choose(state, scriptedPick(node, config), { autoSolve: false });
  }
  assert.equal(state.nodeId, 'ch07_board_reminder');
  assert.equal(state.deductions.length, 0);
  assert.equal(Boolean(state.flags['flag.ch07.d4_solved']), false);
  // Clicking Continue without solving loops back to the reminder.
  advanceDialogue(state, { autoSolve: false });
  assert.equal(state.nodeId, 'ch07_board_reminder');
  // Solve the board, then Continue: the gate opens onto the accusation.
  solveDeductions(state);
  assert.deepEqual(state.deductions, ['D1', 'D2', 'D3', 'D4']);
  advanceDialogue(state, { autoSolve: false });
  assert.equal(state.nodeId, 'ch07_accuse');
  assert.ok(availableChoices(state, nodes.get('ch07_accuse')).some((c) => c.id === 'ch07_accuse_milo'));
});

test('all six endings are reachable through explicit scripted clue paths', () => {
  const e6Focus = { ch01: 'wren', ch02: 'theo', ch03: 'dahlia', ch04: 'milo', ch06: 'wren', ch07: 'theo' };

  const e1 = runScript({ focus: 'wren', dance: 'wren', optionalClues: false, accuse: 'milo', heart: 'wren' }).state;
  assert.equal(e1.lastEnding, 'E1');
  assert.deepEqual(e1.clues.filter((c) => CRITICAL_CLUES.includes(c)).sort(), [...CRITICAL_CLUES].sort());

  const e2 = runScript({ focus: 'theo', dance: 'theo', optionalClues: false, accuse: 'milo', heart: 'theo' }).state;
  assert.equal(e2.lastEnding, 'E2');

  const e3 = runScript({ focus: 'dahlia', dance: 'dahlia', optionalClues: false, accuse: 'milo', heart: 'dahlia' }).state;
  assert.equal(e3.lastEnding, 'E3');

  const e4 = runScript({ focusByChapter: e6Focus, dance: 'dahlia', optionalClues: false, accuse: 'milo', heart: 'company' }).state;
  assert.equal(e4.lastEnding, 'E4');

  const e5Theo = runScript({ focus: 'wren', optionalClues: false, accuse: 'theo', heart: 'company' }).state;
  assert.equal(e5Theo.lastEnding, 'E5');
  const e5Dahlia = runScript({ focus: 'theo', optionalClues: true, accuse: 'dahlia', heart: 'company' }).state;
  assert.equal(e5Dahlia.lastEnding, 'E5');

  const e6 = runScript({ focusByChapter: e6Focus, dance: 'dahlia', optionalClues: true, accuse: 'milo', heart: 'final' }).state;
  assert.equal(e6.lastEnding, 'E6');
  assert.deepEqual([...e6.clues].sort(), ALL_CLUES);
  for (const character of ALL_CHARACTERS) assert.ok(e6.meters[character].trust >= 60, `${character} trust ${e6.meters[character].trust}`);
});

test('heart-choice gating enforces clue and meter thresholds at exact boundaries', () => {
  const heartNode = nodes.get('ch08_heart');

  // E6-ready fixture for trust and optional-clue boundaries.
  const e6Base = runScript({ focusByChapter: { ch01: 'wren', ch02: 'theo', ch03: 'dahlia', ch04: 'milo', ch06: 'wren', ch07: 'theo' }, dance: 'dahlia', optionalClues: true, accuse: 'milo', heart: 'final' }, { dryRunAtHeart: true }).state;

  function offersAt(state, choiceId) {
    return availableChoices(state, heartNode).some((c) => c.id === choiceId);
  }

  assert.equal(offersAt(e6Base, 'ch08_choose_final'), true);
  assert.equal(offersAt(e6Base, 'ch08_choose_company'), true);
  for (const clueId of OPTIONAL_CLUES) {
    const without = cloneState(e6Base);
    without.clues = without.clues.filter((id) => id !== clueId);
    assert.equal(offersAt(without, 'ch08_choose_final'), false, `E6 offered without ${clueId}`);
    assert.equal(offersAt(without, 'ch08_choose_company'), true);
  }
  for (const character of ALL_CHARACTERS) {
    const below = cloneState(e6Base);
    below.meters[character].trust = 59;
    assert.equal(offersAt(below, 'ch08_choose_final'), false, `E6 offered with ${character} trust 59`);
    const at = cloneState(e6Base);
    at.meters[character].trust = 60;
    assert.equal(offersAt(at, 'ch08_choose_final'), true, `E6 not offered with ${character} trust 60`);
  }

  // Romance thresholds: R >= 60 and T >= 50 for each love interest.
  const romanceFixture = runScript({ focus: 'wren', dance: 'wren', optionalClues: false, accuse: 'milo', heart: 'wren' }, { dryRunAtHeart: true }).state;
  for (const [character, choiceId] of [['chr_wren', 'ch08_choose_wren'], ['chr_theo', 'ch08_choose_theo'], ['chr_dahlia', 'ch08_choose_dahlia']]) {
    const base = cloneState(romanceFixture);
    base.meters[character].romance = 60; base.meters[character].trust = 50;
    assert.equal(offersAt(base, choiceId), true, `${choiceId} should be offered at 60/50`);
    for (const [r, t] of [[59, 50], [60, 49]]) {
      const low = cloneState(base);
      low.meters[character].romance = r; low.meters[character].trust = t;
      assert.equal(offersAt(low, choiceId), false, `${choiceId} should not be offered at ${r}/${t}`);
      assert.equal(offersAt(low, 'ch08_choose_company'), true, 'company fallback must stay available');
    }
  }
});

test('E5 wrong-lead paths skip the heart choice and never unlock a solved ending', () => {
  for (const accuse of ['theo', 'dahlia']) {
    for (const optionalClues of [false, true]) {
      const { state, trace } = runScript({ focus: 'wren', optionalClues, accuse, heart: 'company' });
      assert.equal(state.lastEnding, 'E5');
      assert.equal(trace.some((t) => t.node === 'ch08_heart'), false, 'heart choice reached in E5');
      assert.equal(trace.filter((t) => t.node === 'ch07_accuse').length, 1);
    }
  }
});

test('memory-flag callbacks and Love Line style counts behave as specified', () => {
  // Sweet at ch01_line routes to the sweet callback at ch02_callback; Bold routes to default.
  for (const [line, expectedCallback, expectedStyle] of [['sweet', 'ch02_cb_sweet', 'sweet'], ['bold', 'ch02_cb_default', 'bold'], ['mysterious', 'ch02_cb_mysterious', 'mysterious']]) {
    const config = { focus: 'wren', line, optionalClues: false, accuse: 'milo', heart: 'wren' };
    let state = startNewGame();
    let sawCallback = null;
    const originalChoose = choose;
    for (let guard = 0; guard < 500; guard += 1) {
      const node = nodes.get(state.nodeId);
      if (node.id === expectedCallback) sawCallback = node.id;
      if (node.type === 'end') break;
      if (node.type === 'dialogue') { advanceDialogue(state); continue; }
      if (node.id === 'ch08_heart') break;
      choose(state, scriptedPick(node, config));
    }
    assert.equal(sawCallback, expectedCallback, `line ${line} callback`);
    assert.ok(state.style[expectedStyle] >= 1, `style count ${expectedStyle}`);
    assert.ok(state.loveLines.length >= 1, 'no Love Lines recorded');
    assert.ok(state.loveLines.every((l) => l.lineType && l.textKey && l.choiceId));
  }

  // Full E6 run: all 7 typed choices selected, style counts sum to 7.
  const { state: e6 } = runScript({ focusByChapter: { ch01: 'wren', ch02: 'theo', ch03: 'dahlia', ch04: 'milo', ch06: 'wren', ch07: 'theo' }, dance: 'dahlia', optionalClues: true, accuse: 'milo', heart: 'final' });
  assert.equal(e6.style.sweet + e6.style.bold + e6.style.mysterious, 7);
  assert.equal(e6.loveLines.length, 7);
});

test('timed choices are optional, non-Love-Line, and gate no clue, flag, or ending', () => {
  assert.ok(timedData.choices.ch03_timed, 'ch03_timed missing from timed.json');
  const node = nodes.get('ch03_timed');
  assert.equal(node.type, 'choice');
  assert.equal(timedData.choices.ch03_timed.seconds > 0, true);
  assert.ok(node.choices.some((c) => c.id === timedData.choices.ch03_timed.defaultChoiceId));
  for (const choice of node.choices) {
    assert.equal(choice.lineType, undefined);
    assert.ok(!choice.effects?.addClueIds, 'timed choice grants a clue');
    assert.ok(!choice.effects?.setMemoryFlags, 'timed choice sets a memory flag');
  }
  for (const timedChoice of ['ch03_timed_wait', 'ch03_timed_press']) {
    // Both the safe default and the other choice lead to the same next node and all endings remain reachable.
    assert.ok(node.choices.every((c) => c.nextNodeId === node.choices[0].nextNodeId));
    const { state } = runScript({ focus: 'wren', optionalClues: false, accuse: 'milo', heart: 'wren', timedChoice });
    assert.equal(state.lastEnding, 'E1');
  }
});

test('randomized playthroughs always end in one of E1-E6 with consistent clues', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 300; seed += 1) {
    const state = runRandom(seed);
    assert.ok(ENDING_IDS.includes(state.lastEnding), `seed ${seed} ended in ${state.lastEnding}`);
    seen.add(state.lastEnding);
    for (const clueId of CRITICAL_CLUES) assert.ok(state.clues.includes(clueId), `seed ${seed} (${state.lastEnding}) missing ${clueId}`);
    if (state.lastEnding === 'E6') {
      for (const clueId of OPTIONAL_CLUES) assert.ok(state.clues.includes(clueId), `E6 missing optional ${clueId}`);
      for (const character of ALL_CHARACTERS) assert.ok(state.meters[character].trust >= 60);
    }
    if (state.lastEnding === 'E5') {
      assert.ok(Boolean(state.flags['flag.ch07_accused_theo']) || Boolean(state.flags['flag.ch07_accused_dahlia']));
      assert.equal(Boolean(state.flags['flag.ch07_accused_milo']), false);
    } else {
      assert.equal(Boolean(state.flags['flag.ch07_accused_milo']), true, `${state.lastEnding} without Milo accusation`);
      assert.ok(state.deductions.includes('D4'), `${state.lastEnding} without D4`);
    }
    if (['E1', 'E2', 'E3'].includes(state.lastEnding)) {
      const character = { E1: 'chr_wren', E2: 'chr_theo', E3: 'chr_dahlia' }[state.lastEnding];
      assert.ok(state.meters[character].romance >= 60 && state.meters[character].trust >= 50);
    }
    // State is JSON round-trippable (actual save/load round trip is covered by tests/run_tests.gd).
    assert.deepEqual(JSON.parse(JSON.stringify(state)), state);
  }
  assert.ok(seen.size >= 4, 'random runs should sample multiple endings, saw: ' + [...seen].sort().join(', '));
});

test('outfits, bonus items, and endings auxiliary data are internally consistent', () => {
  assert.deepEqual(outfitsData.outfits.map((o) => o.id), ['outfit_debut', 'outfit_celestes_coat', 'outfit_gilded_masque', 'outfit_bonus_starlight', 'outfit_bonus_velvet_rose']);
  for (const outfit of outfitsData.outfits) {
    assert.ok(en.messages[outfit.nameKey] && en.messages[outfit.descriptionKey]);
    if (outfit.triggerNodeId) assert.ok(nodes.has(outfit.triggerNodeId), `outfit trigger ${outfit.triggerNodeId}`);
    if (outfit.source === 'rewarded_ad') assert.ok(outfit.bonusId, 'bonus outfit needs bonusId');
  }
  assert.deepEqual(bonusData.rewards.map((r) => r.id).sort(), ['bonus_scene_after_hours', 'outfit_bonus_starlight', 'outfit_bonus_velvet_rose']);
  for (const reward of bonusData.rewards) assert.ok(en.messages[reward.nameKey] && en.messages[reward.descriptionKey]);
  for (const key of bonusData.scene.bodyKeys) assert.ok(en.messages[key]);
  assert.deepEqual(endingsData.endings.map((e) => e.id), ENDING_IDS);
  for (const ending of endingsData.endings) assert.ok(en.messages[ending.nameKey] && en.messages[ending.summaryKey]);
  // No ad-related data in the story document itself.
  const rawStory = JSON.stringify(story).toLowerCase();
  assert.ok(!rawStory.includes('admob') && !rawStory.includes('rewarded_ad') && !rawStory.includes('ca-app-pub'));
});
