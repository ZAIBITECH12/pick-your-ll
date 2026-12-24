import fs from 'node:fs';

const messages = {};
function addMsg(key, text) {
  if (!/^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)+$/.test(key)) throw new Error('bad key ' + key);
  if (Object.prototype.hasOwnProperty.call(messages, key)) throw new Error('duplicate key ' + key);
  messages[key] = text;
}
function stats(spec) {
  const out = [];
  for (const [characterId, deltas] of Object.entries(spec)) {
    const row = { characterId };
    if (deltas.romance !== undefined) row.romance = deltas.romance;
    if (deltas.trust !== undefined) row.trust = deltas.trust;
    out.push(row);
  }
  return out;
}
function effects({ statSpec, clues, flags } = {}) {
  const e = {};
  if (statSpec) e.stats = stats(statSpec);
  if (clues) e.addClueIds = clues;
  if (flags) e.setMemoryFlags = flags;
  if (Object.keys(e).length === 0) throw new Error('empty effects');
  return e;
}
function mkChoice(id, text, nextNodeId, opts = {}) {
  addMsg('choice.' + id, text);
  const c = { id, textKey: 'choice.' + id, nextNodeId };
  if (opts.lineType) c.lineType = opts.lineType;
  if (opts.effects) c.effects = opts.effects;
  if (opts.conditions) c.conditions = opts.conditions;
  return c;
}
function dialogue(id, speakerId, expressionId, text, nextNodeId, opts = {}) {
  addMsg('node.' + id + '.text', text);
  const n = { id, type: 'dialogue', textKey: 'node.' + id + '.text', nextNodeId };
  if (speakerId) n.speakerId = speakerId;
  if (expressionId) n.expressionId = expressionId;
  if (opts.bg) n.backgroundId = opts.bg;
  if (opts.music) n.musicId = opts.music;
  if (opts.effects) n.effects = opts.effects;
  return n;
}
function choiceNode(id, prompt, choices, opts = {}) {
  addMsg('node.' + id + '.prompt', prompt);
  const n = { id, type: 'choice', promptKey: 'node.' + id + '.prompt', choices };
  if (opts.bg) n.backgroundId = opts.bg;
  if (opts.music) n.musicId = opts.music;
  return n;
}
function branch(id, branches, defaultNextNodeId) {
  return { id, type: 'branch', branches, defaultNextNodeId };
}
function end(id, target) {
  const n = { id, type: 'end' };
  if (target.endingId) n.endingId = target.endingId;
  if (target.nextChapterId) n.nextChapterId = target.nextChapterId;
  return n;
}
function condFlag(flag) { return [{ type: 'memoryFlag', flag, equals: true }]; }
function condClue(clueId) { return { type: 'hasClue', clueId }; }
function condStat(characterId, stat, op, value) { return { type: 'stat', characterId, stat, op, value }; }
const ALL = ['chr_wren', 'chr_theo', 'chr_dahlia', 'chr_milo'];
function trustAll(n) { const s = {}; for (const c of ALL) s[c] = { trust: n }; return s; }
function statMap(...parts) {
  const out = {};
  for (const p of parts) {
    for (const [k, v] of Object.entries(p)) out[k] = Object.assign({}, out[k] || {}, v);
  }
  return out;
}

// ---------- Characters & clues ----------
const characters = [
  { id: 'chr_wren', nameKey: 'character.wren.name', roleKey: 'character.wren.role', routeType: 'romance', startingMeters: { romance: 20, trust: 30 } },
  { id: 'chr_theo', nameKey: 'character.theo.name', roleKey: 'character.theo.role', routeType: 'romance', startingMeters: { romance: 20, trust: 30 } },
  { id: 'chr_dahlia', nameKey: 'character.dahlia.name', roleKey: 'character.dahlia.role', routeType: 'romance', startingMeters: { romance: 20, trust: 30 } },
  { id: 'chr_milo', nameKey: 'character.milo.name', roleKey: 'character.milo.role', routeType: 'platonic', startingMeters: { trust: 30 } },
];
const charMeta = {
  wren: ['Wren Okafor', 'Private art-crimes detective'],
  theo: ['Theo Calloway', 'Foundation heir and gala sponsor'],
  dahlia: ['Dahlia Reyes', 'Investigative journalist'],
  milo: ['Milo Quintero', 'Stage manager and best friend'],
};
for (const [k, [name, role]] of Object.entries(charMeta)) {
  addMsg(`character.${k}.name`, name);
  addMsg(`character.${k}.role`, role);
}

const clueRows = [
  ['C01', 'Empty Display Case', 'ch01', 'critical', 'No forced entry, the glass is intact, and a smear of pale stage chalk sits on the latch plate.', 'Rotunda, after the lights return'],
  ['C02', 'Gala Programme', 'ch01', 'critical', 'The gala is billed as saving the Arden, and the 11:50 PM Blackout Waltz lasts exactly 90 seconds.', 'Arrival check-in'],
  ['C03', 'Calloway Cufflink', 'ch02', 'critical', 'Theo Calloway was at the case earlier; his crest cufflink was found under the plinth.', 'Beneath the display plinth'],
  ['C04', 'Press Pass Scan', 'ch02', 'critical', 'Dahlia Reyes entered the Rotunda service door at 11:48:30 PM, ninety seconds before the blackout.', 'Security tablet log'],
  ['C05', 'Missing Brass Key', 'ch02', 'critical', 'The stage manager\'s brass override key opens the case without an alarm, and it is missing from its hook.', 'Booth key hook'],
  ['C06', 'Bar Tab Timestamp', 'ch03', 'critical', 'Theo\'s bar tab closed at 11:47 PM; he was not at the bar during the blackout.', 'Bar register'],
  ['C07', 'Lighting Cue Log', 'ch03', 'critical', 'The blackout ran automatically from 11:50:00 to 11:51:30, triggered from the stage manager\'s tablet.', 'Lighting console'],
  ['C08', 'Draft Headline', 'ch03', 'optional', 'Dahlia already had an expose ready before news of the theft broke.', 'Dahlia\'s portfolio'],
  ['C09', 'Foundation Side Letter', 'ch04', 'critical', 'The Marlow sale requires the Arden to close and the play never to be performed or published.', 'Dahlia\'s copy from her source'],
  ['C10', 'Time-Stamped Manuscript Photo', 'ch04', 'critical', 'At 11:49:10 PM the manuscript was still inside the closed case, before the blackout began.', 'Dahlia\'s phone photo'],
  ['C11', 'Theo\'s Promise Letter', 'ch04', 'optional', 'An unsent letter pledges Theo\'s personal trust to keep the Arden open and block the sale.', 'Fallen page from Theo\'s folio'],
  ['C12', 'Celeste\'s Reading Clause', 'ch05', 'critical', 'The sale is void if the Arden closes or the play is denied a public reading.', 'Wren\'s estate file'],
  ['C13', 'Backstage Passage', 'ch05', 'critical', 'A hidden route links the Rotunda, the lighting booth, and the prompt desk in about fifteen seconds each way.', 'Observed during the Masquerade Waltz'],
  ['C14', 'Masquerade Portrait Proof', 'ch05', 'optional', 'A 10:12 PM portrait proof shows Theo\'s cuff already missing its cufflink before the blackout.', 'Gala portrait display'],
  ['C15', 'Crew Sign-Out Sheet', 'ch06', 'critical', 'Milo signed out for a breaker check at 11:50:02 PM and returned at 11:51:25 PM, inside the blackout.', 'Booth clipboard'],
  ['C16', 'Celeste\'s Dedication Letter', 'ch06', 'critical', 'Celeste acknowledges Lucia Reyes as co-author of The Velvet Alibi and promises full credit.', 'Dahlia\'s portfolio'],
  ['C17', 'Source\'s Envelope', 'ch06', 'optional', 'A foundation interoffice envelope carries a note that the signing moved to the closing toast.', 'Dahlia\'s portfolio'],
  ['C18', 'Milo\'s Cue Note', 'ch07', 'optional', 'A folded note under the brass key reads: For the Arden -- keep the lights on.', 'Prompt desk'],
];
const clues = clueRows.map(([id, title, chapterId, kind, summary, source]) => {
  const slug = id.toLowerCase();
  addMsg(`clue.${slug}.title`, title);
  addMsg(`clue.${slug}.summary`, summary);
  addMsg(`clue.${slug}.source`, source);
  return { id, chapterId, kind, titleKey: `clue.${slug}.title`, summaryKey: `clue.${slug}.summary`, sourceKey: `clue.${slug}.source` };
});

// ---------- Chapters ----------
const chapters = [];
function addChapter(id, order, title, summary, nodes) {
  addMsg(`chapter.${id}.title`, title);
  addMsg(`chapter.${id}.summary`, summary);
  chapters.push({ id, order, titleKey: `chapter.${id}.title`, summaryKey: `chapter.${id}.summary`, entryNodeId: nodes[0].id, nodes });
}

const FOCUS_LINES = {
  ch01: {
    wren: 'Stay close to the case, {name}. I want your eyes on it when the lights come back.',
    theo: 'A room this nervous needs a steady host. Walk with me and let them see we are not afraid.',
    dahlia: 'You know this theatre better than anyone. Tell me what the gala is not saying.',
    milo: 'Before the masks go up, tell me the truth: are you okay?',
  },
  ch02: {
    wren: 'One missing key, three nervous stories. Keep them talking while I watch their hands.',
    theo: 'I know how this looks. Give me a moment, and I will give you the truth.',
    dahlia: 'You noticed the press pass log. Good. What else are you not saying?',
    milo: 'I should have checked that hook myself. I am sorry, {name}.',
  },
  ch03: {
    wren: 'The register is cold proof. Let him explain the warm smile.',
    theo: 'You are enjoying this a little, are you not? I would too, in your shoes.',
    dahlia: 'You listen like someone who knows a headline can be a weapon.',
    milo: 'I ran that cue exactly as written. I wish I had run it twice.',
  },
  ch04: {
    wren: 'The side letter changes the shape of everything. Watch who reaches for the door.',
    theo: 'My family built this theatre\'s name. I will not let it become the thing that kills it.',
    dahlia: 'You asked who wrote the play. Now you know why I cannot let it disappear.',
    milo: 'Every paper in this room has a price tonight. I hate that.',
  },
  ch06: {
    wren: 'If you stand with him, stand all the way. Half a defense is worse than none.',
    theo: 'I have spent my whole life being liked. I would rather be believed.',
    dahlia: 'You want to protect my source. Say it like you mean it, and I will remember.',
    milo: 'I am still here, {name}. Whatever happens, I am still here.',
  },
  ch07: {
    wren: 'Whatever you say on that stage, say it because you know it, not because you want it to be true.',
    theo: 'If my name is the one you speak, I will answer for myself. That is all I can promise.',
    dahlia: 'Name the truth carefully. Words like these get remembered.',
    milo: 'You have one act left, {name}. I will be standing right here.',
  },
};
const FOCUS_PROMPTS = {
  ch01: 'The gala swirls around you. Before the night turns, who do you take a quiet moment with?',
  ch02: 'The Rotunda hums with suspicion. Who do you lean on before the next question?',
  ch03: 'The green room has become a war room. Who do you take aside for a steady word?',
  ch04: 'The side letter has changed everything. Who do you turn to first?',
  ch06: 'The room is splitting in two. Who do you steady yourself with?',
  ch07: 'The final bell is close. Before the board, who do you share one quiet moment with?',
};
const FOCUS_OPTS = [
  { key: 'wren', speaker: 'chr_wren', expr: 'warm', stat: { chr_wren: { romance: 6, trust: 4 } } },
  { key: 'theo', speaker: 'chr_theo', expr: 'warm', stat: { chr_theo: { romance: 6, trust: 4 } } },
  { key: 'dahlia', speaker: 'chr_dahlia', expr: 'warm', stat: { chr_dahlia: { romance: 6, trust: 4 } } },
  { key: 'milo', speaker: 'chr_milo', expr: 'warm', stat: { chr_milo: { trust: 6 } } },
];
const FOCUS_CHOICE_TEXT = {
  wren: 'Take a quiet moment with Wren.',
  theo: 'Take a quiet moment with Theo.',
  dahlia: 'Take a quiet moment with Dahlia.',
  milo: 'Take a quiet moment with Milo.',
};
function addFocus(ch, afterNodeId) {
  const prompt = FOCUS_PROMPTS[ch];
  const choices = [];
  const focusNodes = [];
  const lines = FOCUS_LINES[ch];
  for (const o of FOCUS_OPTS) {
    const nodeId = `${ch}_focus_${o.key}_node`;
    focusNodes.push(dialogue(nodeId, o.speaker, o.expr, lines[o.key], afterNodeId));
    choices.push(mkChoice(`${ch}_focus_${o.key}`, FOCUS_CHOICE_TEXT[o.key], nodeId, {
      effects: effects({ statSpec: o.stat, flags: [`flag.${ch}_focus_${o.key}`] }),
    }));
  }
  return [choiceNode(`${ch}_focus`, prompt, choices), ...focusNodes];
}

// ----- Chapter 1 -----
{
  const n = [];
  n.push(dialogue('ch01_n01', null, null, 'The Arden Theatre glows like a promise kept. Gold light spills across the wet pavement, and the marquee bears no title tonight -- only a single burgundy mask. Inside, the Gold Mask Gala is about to begin, and everyone who matters in the city has come to see what you have done. You are {name}, the Arden\'s playwright-in-residence and guest curator, and tonight the world finally gets to meet Celeste Arden\'s last play.', 'ch01_n02', { bg: 'bg_theatre_exterior', music: 'mus_gala' }));
  n.push(dialogue('ch01_n02', null, null, 'At the check-in desk, a volunteer pins a gold mask to your lapel and hands you the evening\'s programme. The gala is billed as "A Gala to Save the Arden." At 11:50 PM, the programme promises a "Blackout Waltz" -- ninety seconds of darkness for one perfect masquerade moment. You tuck the programme into your pocket.', 'ch01_n03', { bg: 'bg_grand_lobby', music: 'mus_gala', effects: effects({ clues: ['C02'] }) }));
  n.push(dialogue('ch01_n03', 'chr_milo', 'warm', 'There you are! Look at you, running the whole gala like you were born in a tuxedo. I have checked the lights, the orchestra, and the wardrobe. I have been holding this place together with tape and good intentions lately, but tonight it almost looks like it loves us back.', 'ch01_n04'));
  n.push(dialogue('ch01_n04', null, null, 'The Rotunda has been transformed into a velvet shrine. At its center, under glass, lies the only complete manuscript of The Velvet Alibi -- Celeste\'s final play, bound in burgundy leather and tied with a narrow gold ribbon. For a moment, the theatre is exactly what Celeste believed it could be.', 'ch01_n05', { bg: 'bg_rotunda_display', music: 'mus_suspense' }));
  n.push(dialogue('ch01_n05', 'chr_wren', 'neutral', 'Keep your hands clear of the glass, please. I am Wren Okafor, the gala\'s security consultant. I have been watching that case all evening, and I would like to keep it that way.', 'ch01_n06'));
  n.push(dialogue('ch01_n06', 'chr_theo', 'warm', 'Theo Calloway. My family\'s foundation is sponsoring this little miracle, though tonight I am only a guest with a good tailor. You must be the curator everyone is whispering about. The play looks beautiful under the lights -- almost alive.', 'ch01_n07'));
  n.push(dialogue('ch01_n07', 'chr_dahlia', 'amused', 'Dahlia Reyes, Evening Ledger. I cover the arts, which means I cover the money pretending to be the arts. You curated this display? Then you are exactly the person I want to talk to after the lights come back up.', 'ch01_focus'));
  n.push(...addFocus('ch01', 'ch01_n08'));
  n.push(dialogue('ch01_n08', null, null, 'At 11:50, the orchestra falls silent. The Blackout Waltz begins. Darkness drops over the Rotunda like a curtain. In the hush, you hear the display latch click, then a soft footstep that does not belong. You reach toward the case --', 'ch01_n09', { music: 'mus_suspense' }));
  n.push(dialogue('ch01_n09', null, null, 'The lights return at 11:51:30. The glass case stands open. The manuscript is gone. Your hand is resting on the latch, and the faint pale smear of stage chalk on the metal is the only thing besides you that does not belong in this perfect room.', 'ch01_line', { effects: effects({ clues: ['C01'] }) }));
  n.push(choiceNode('ch01_line', 'Wren is watching you across the open case. What do you say?', [
    mkChoice('ch01_line_sweet', 'Breathe, Wren. I am right here, and I am not going anywhere.', 'ch01_team', { lineType: 'sweet', effects: effects({ statSpec: { chr_wren: { romance: 2, trust: 4 } }, flags: ['flag.ch01_reassured_wren'] }) }),
    mkChoice('ch01_line_bold', 'You want the truth? I will say it first: I did not take it, and I intend to prove it.', 'ch01_team', { lineType: 'bold', effects: effects({ statSpec: { chr_wren: { romance: 4, trust: 1 } }, flags: ['flag.ch01_challenged_wren'] }) }),
    mkChoice('ch01_line_mysterious', 'Whoever opened this case left chalk on the latch. Look closer before you look at me.', 'ch01_team', { lineType: 'mysterious', effects: effects({ statSpec: { chr_wren: { romance: 1, trust: 3 } }, flags: ['flag.ch01_noticed_latch'] }) }),
  ]));
  n.push(choiceNode('ch01_team', 'The Rotunda is seconds from panic. What do you do?', [
    mkChoice('ch01_team_shared', 'Back Wren\'s lockdown and share what you noticed with the whole group.', 'ch01_cliff', { effects: effects({ statSpec: trustAll(4), flags: ['flag.ch01_shared'] }) }),
    mkChoice('ch01_team_wren', 'Ask Wren to keep the room calm while you check the case.', 'ch01_cliff', { effects: effects({ statSpec: statMap({ chr_wren: { romance: 3, trust: 3 } }, { chr_theo: { trust: 2 }, chr_dahlia: { trust: 2 }, chr_milo: { trust: 2 } }), flags: ['flag.ch01_wren_lead'] }) }),
    mkChoice('ch01_team_theo', 'Let Theo charm the guests away from the Rotunda.', 'ch01_cliff', { effects: effects({ statSpec: statMap({ chr_theo: { romance: 3, trust: 3 } }, { chr_wren: { trust: 2 }, chr_dahlia: { trust: 2 }, chr_milo: { trust: 2 } }), flags: ['flag.ch01_theo_lead'] }) }),
  ]));
  n.push(dialogue('ch01_cliff', 'chr_wren', 'guarded', 'Nobody move. Nobody touch anything. Especially you, {name}. Do not move.', 'ch01_end'));
  n.push(end('ch01_end', { nextChapterId: 'ch02' }));
  addChapter('ch01', 1, 'The Invitation', 'Arrival at the Arden, a stolen manuscript, and three people with something to hide.', n);
}

// ----- Chapter 2 -----
{
  const n = [];
  n.push(dialogue('ch02_n01', null, null, 'The gala crowd presses against the Rotunda doors while Wren works the scene with calm, methodical hands. She takes your statement twice, compares it against the programme, and studies the empty case without blinking. When she finally speaks, her voice is almost gentle.', 'ch02_n02', { bg: 'bg_rotunda_display', music: 'mus_investigation' }));
  n.push(dialogue('ch02_n02', 'chr_wren', 'neutral', 'You are a suspect until I can prove otherwise. I do not say that to be cruel. I say it because someone in this building planned that blackout, and I need to know whether it was you.', 'ch02_callback'));
  n.push(branch('ch02_callback', [
    { when: condFlag('flag.ch01_reassured_wren'), nextNodeId: 'ch02_cb_sweet' },
    { when: condFlag('flag.ch01_noticed_latch'), nextNodeId: 'ch02_cb_mysterious' },
  ], 'ch02_cb_default'));
  n.push(dialogue('ch02_cb_sweet', 'chr_wren', 'warm', 'You told me to breathe when the whole room stopped. It was good advice. Let us see if you can follow it while I ask my questions.', 'ch02_n03'));
  n.push(dialogue('ch02_cb_mysterious', 'chr_wren', 'amused', 'You were the only one looking at the latch instead of the empty velvet. I noticed. Keep noticing.', 'ch02_n03'));
  n.push(dialogue('ch02_cb_default', 'chr_wren', 'amused', 'You said you would say it first. So say something useful.', 'ch02_n03'));
  n.push(dialogue('ch02_n03', null, null, 'Wren sweeps her torch under the display plinth. Something small and gold catches the light: a cufflink stamped with the Calloway crest. Across the room, Theo Calloway\'s smile freezes, and his left cuff hangs unfastened.', 'ch02_n04', { effects: effects({ clues: ['C03'] }) }));
  n.push(dialogue('ch02_n04', 'chr_wren', 'guarded', 'Dahlia Reyes\'s press pass scanned at the Rotunda service door at 11:48:30. Ninety seconds before the blackout. She told me she spent the whole evening in the lobby. I think she was being creative.', 'ch02_n05', { effects: effects({ clues: ['C04'] }) }));
  n.push(dialogue('ch02_n05', 'chr_wren', 'concerned', 'This is the stage manager\'s booth. One brass override key hangs on this hook -- the only key that opens the display case without tripping the alarm. And it is not here. Milo says he never left the booth during the blackout, but without that key, I have a problem.', 'ch02_focus', { bg: 'bg_lighting_booth', music: 'mus_suspense', effects: effects({ clues: ['C05'] }) }));
  n.push(...addFocus('ch02', 'ch02_n06'));
  n.push(dialogue('ch02_n06', 'chr_milo', 'warm', 'Here. Celeste kept this in wardrobe for you. She said a curator should look like they own the room, even when the room is on fire. Put it on, {name}. You are going to need armor tonight.', 'ch02_line', { bg: 'bg_grand_lobby', music: 'mus_suspense' }));
  n.push(choiceNode('ch02_line', 'Theo\'s smile is fraying at the edges. What do you say?', [
    mkChoice('ch02_line_sweet', 'I know what it costs to be the charming one. You do not have to perform for me.', 'ch02_team', { lineType: 'sweet', effects: effects({ statSpec: { chr_theo: { romance: 2, trust: 4 } }, flags: ['flag.ch02_reassured_theo'] }) }),
    mkChoice('ch02_line_bold', 'Drop the smile and tell me where you were when the lights went out.', 'ch02_team', { lineType: 'bold', effects: effects({ statSpec: { chr_theo: { romance: 4, trust: 1 } }, flags: ['flag.ch02_challenged_theo'] }) }),
    mkChoice('ch02_line_mysterious', 'You keep touching your empty cuff. What did you lose there before the blackout?', 'ch02_team', { lineType: 'mysterious', effects: effects({ statSpec: { chr_theo: { romance: 1, trust: 3 } }, flags: ['flag.ch02_noticed_theo'] }) }),
  ]));
  n.push(choiceNode('ch02_team', 'Milo waits by the wardrobe door. How do you answer?', [
    mkChoice('ch02_team_shared', 'Thank Milo for the coat, then steady the whole room.', 'ch02_cliff', { effects: effects({ statSpec: trustAll(4), flags: ['flag.ch02_shared'] }) }),
    mkChoice('ch02_team_milo', 'Keep Milo close and let him know you trust him.', 'ch02_cliff', { effects: effects({ statSpec: statMap({ chr_milo: { trust: 7 } }, { chr_wren: { trust: 1 }, chr_theo: { trust: 1 }, chr_dahlia: { trust: 1 } }), flags: ['flag.ch02_milo_private'] }) }),
  ]));
  n.push(dialogue('ch02_cliff', 'chr_wren', 'guarded', 'Only one key opens that case without an alarm. And it belongs to you, Milo.', 'ch02_end'));
  n.push(end('ch02_end', { nextChapterId: 'ch03' }));
  addChapter('ch02', 2, 'First Impressions', 'A cufflink, a press pass, and a missing brass key point in three directions.', n);
}

// ----- Chapter 3 -----
{
  const n = [];
  n.push(dialogue('ch03_n01', null, null, 'The green room has become a war room. Wren clears a wall, pins up the gala programme, and sets a small stack of clue cards on the table. On her tablet are two new pieces of evidence: the bar register shows Theo Calloway\'s tab closed at 11:47 PM, and the lighting cue log shows the Blackout Waltz ran automatically from 11:50:00 to 11:51:30, triggered from the stage manager\'s tablet. "Now we lay it out properly," she says.', 'ch03_n02', { bg: 'bg_green_room', music: 'mus_investigation', effects: effects({ clues: ['C06', 'C07'] }) }));
  n.push(dialogue('ch03_n02', 'chr_wren', 'neutral', 'Three stories, one blackout, and a bar tab that does not match the charming heir\'s smile. I want to see what holds together.', 'ch03_focus'));
  n.push(...addFocus('ch03', 'ch03_timed'));
  n.push(choiceNode('ch03_timed', 'Theo reaches for his phone, talking fast about a donor he needs to call. Wren raises one eyebrow at you.', [
    mkChoice('ch03_timed_press', 'Press Theo: "Where were you when the lights went out?"', 'ch03_n03', { effects: effects({ statSpec: { chr_theo: { trust: -1 }, chr_wren: { trust: 1 } } }) }),
    mkChoice('ch03_timed_wait', 'Let Wren finish her question.', 'ch03_n03', { effects: effects({ statSpec: { chr_wren: { trust: 2 } } }) }),
  ]));
  n.push(dialogue('ch03_n03', 'chr_dahlia', 'neutral', 'You want to know why I was at the Rotunda before the blackout? Because I have been working on a story about this gala for weeks. The foundation is not saving the Arden. They are selling it by the pound, and I intend to print the receipt.', 'ch03_line'));
  n.push(choiceNode('ch03_line', 'Dahlia\'s phone is still in her hand. What do you say?', [
    mkChoice('ch03_line_sweet', 'Whatever you are carrying, you do not have to carry it alone. I am listening.', 'ch03_observe', { lineType: 'sweet', effects: effects({ statSpec: { chr_dahlia: { romance: 2, trust: 4 } }, flags: ['flag.ch03_heard_dahlia'] }) }),
    mkChoice('ch03_line_bold', 'You had a headline ready before the theft. Tell me what you knew and when.', 'ch03_observe', { lineType: 'bold', effects: effects({ statSpec: { chr_dahlia: { romance: 4, trust: 1 } }, flags: ['flag.ch03_challenged_dahlia'] }) }),
    mkChoice('ch03_line_mysterious', 'You kept one page back, did you not? Not for the scoop; for proof.', 'ch03_observe', { lineType: 'mysterious', effects: effects({ statSpec: { chr_dahlia: { romance: 1, trust: 3 } }, flags: ['flag.ch03_noticed_dahlia'] }) }),
  ]));
  n.push(choiceNode('ch03_observe', 'Dahlia takes a call and her portfolio slips open. What do you do?', [
    mkChoice('ch03_observe_look', 'Glance at the printed proof in her portfolio.', 'ch03_team', { effects: effects({ clues: ['C08'], flags: ['flag.ch03_saw_headline'] }) }),
    mkChoice('ch03_observe_privacy', 'Give her privacy and wait.', 'ch03_team', { effects: effects({ statSpec: { chr_dahlia: { trust: 2 } } }) }),
  ]));
  n.push(choiceNode('ch03_team', 'The bar tab and the cue log sit on the table between you. What do you do?', [
    mkChoice('ch03_team_shared', 'Put the bar tab and cue log on the table for everyone.', 'ch03_cliff', { effects: effects({ statSpec: trustAll(4), flags: ['flag.ch03_shared'] }) }),
    mkChoice('ch03_team_wren', 'Let Wren keep the timeline while you watch the room.', 'ch03_cliff', { effects: effects({ statSpec: statMap({ chr_wren: { romance: 2, trust: 6 } }, { chr_theo: { trust: 1 }, chr_dahlia: { trust: 1 }, chr_milo: { trust: 1 } }), flags: ['flag.ch03_wren_private'] }) }),
  ]));
  n.push(dialogue('ch03_cliff', null, null, 'Before anyone can answer, every phone in the green room buzzes at once. A page of the missing manuscript has just appeared online -- under Dahlia Reyes\'s byline.', 'ch03_end', { music: 'mus_suspense' }));
  n.push(end('ch03_end', { nextChapterId: 'ch04' }));
  addChapter('ch03', 3, 'Between the Lines', 'The Evidence Board comes alive, timelines collide, and Dahlia\'s byline lands on a stolen page.', n);
}

// ----- Chapter 4 -----
{
  const n = [];
  n.push(dialogue('ch04_n01', null, null, 'Dahlia sets her phone on the table before anyone can accuse her. "I sent my editor page one as proof that I had the story. When the theft broke, he pushed it live. I did not take the manuscript." She opens her photo roll: at 11:49:10 PM, The Velvet Alibi was still inside the closed case. Then she lays a folded letter beside it -- a side letter from the Calloway Foundation to the collector V. S. Marlow. The sale requires the Arden to close and Celeste\'s play never to be performed or published.', 'ch04_callback', { bg: 'bg_green_room', music: 'mus_suspense', effects: effects({ clues: ['C09', 'C10'] }) }));
  n.push(branch('ch04_callback', [
    { when: condFlag('flag.ch03_heard_dahlia'), nextNodeId: 'ch04_cb_heard' },
    { when: condFlag('flag.ch03_noticed_dahlia'), nextNodeId: 'ch04_cb_noticed' },
  ], 'ch04_cb_default'));
  n.push(dialogue('ch04_cb_heard', 'chr_dahlia', 'warm', 'You listened to me when everyone else was looking for a culprit. I have not forgotten that. Read the side letter, {name}; then decide who the villain is.', 'ch04_focus'));
  n.push(dialogue('ch04_cb_noticed', 'chr_dahlia', 'vulnerable', 'You saw that I kept a page back. You were right. I was not saving a scoop; I was saving proof. Now read what the foundation was trying to bury.', 'ch04_focus'));
  n.push(dialogue('ch04_cb_default', 'chr_dahlia', 'guarded', 'You called me out in front of the room. Fine. Here is the evidence; decide for yourself whether I am the one you should be watching.', 'ch04_focus'));
  n.push(...addFocus('ch04', 'ch04_n02'));
  n.push(dialogue('ch04_n02', 'chr_theo', 'vulnerable', 'It is real. My grandmother negotiated every word of it. I found out days ago, and I have been paying the Arden\'s overdue bills from my own trust ever since. I lied about the bar because I was in the east corridor with the foundation\'s lawyer, trying to stop the signing. My cufflink fell earlier, when I leaned over the plinth. I am not proud of the lie, but I am not the thief.', 'ch04_observe'));
  n.push(choiceNode('ch04_observe', 'A folded page slips from Theo\'s folio and lands at your feet. What do you do?', [
    mkChoice('ch04_observe_take', 'Pick up the page and read it.', 'ch04_line', { effects: effects({ clues: ['C11'], flags: ['flag.ch04_read_letter'] }) }),
    mkChoice('ch04_observe_return', 'Hand it back unread.', 'ch04_line', { effects: effects({ statSpec: { chr_theo: { trust: 2 } } }) }),
  ]));
  n.push(choiceNode('ch04_line', 'Theo has just admitted the lie. What do you say?', [
    mkChoice('ch04_line_sweet', 'Thank you for telling me. It does not fix everything, but it is a start.', 'ch04_team', { lineType: 'sweet', effects: effects({ statSpec: { chr_theo: { romance: 2, trust: 4 } }, flags: ['flag.ch04_trusted_theo'] }) }),
    mkChoice('ch04_line_bold', 'You let me believe the worst while you played hero. Say the rest, all of it.', 'ch04_team', { lineType: 'bold', effects: effects({ statSpec: { chr_theo: { romance: 4, trust: 1 } }, flags: ['flag.ch04_challenged_theo'] }) }),
    mkChoice('ch04_line_mysterious', 'You were never protecting the foundation\'s secret. You were protecting the Arden.', 'ch04_team', { lineType: 'mysterious', effects: effects({ statSpec: { chr_theo: { romance: 1, trust: 3 } }, flags: ['flag.ch04_noticed_theo'] }) }),
  ]));
  n.push(choiceNode('ch04_team', 'The side letter lies open between the four of you. What do you do?', [
    mkChoice('ch04_team_shared', 'Lay the side letter open for the whole group.', 'ch04_n04', { effects: effects({ statSpec: trustAll(4), flags: ['flag.ch04_shared'] }) }),
    mkChoice('ch04_team_dahlia', 'Let Dahlia take the lead on the side letter.', 'ch04_n04', { effects: effects({ statSpec: statMap({ chr_dahlia: { romance: 3, trust: 4 } }, { chr_wren: { trust: 1 }, chr_theo: { trust: 1 }, chr_milo: { trust: 1 } }), flags: ['flag.ch04_dahlia_private'] }) }),
  ]));
  n.push(dialogue('ch04_n04', 'chr_theo', 'guarded', 'There is one more thing the foundation wanted buried. It is not about money. Ask Dahlia who really wrote The Velvet Alibi.', 'ch04_cliff'));
  n.push(dialogue('ch04_cliff', 'chr_dahlia', 'vulnerable', 'My mother did.', 'ch04_end'));
  n.push(end('ch04_end', { nextChapterId: 'ch05' }));
  addChapter('ch04', 4, 'The Missing Act', 'The side letter exposes a plot to close the Arden, and Dahlia claims the play for her mother.', n);
}

// ----- Chapter 5 -----
{
  const n = [];
  n.push(dialogue('ch05_n01', null, null, 'For a heartbeat, nobody breathes. Then the orchestra does what orchestras do when the room is falling apart: it plays. The Masquerade Waltz sweeps across the ballroom, and the gala spins on, masks smiling above frozen conversations. The wardrobe mistress catches your arm and trades your coat for the Gilded Masque -- burgundy velvet, gold embroidery, a mask that makes you feel like someone who might survive the night.', 'ch05_n02', { bg: 'bg_ballroom_masquerade', music: 'mus_masquerade' }));
  n.push(dialogue('ch05_n02', 'chr_wren', 'vulnerable', 'Before you disappear into that waltz, I owe you the truth. Celeste\'s estate hired me two weeks ago to audit this gala. I carry her will clause in my case file: any sale that closes the Arden or denies this play a public reading is void. I kept it confidential because the estate asked me to. I should have told you sooner.', 'ch05_observe', { music: 'mus_romance', effects: effects({ clues: ['C12'] }) }));
  n.push(choiceNode('ch05_observe', 'The gala portrait proofs are pinned near the ballroom door. Do you stop?', [
    mkChoice('ch05_observe_stop', 'Study the portrait proofs.', 'ch05_dance', { effects: effects({ clues: ['C14'], flags: ['flag.ch05_saw_portrait'] }) }),
    mkChoice('ch05_observe_pass', 'Keep moving and save the time for the dance.', 'ch05_dance'),
  ]));
  n.push(choiceNode('ch05_dance', 'The orchestra begins the Masquerade Waltz. Who do you choose as your partner?', [
    mkChoice('ch05_dance_wren', 'Ask Wren to dance.', 'ch05_dance_wren_node', { effects: effects({ statSpec: statMap({ chr_wren: { romance: 5, trust: 3 } }, { chr_theo: { trust: 3 }, chr_dahlia: { trust: 3 }, chr_milo: { trust: 3 } }), flags: ['flag.ch05_danced_wren'] }) }),
    mkChoice('ch05_dance_theo', 'Accept Theo\'s hand.', 'ch05_dance_theo_node', { effects: effects({ statSpec: statMap({ chr_theo: { romance: 5, trust: 3 } }, { chr_wren: { trust: 3 }, chr_dahlia: { trust: 3 }, chr_milo: { trust: 3 } }), flags: ['flag.ch05_danced_theo'] }) }),
    mkChoice('ch05_dance_dahlia', 'Offer Dahlia your hand.', 'ch05_dance_dahlia_node', { effects: effects({ statSpec: statMap({ chr_dahlia: { romance: 5, trust: 3 } }, { chr_wren: { trust: 3 }, chr_theo: { trust: 3 }, chr_milo: { trust: 3 } }), flags: ['flag.ch05_danced_dahlia'] }) }),
  ]));
  n.push(dialogue('ch05_dance_wren_node', 'chr_wren', 'warm', 'You dance like someone who reads people for a living. I cannot decide if that is charming or alarming.', 'ch05_n03', { music: 'mus_romance' }));
  n.push(dialogue('ch05_dance_theo_node', 'chr_theo', 'warm', 'I have attended a hundred of these galas, and I have never once been glad to be in the room until now. Thank you for giving me somewhere honest to stand.', 'ch05_n03', { music: 'mus_romance' }));
  n.push(dialogue('ch05_dance_dahlia_node', 'chr_dahlia', 'warm', 'You know what the worst part of being a journalist is? Everyone thinks you are always working. Right now I am exactly where I want to be, and it is not a headline.', 'ch05_n03', { music: 'mus_romance' }));
  n.push(dialogue('ch05_n03', null, null, 'Over your partner\'s shoulder, you catch a stagehand slipping through a narrow door behind the Rotunda curtain, then emerging beside the lighting booth. A hidden backstage passage, no more than fifteen seconds each way, linking the Rotunda, the booth, and the prompt desk. Whoever staged the theft knew this building from the inside.', 'ch05_line', { music: 'mus_investigation', effects: effects({ clues: ['C13'] }) }));
  n.push(choiceNode('ch05_line', 'Wren just told you why Celeste hired her. What do you say?', [
    mkChoice('ch05_line_sweet', 'You carried that alone all night. I am glad you told me.', 'ch05_cliff', { lineType: 'sweet', effects: effects({ statSpec: { chr_wren: { romance: 2, trust: 4 } }, flags: ['flag.ch05_stayed_wren'] }) }),
    mkChoice('ch05_line_bold', 'You should have told me from the start. No more secrets between us tonight.', 'ch05_cliff', { lineType: 'bold', effects: effects({ statSpec: { chr_wren: { romance: 4, trust: 1 } }, flags: ['flag.ch05_challenged_wren'] }) }),
    mkChoice('ch05_line_mysterious', 'You were never here for security alone. You were here to keep a promise.', 'ch05_cliff', { lineType: 'mysterious', effects: effects({ statSpec: { chr_wren: { romance: 1, trust: 3 } }, flags: ['flag.ch05_noticed_wren'] }) }),
  ]));
  n.push(dialogue('ch05_cliff', null, null, 'The waltz ends. Every phone in the ballroom lights up at once. Dahlia\'s expose has gone live early. It prints the side letter in full -- and names Theo Calloway as the thief who tried to silence the Arden. Across the dance floor, every mask turns toward him.', 'ch05_end', { music: 'mus_suspense' }));
  n.push(end('ch05_end', { nextChapterId: 'ch06' }));
  addChapter('ch05', 5, 'Masquerade', 'A secret clause, a signature outfit, and a waltz that changes everything.', n);
}

// ----- Chapter 6 -----
{
  const n = [];
  n.push(dialogue('ch06_n01', null, null, 'Theo stands at the edge of the dance floor with his jaw set and his hands open at his sides. Augusta Calloway\'s lawyer is already calling for security. Wren looks at you and waits. Whatever happens next, the room will remember who spoke first.', 'ch06_theo', { bg: 'bg_ballroom_masquerade', music: 'mus_suspense' }));
  n.push(choiceNode('ch06_theo', 'The room turns on Theo. What do you do?', [
    mkChoice('ch06_theo_stand', 'Stand beside Theo and demand he be heard.', 'ch06_theo_cb', { effects: effects({ statSpec: statMap({ chr_theo: { romance: 5, trust: 4 } }, { chr_wren: { trust: 3 }, chr_dahlia: { trust: 3 }, chr_milo: { trust: 3 } }), flags: ['flag.ch06_stood_theo'] }) }),
    mkChoice('ch06_theo_neutral', 'Stay neutral while Wren handles the room.', 'ch06_theo_cb', { effects: effects({ statSpec: statMap({ chr_wren: { trust: 3 }, chr_dahlia: { trust: 2 }, chr_milo: { trust: 2 }, chr_theo: { trust: -2 } }), flags: ['flag.ch06_stayed_neutral'] }) }),
    mkChoice('ch06_theo_crowd', 'Side with the crowd and ask Theo to step back.', 'ch06_theo_cb', { effects: effects({ statSpec: statMap({ chr_theo: { romance: -2, trust: -4 }, chr_wren: { trust: 1 }, chr_dahlia: { trust: 2 }, chr_milo: { trust: -1 } }), flags: ['flag.ch06_sided_crowd'] }) }),
  ]));
  n.push(branch('ch06_theo_cb', [{ when: condFlag('flag.ch06_stood_theo'), nextNodeId: 'ch06_theo_cb_stand' }], 'ch06_theo_cb_default'));
  n.push(dialogue('ch06_theo_cb_stand', 'chr_theo', 'vulnerable', 'You did not have to stand with me. I know what the evidence looks like. Thank you, {name}. I will spend the rest of the night earning that.', 'ch06_focus'));
  n.push(dialogue('ch06_theo_cb_default', 'chr_theo', 'guarded', 'I see. Then I will have to clear my own name. Ask your questions, {name}; I will answer them anyway.', 'ch06_focus'));
  n.push(...addFocus('ch06', 'ch06_n04'));
  n.push(dialogue('ch06_n04', 'chr_dahlia', 'vulnerable', 'My mother was Celeste\'s typist. She helped build The Velvet Alibi line by line, and Celeste promised to credit her in the published edition. Then the foundation got involved, and the credit disappeared. This is Celeste\'s handwritten letter to my mother. I have carried it for years. I was not trying to steal the play, {name}. I was trying to give it back to her.', 'ch06_dahlia', { bg: 'bg_green_room', music: 'mus_romance', effects: effects({ clues: ['C16'] }) }));
  n.push(choiceNode('ch06_dahlia', 'Dahlia has trusted you with her mother\'s name. What do you say?', [
    mkChoice('ch06_dahlia_promise', 'Promise to protect her source.', 'ch06_line', { effects: effects({ statSpec: statMap({ chr_dahlia: { romance: 5, trust: 4 } }, { chr_wren: { trust: 3 }, chr_theo: { trust: 3 }, chr_milo: { trust: 3 } }), flags: ['flag.ch06_protected_source'] }) }),
    mkChoice('ch06_dahlia_press', 'Press her for the source\'s name.', 'ch06_line', { effects: effects({ statSpec: statMap({ chr_dahlia: { trust: -2 }, chr_wren: { trust: 2 }, chr_milo: { trust: 1 } }), flags: ['flag.ch06_pressed_source'] }) }),
    mkChoice('ch06_dahlia_quiet', 'Say nothing and let her decide what to share.', 'ch06_line', { effects: effects({ statSpec: statMap({ chr_dahlia: { trust: 1 }, chr_wren: { trust: 1 }, chr_milo: { trust: 1 } }), flags: ['flag.ch06_respected_dahlia'] }) }),
  ]));
  n.push(choiceNode('ch06_line', 'Dahlia has shown you the letter with her mother\'s name. What do you say?', [
    mkChoice('ch06_line_sweet', 'Your mother\'s name belongs on that play. I will help you make sure it stays there.', 'ch06_observe', { lineType: 'sweet', effects: effects({ statSpec: { chr_dahlia: { romance: 2, trust: 4 } }, flags: ['flag.ch06_trusted_dahlia'] }) }),
    mkChoice('ch06_line_bold', 'Then we do not just report the theft. We make them print her name.', 'ch06_observe', { lineType: 'bold', effects: effects({ statSpec: { chr_dahlia: { romance: 4, trust: 1 } }, flags: ['flag.ch06_challenged_dahlia'] }) }),
    mkChoice('ch06_line_mysterious', 'You were never chasing a headline. You were finishing your mother\'s sentence.', 'ch06_observe', { lineType: 'mysterious', effects: effects({ statSpec: { chr_dahlia: { romance: 1, trust: 3 } }, flags: ['flag.ch06_noticed_dahlia'] }) }),
  ]));
  n.push(choiceNode('ch06_observe', 'An envelope peeks out of Dahlia\'s portfolio. Do you ask?', [
    mkChoice('ch06_observe_ask', 'Ask about the envelope in her portfolio.', 'ch06_n05', { effects: effects({ clues: ['C17'], flags: ['flag.ch06_asked_envelope'] }) }),
    mkChoice('ch06_observe_nopry', 'Do not pry.', 'ch06_n05', { effects: effects({ statSpec: { chr_dahlia: { trust: 2 } } }) }),
  ]));
  n.push(dialogue('ch06_n05', null, null, 'Wren is already at the booth. She lifts the crew clipboard and turns it toward you. Milo signed out for a "breaker check" at 11:50:02 PM and signed back in at 11:51:25 PM -- inside the blackout. The hidden passage takes fifteen seconds each way. You do the math while the floor seems to tilt beneath you.', 'ch06_cliff', { bg: 'bg_lighting_booth', music: 'mus_suspense', effects: effects({ clues: ['C15'] }) }));
  n.push(dialogue('ch06_cliff', null, null, 'The booth is empty. On the prompt desk sits the missing brass key. The closing bell begins to toll, and over the speakers the MC announces that the closing toast and the sale signing are starting.', 'ch06_end', { music: 'mus_suspense' }));
  n.push(end('ch06_end', { nextChapterId: 'ch07' }));
  addChapter('ch06', 6, 'Off Script', 'Hard choices, a mother\'s name, and a sign-out sheet that points to the stage manager.', n);
}

// ----- Chapter 7 -----
{
  const n = [];
  n.push(dialogue('ch07_n01', null, null, 'You follow the hidden passage behind the Rotunda curtain, past the shadows where the stagehands disappear between cues. It opens onto the prompt desk. Milo is there, waiting. He is not running. His hands are steady on the brass key, and for the first time all night he is not smiling.', 'ch07_observe', { bg: 'bg_service_corridor', music: 'mus_suspense' }));
  n.push(choiceNode('ch07_observe', 'The brass key rests on the prompt desk. Do you examine the desk?', [
    mkChoice('ch07_observe_read', 'Examine the desk and read the note under the key.', 'ch07_focus', { effects: effects({ clues: ['C18'], flags: ['flag.ch07_read_note'] }) }),
    mkChoice('ch07_observe_leave', 'Leave the desk and face Milo.', 'ch07_focus', { effects: effects({ statSpec: { chr_milo: { trust: 2 } } }) }),
  ]));
  n.push(...addFocus('ch07', 'ch07_callback'));
  n.push(branch('ch07_callback', [{ when: condFlag('flag.ch05_stayed_wren'), nextNodeId: 'ch07_cb_wren' }], 'ch07_cb_default'));
  n.push(dialogue('ch07_cb_wren', 'chr_wren', 'warm', 'When I told you about Celeste and the estate, you did not treat me like a suspect. You treated me like a person. That is the only reason I am still standing in this hallway.', 'ch07_line'));
  n.push(dialogue('ch07_cb_default', 'chr_wren', 'neutral', 'I have your back because the evidence says I should. Do not make me regret it.', 'ch07_line'));
  n.push(choiceNode('ch07_line', 'Wren is waiting for you to speak before the board. What do you say?', [
    mkChoice('ch07_line_sweet', 'Whatever I say out there, I am glad you are standing beside me.', 'ch07_team', { lineType: 'sweet', effects: effects({ statSpec: { chr_wren: { romance: 2, trust: 4 } }, flags: ['flag.ch07_reassured_wren'] }) }),
    mkChoice('ch07_line_bold', 'No more careful steps. We put the truth on stage and let it stand.', 'ch07_team', { lineType: 'bold', effects: effects({ statSpec: { chr_wren: { romance: 4, trust: 1 } }, flags: ['flag.ch07_challenged_wren'] }) }),
    mkChoice('ch07_line_mysterious', 'You taught me to trust what can be shown. Let us show them everything.', 'ch07_team', { lineType: 'mysterious', effects: effects({ statSpec: { chr_wren: { romance: 1, trust: 3 } }, flags: ['flag.ch07_noticed_wren'] }) }),
  ]));
  n.push(choiceNode('ch07_team', 'The closing bell is tolling. How do you face the room?', [
    mkChoice('ch07_team_shared', 'Trust the whole group with the board before you speak.', 'ch07_board_gate', { effects: effects({ statSpec: trustAll(4), flags: ['flag.ch07_shared'] }) }),
    mkChoice('ch07_team_wren', 'Ask Wren to stand with you at the stage door.', 'ch07_board_gate', { effects: effects({ statSpec: statMap({ chr_wren: { romance: 3, trust: 4 } }, { chr_theo: { trust: 1 }, chr_dahlia: { trust: 1 }, chr_milo: { trust: 1 } }), flags: ['flag.ch07_wren_private'] }) }),
  ]));
  n.push(branch('ch07_board_gate', [{ when: condFlag('flag.ch07.d4_solved'), nextNodeId: 'ch07_accuse' }], 'ch07_board_reminder'));
  n.push(dialogue('ch07_board_reminder', 'protagonist', 'neutral', 'Before I name anyone, I need the whole case laid out where I can see it. Give me a moment with the Evidence Board.', 'ch07_board_gate'));
  n.push(choiceNode('ch07_accuse', 'The house lights rise. Wren, Milo, Theo, and Dahlia stand waiting. Name the thief.', [
    mkChoice('ch07_accuse_theo', 'Theo Calloway took The Velvet Alibi.', 'ch07_cliff', { effects: effects({ flags: ['flag.ch07_accused_theo'] }) }),
    mkChoice('ch07_accuse_dahlia', 'Dahlia Reyes took The Velvet Alibi.', 'ch07_cliff', { effects: effects({ flags: ['flag.ch07_accused_dahlia'] }) }),
    mkChoice('ch07_accuse_milo', 'Milo Quintero took The Velvet Alibi.', 'ch07_cliff', { effects: effects({ flags: ['flag.ch07_accused_milo'] }) }),
  ], { bg: 'bg_main_stage', music: 'mus_suspense' }));
  n.push(dialogue('ch07_cliff', null, null, 'Your voice carries to every corner of the Arden. The room goes still. Every mask turns toward you -- and toward the person whose name you just spoke.', 'ch07_end', { music: 'mus_suspense' }));
  n.push(end('ch07_end', { nextChapterId: 'ch08' }));
  addChapter('ch07', 7, 'The Last Encore', 'The prompt desk, the final board, and the name you speak before the whole theatre.', n);
}

// ----- Chapter 8 -----
{
  const n = [];
  n.push(branch('ch08_open', [{ when: condFlag('flag.ch07_accused_milo'), nextNodeId: 'ch08_n01' }], 'ch08_wrong_n01'));
  n.push(dialogue('ch08_n01', null, null, 'Milo does not deny it. He looks at the brass key in his hand, then at you, and something in his shoulders finally gives way.', 'ch08_n02', { bg: 'bg_prompt_desk', music: 'mus_ending' }));
  n.push(dialogue('ch08_n02', 'chr_milo', 'vulnerable', 'I overheard Augusta and the lawyer before the gala. They were going to sign the Arden away at the closing toast, and nobody was going to stop them. So I stopped them. I took the key, I took the play, and I hid it in the old prompt box. I was going to bring it out at the toast and make the board choose the theatre in front of everyone. Then the lights came up and everyone was looking at you. I froze. I am so sorry, {name}.', 'ch08_n03'));
  n.push(dialogue('ch08_n03', 'chr_wren', 'warm', 'The manuscript is intact. So is Celeste\'s clause: the Marlow sale is void. The estate will not pursue charges if Milo cooperates fully and the foundation withdraws. The board will handle his suspension and restorative plan. And in one month, the Arden stages a public reading of The Velvet Alibi -- with Lucia Reyes credited as co-author.', 'ch08_heart', { bg: 'bg_main_stage', music: 'mus_ending' }));
  n.push(choiceNode('ch08_heart', 'The gala is over, but the night is not. What do you choose?', [
    mkChoice('ch08_choose_wren', 'Take Wren\'s hand. The case is closed; this part is just beginning.', 'ch08_epilogue_wren', { conditions: [condStat('chr_wren', 'romance', 'gte', 60), condStat('chr_wren', 'trust', 'gte', 50)] }),
    mkChoice('ch08_choose_theo', 'Take Theo\'s hand. He has finally stopped performing.', 'ch08_epilogue_theo', { conditions: [condStat('chr_theo', 'romance', 'gte', 60), condStat('chr_theo', 'trust', 'gte', 50)] }),
    mkChoice('ch08_choose_dahlia', 'Take Dahlia\'s hand. The story is not over; it is finally yours to write.', 'ch08_epilogue_dahlia', { conditions: [condStat('chr_dahlia', 'romance', 'gte', 60), condStat('chr_dahlia', 'trust', 'gte', 50)] }),
    mkChoice('ch08_choose_company', 'Stand with the Arden and its company.', 'ch08_epilogue_company'),
    mkChoice('ch08_choose_final', 'Let the whole ensemble take a bow. Your next act is unwritten.', 'ch08_epilogue_final', { conditions: [condClue('C08'), condClue('C11'), condClue('C14'), condClue('C17'), condClue('C18'), condStat('chr_wren', 'trust', 'gte', 60), condStat('chr_theo', 'trust', 'gte', 60), condStat('chr_dahlia', 'trust', 'gte', 60), condStat('chr_milo', 'trust', 'gte', 60)] }),
  ], { bg: 'bg_main_stage', music: 'mus_ending' }));
  n.push(dialogue('ch08_epilogue_wren', 'chr_wren', 'warm', 'The orchestra has gone home, but the stage is still ours. One quiet waltz, {name}? No case to solve. No one watching. Just us.', 'ch08_stinger_e1', { bg: 'bg_main_stage', music: 'mus_romance' }));
  n.push(dialogue('ch08_epilogue_theo', 'chr_theo', 'warm', 'I am stepping away from the foundation\'s board. I will testify about the side letter, and I will fund this theatre in daylight where everyone can see it. If you will have me, I would like to begin by asking you to dance.', 'ch08_stinger_e2', { bg: 'bg_main_stage', music: 'mus_romance' }));
  n.push(dialogue('ch08_epilogue_dahlia', 'chr_dahlia', 'warm', 'The expose runs tomorrow with my mother\'s name above the fold, exactly where it belongs. And the first person I want to thank is you. Come here, {name}. The story can wait five minutes.', 'ch08_stinger_e3', { bg: 'bg_main_stage', music: 'mus_romance' }));
  n.push(dialogue('ch08_epilogue_company', 'chr_milo', 'warm', 'I have a lot of amends to make, and a public reading to help you build. I do not know what comes next for us. I only know I am not going anywhere. Partners?', 'ch08_stinger_e4', { bg: 'bg_main_stage', music: 'mus_romance' }));
  n.push(dialogue('ch08_epilogue_final', null, null, 'One month later, the Arden opens its doors for the first public reading of The Velvet Alibi, with Lucia Reyes credited as co-author and Celeste\'s burgundy curtains drawn back like a held breath. Wren stands at the stage door, Theo in the front row, Dahlia in the press box, Milo in the wings. All of them are in your corner. Your next act is unwritten.', 'ch08_stinger_e6', { bg: 'bg_main_stage', music: 'mus_ending' }));
  addMsg('node.ch08_stinger.text', 'Later that night, a sealed gold envelope arrives from the Celeste Arden Trust. Inside is a single page of The Velvet Alibi that was never part of the bound manuscript. A handwritten line from Celeste reads: "The first theft was only the prologue. Find the second."');
  addMsg('node.ch08_stinger_e5.text', 'Months later, a sealed gold envelope arrives from the Celeste Arden Trust. Inside is a single page of The Velvet Alibi that was never part of the bound manuscript. The handwritten line from Celeste reads: "If the play is lost, begin again."');
  for (const e of ['e1', 'e2', 'e3', 'e4', 'e6']) {
    n.push({ id: `ch08_stinger_${e}`, type: 'dialogue', textKey: 'node.ch08_stinger.text', nextNodeId: `ch08_end_${e}`, backgroundId: 'bg_main_stage', musicId: 'mus_suspense' });
  }
  n.push(dialogue('ch08_wrong_n01', null, null, 'The name lands, and the room does not go still -- it erupts. The timeline you built is torn apart in seconds: the corridor witnesses and call log clear Theo; the timestamped photo and press timeline clear Dahlia. Augusta Calloway is already on her feet, calling the investigation a farce and ordering the signing to proceed at once.', 'ch08_wrong_n02', { bg: 'bg_main_stage', music: 'mus_suspense' }));
  n.push(dialogue('ch08_wrong_n02', null, null, 'While the room argues, Milo slips through the backstage passage. By the time Wren reaches the old prompt box, it is empty. The Marlow sale goes through before midnight. The Arden goes dark. Months later, Wren sends you an unresolved case file with a single note clipped to the cover: "We were wrong about who spoke last."', 'ch08_wrong_stinger', { bg: 'bg_service_corridor', music: 'mus_suspense' }));
  n.push({ id: 'ch08_wrong_stinger', type: 'dialogue', textKey: 'node.ch08_stinger_e5.text', nextNodeId: 'ch08_end_e5', backgroundId: 'bg_theatre_exterior', musicId: 'mus_suspense' });
  n.push(end('ch08_end_e1', { endingId: 'E1' }));
  n.push(end('ch08_end_e2', { endingId: 'E2' }));
  n.push(end('ch08_end_e3', { endingId: 'E3' }));
  n.push(end('ch08_end_e4', { endingId: 'E4' }));
  n.push(end('ch08_end_e5', { endingId: 'E5' }));
  n.push(end('ch08_end_e6', { endingId: 'E6' }));
  addChapter('ch08', 8, 'Curtain Call', 'The truth on stage, the heart choice, six endings, and a sealed gold envelope.', n);
}

const story = {
  schemaVersion: '1.0.0',
  storyId: 'pick-your-love-lines',
  defaultLocale: 'en',
  startChapterId: 'ch01',
  characters,
  clues,
  chapters,
};

fs.mkdirSync('story/locales', { recursive: true });
fs.writeFileSync('story/story.json', JSON.stringify(story, null, 2) + '\n', 'utf8');
fs.writeFileSync('story/locales/en.json', JSON.stringify({ locale: 'en', messages }, null, 2) + '\n', 'utf8');
console.log('chapters=' + chapters.length + ' nodes=' + chapters.reduce((a, c) => a + c.nodes.length, 0) + ' clues=' + clues.length + ' messages=' + Object.keys(messages).length);
