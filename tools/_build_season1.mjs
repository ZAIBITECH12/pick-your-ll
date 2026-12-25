#!/usr/bin/env node
/**
 * Builds the upgraded Season 1 story for "Pick Your Love Lines":
 *   - Sharp, emotionally charged, adult (Teen 13+) romantic mystery writing
 *   - 3 gripping chapters with escalating twists, hard questions, and cliffhangers
 *   - Heroine (Maya, renameable) torn between Daniel Brooks (warm childhood friend)
 *     and Julian Vance (mysterious heir), each hiding a secret tied to a stolen necklace
 *   - Best friend Elena Ortiz (platonic friendship route) + Career & Family stakes
 *   - 4 Season 1 endings: Daniel (E1), Julian (E2), Choose Yourself (E3), True Balance (E4)
 *   - Zero boring filler, zero raw prose in story.json, 100% keyed localization
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const writeJson = (rel, data) => {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, JSON.stringify(data, null, 2) + '\n', 'utf8');
};

const messages = {};
const m = (key, value) => {
  if (messages[key] !== undefined) throw new Error(`Duplicate key: ${key}`);
  messages[key] = value;
  return key;
};

const characters = [
  {
    id: 'chr_daniel',
    nameKey: m('char.daniel.name', 'Daniel Brooks'),
    roleKey: m('char.daniel.role', 'Childhood Friend & Harbor Café Owner'),
    bioKey: m('char.daniel.bio', 'Steady, disarming, and fiercely loyal. He turned down the big city to keep Harborview warm for everyone else — and hid what it cost him.'),
    routeType: 'romance',
    startingMeters: { romance: 25, trust: 35 },
  },
  {
    id: 'chr_julian',
    nameKey: m('char.julian.name', 'Julian Vance'),
    roleKey: m('char.julian.role', 'Heir to the Vance Foundation'),
    bioKey: m('char.julian.bio', 'Razor-sharp, guarded, and quietly reckless where you’re concerned. He speaks in half-truths — until the walls crack.'),
    routeType: 'romance',
    startingMeters: { romance: 20, trust: 25 },
  },
  {
    id: 'chr_elena',
    nameKey: m('char.elena.name', 'Elena Ortiz'),
    roleKey: m('char.elena.role', 'Best Friend & Assistant Curator'),
    bioKey: m('char.elena.bio', 'Your sharpest ally and loudest defender. She knows when you’re stalling — and refuses to let you shrink for anyone.'),
    routeType: 'platonic',
    startingMeters: { trust: 45 },
  },
];

const clues = [
  {
    id: 'C01',
    chapterId: 'ch01',
    kind: 'critical',
    titleKey: m('clue.c01.title', 'Bent Brass Key'),
    summaryKey: m('clue.c01.summary', 'An old workshop key dropped inside the gallery corridor — scratched fresh, matching Daniel’s harborfront keyring.'),
    sourceKey: m('clue.c01.source', 'Vault Corridor'),
  },
  {
    id: 'C02',
    chapterId: 'ch01',
    kind: 'critical',
    titleKey: m('clue.c02.title', 'Torn Midnight Ribbon'),
    summaryKey: m('clue.c02.summary', 'A thread of navy silk snagged inside the broken clasp latch, woven with faint silver filament.'),
    sourceKey: m('clue.c02.source', 'Moonlight Locket Case'),
  },
  {
    id: 'C03',
    chapterId: 'ch01',
    kind: 'critical',
    titleKey: m('clue.c03.title', 'Looped Vault Passcode'),
    summaryKey: m('clue.c03.summary', 'Security logged someone looping the vault camera right before the blackout — using your own private curator passcode.'),
    sourceKey: m('clue.c03.source', 'Security Desk Alert'),
  },
  {
    id: 'C04',
    chapterId: 'ch01',
    kind: 'optional',
    titleKey: m('clue.c04.title', 'Quiet Bank Transfer'),
    summaryKey: m('clue.c04.summary', 'A damp receipt tucked in Daniel’s coat: three months of overdue taxes on your mother’s house, paid quietly in cash.'),
    sourceKey: m('clue.c04.source', 'Harborfront Café'),
  },
  {
    id: 'C05',
    chapterId: 'ch02',
    kind: 'critical',
    titleKey: m('clue.c05.title', 'Replica Blueprint'),
    summaryKey: m('clue.c05.summary', 'Julian’s signed jeweler’s commission proving the Moonlight Locket shattered in the gallery was a decoy.'),
    sourceKey: m('clue.c05.source', 'Vance Conservatory'),
  },
  {
    id: 'C06',
    chapterId: 'ch02',
    kind: 'optional',
    titleKey: m('clue.c06.title', 'Shadow Courier Log'),
    summaryKey: m('clue.c06.summary', 'Elena’s back-door ledger records an unscheduled midnight delivery signed with a defunct Vance family alias.'),
    sourceKey: m('clue.c06.source', 'Restoration Studio'),
  },
  {
    id: 'C07',
    chapterId: 'ch02',
    kind: 'critical',
    titleKey: m('clue.c07.title', 'Engraving: “1998 — E.B. & C.V.”'),
    summaryKey: m('clue.c07.summary', 'Hidden beneath the decoy’s inner hinge — initials pointing to a pact forged long before the theft.'),
    sourceKey: m('clue.c07.source', 'Restoration Magnifier'),
  },
  {
    id: 'C08',
    chapterId: 'ch02',
    kind: 'optional',
    titleKey: m('clue.c08.title', 'Grandmother’s Warning Note'),
    summaryKey: m('clue.c08.summary', 'Tucked inside your mother’s keepsake tin: “If the sapphire ever wakes, protect the third name.”'),
    sourceKey: m('clue.c08.source', 'Family Keepsake Box'),
  },
];

const dlg = (id, speakerId, expressionId, text, nextNodeId, extras = {}) => {
  const node = { id, type: 'dialogue', textKey: m(`line.${id}`, text), nextNodeId };
  if (speakerId) node.speakerId = speakerId;
  if (speakerId && expressionId) node.expressionId = expressionId;
  if (extras.backgroundId) node.backgroundId = extras.backgroundId;
  if (extras.musicId) node.musicId = extras.musicId;
  if (extras.effects) node.effects = extras.effects;
  return node;
};

const chc = (id, prompt, choices, extras = {}) => {
  const node = {
    id,
    type: 'choice',
    promptKey: m(`prompt.${id}`, prompt),
    choices: choices.map((c) => {
      const out = { id: c.id, textKey: m(`choice.${c.id}`, c.text), nextNodeId: c.nextNodeId };
      if (c.lineType) out.lineType = c.lineType;
      if (c.effects) out.effects = c.effects;
      if (c.conditions) out.conditions = c.conditions;
      return out;
    }),
  };
  if (extras.backgroundId) node.backgroundId = extras.backgroundId;
  if (extras.musicId) node.musicId = extras.musicId;
  return node;
};

const br = (id, branches, defaultNextNodeId) => ({ id, type: 'branch', branches, defaultNextNodeId });
const chEnd = (id, nextChapterId) => ({ id, type: 'end', nextChapterId });
const storyEnd = (id, endingId) => ({ id, type: 'end', endingId });

// ===========================================================================
// CHAPTER 1 — The Night It Vanished
// ===========================================================================
const ch01Nodes = [
  dlg('ch01_01', null, null,
    'Rain beads across the harborfront window like held-back confessions. Three years in Paris, and one bell chime above Daniel’s café door erases every mile between you.',
    'ch01_02', { backgroundId: 'bg_harbor_cafe', musicId: 'mus_romance' }),
  dlg('ch01_02', 'chr_daniel', 'happy',
    'Still pause on the third step to check the tide. You really don’t know how to sneak into a room, {name}.',
    'ch01_03'),
  dlg('ch01_03', 'protagonist', 'happy',
    'I learned how to survive Paris gallery donors. Pretty sure I can handle a guy who still wears flour on his sleeve.',
    'ch01_04'),
  dlg('ch01_04', 'chr_daniel', 'blush',
    'Okay, fair shot. Chamomile, half a spoon of honey, no cinnamon. I figured tonight’s unveiling had your pulse racing.',
    'ch01_05'),
  dlg('ch01_05', null, null,
    'His fingers brush yours across the mug — warm, unhurried, dangerously familiar. Then a brass key slips halfway out of his jacket beside a damp folded bank slip.',
    'ch01_06'),
  dlg('ch01_06', 'chr_daniel', 'sad',
    'Can I ask something you never answered on the train platform? Did you leave for the fellowship… or to stop us from finding out what we were becoming?',
    'ch01_cafe_choice'),

  chc('ch01_cafe_choice', 'Three years of silence just broke wide open.', [
    {
      id: 'ch01_cafe_sweet',
      text: 'Both scared me — I didn’t want to ruin us.',
      lineType: 'sweet',
      effects: { stats: [{ characterId: 'chr_daniel', romance: 5, trust: 5 }], setMemoryFlags: ['flag.ch01.daniel_sweet'] },
      nextNodeId: 'ch01_cafe_r_sweet',
    },
    {
      id: 'ch01_cafe_bold',
      text: 'If you’d asked me to stay, I might have dropped my ticket.',
      lineType: 'bold',
      effects: { stats: [{ characterId: 'chr_daniel', romance: 8, trust: 2 }], setMemoryFlags: ['flag.ch01.daniel_bold'] },
      nextNodeId: 'ch01_cafe_r_bold',
    },
    {
      id: 'ch01_cafe_receipt',
      text: 'Dodge the question — ask about that bank slip.',
      effects: { stats: [{ characterId: 'chr_daniel', trust: 2 }], addClueIds: ['C04'], setMemoryFlags: ['flag.ch01.saw_receipt', 'flag.family.noticed_debt'] },
      nextNodeId: 'ch01_cafe_r_receipt',
    },
  ]),
  dlg('ch01_cafe_r_sweet', 'chr_daniel', 'blush',
    'Funny… I spent three years pretending I wasn’t terrified of the exact same thing.',
    'ch01_07'),
  dlg('ch01_cafe_r_bold', 'chr_daniel', 'blush',
    'Don’t say that unless you want me remembering it every single minute you’re back in this town.',
    'ch01_07'),
  dlg('ch01_cafe_r_receipt', 'chr_daniel', 'sad',
    'Smooth deflection. Fine — keep it buried until after your speech. You earned tonight’s spotlight, {name}. Don’t let your family’s past steal it.',
    'ch01_07'),

  // Gallery Exterior & Career Dilemma with Elena
  dlg('ch01_07', null, null,
    'Lanternlight pools like liquid gold over wet cobblestones outside Aurelia Gallery. Elena meets you beneath the stone arch, waving her phone with wicked energy.',
    'ch01_08', { backgroundId: 'bg_gallery_exterior', musicId: 'mus_gala' }),
  dlg('ch01_08', 'chr_elena', 'happy',
    'Breaking news: the Paris director just moved your review to tonight. One flawless pitch on your grandmother’s Moonlight Locket, and the Lead Conservator chair is yours.',
    'ch01_09'),
  dlg('ch01_09', 'chr_elena', 'sad',
    'Just… promise me one thing? If they try to frame you as a lone genius and bury the rest of the studio, tell me where we stand before I walk in.',
    'ch01_career_choice'),

  chc('ch01_career_choice', 'Your dream career hangs on the next handshake.', [
    {
      id: 'ch01_career_shared',
      text: 'I don’t walk through that door without crediting you.',
      effects: { stats: [{ characterId: 'chr_elena', trust: 10 }], setMemoryFlags: ['flag.career.shared_credit', 'flag.friend.backed_elena'] },
      nextNodeId: 'ch01_career_r1',
    },
    {
      id: 'ch01_career_bold',
      text: 'Let me claim the chair first — then I’ll pull you up.',
      effects: { stats: [{ characterId: 'chr_elena', trust: -2 }], setMemoryFlags: ['flag.career.fellowship_bold'] },
      nextNodeId: 'ch01_career_r2',
    },
    {
      id: 'ch01_career_home',
      text: 'Tonight is about protecting my grandmother’s legacy.',
      effects: { stats: [{ characterId: 'chr_elena', trust: 6 }], setMemoryFlags: ['flag.family.honored_gran'] },
      nextNodeId: 'ch01_career_r3',
    },
  ]),
  dlg('ch01_career_r1', 'chr_elena', 'happy',
    'Look at us — partners in crime and restoration. Now hold your head high; Julian Vance is already inside, and he looks like trouble in tailored wool.',
    'ch01_10'),
  dlg('ch01_career_r2', 'chr_elena', 'neutral',
    'Fair warning: climbing alone gets quiet at the top. Just don’t forget who helped hold the ladder.',
    'ch01_10'),
  dlg('ch01_career_r3', 'chr_elena', 'happy',
    'Good answer. Nobody else in that hall actually knows what this sapphire means. Let’s go guard it.',
    'ch01_10'),

  // Inside Grand Gallery — Meeting Julian Vance
  dlg('ch01_10', null, null,
    'Beneath a blazing crystal chandelier sits the Moonlight Locket — a dark royal sapphire resting on burgundy velvet like a secret nobody dared speak aloud.',
    'ch01_11', { backgroundId: 'bg_grand_gallery', musicId: 'mus_title' }),
  dlg('ch01_11', 'chr_julian', 'neutral',
    'Everyone else looks at the stone to guess its price. You’re studying the clasp like it owes you an apology.',
    'ch01_12'),
  dlg('ch01_12', 'protagonist', 'neutral',
    'And you’re standing three inches too close for a stranger, Mr. Vance. Do all donors audit the conservator before the toast?',
    'ch01_13'),
  dlg('ch01_13', 'chr_julian', 'happy',
    'Only the ones smart enough to catch a flaw my own appraisers missed. Tell me, {name} — if someone lied to protect your family’s name, would you thank them… or ruin them?',
    'ch01_julian_choice'),

  chc('ch01_julian_choice', 'He isn’t making small talk. He’s testing you.', [
    {
      id: 'ch01_julian_mysterious',
      text: 'Depends. Are we talking about you right now?',
      lineType: 'mysterious',
      effects: { stats: [{ characterId: 'chr_julian', romance: 5, trust: 6 }], setMemoryFlags: ['flag.ch01.julian_myst'] },
      nextNodeId: 'ch01_julian_r1',
    },
    {
      id: 'ch01_julian_bold',
      text: 'I’d ruin them. Nobody decides my truth for me.',
      lineType: 'bold',
      effects: { stats: [{ characterId: 'chr_julian', romance: 7, trust: 2 }], setMemoryFlags: ['flag.ch01.julian_bold'] },
      nextNodeId: 'ch01_julian_r2',
    },
    {
      id: 'ch01_julian_sweet',
      text: 'I’d ask what scared them enough to hide it.',
      lineType: 'sweet',
      effects: { stats: [{ characterId: 'chr_julian', romance: 4, trust: 5 }], setMemoryFlags: ['flag.ch01.julian_sweet'] },
      nextNodeId: 'ch01_julian_r3',
    },
  ]),
  dlg('ch01_julian_r1', 'chr_julian', 'blush',
    'Careful. Ask sharper questions like that and you’ll start making me regret my reputation.',
    'ch01_14'),
  dlg('ch01_julian_r2', 'chr_julian', 'happy',
    'Fire beneath silk. I wondered if Harborview still made anyone brave enough to bite back.',
    'ch01_14'),
  dlg('ch01_julian_r3', 'chr_julian', 'sad',
    'Mercy is dangerous in a room full of sharks, {name}. Don’t waste it on men like me.',
    'ch01_14'),

  // Blackout & Theft!
  dlg('ch01_14', null, null,
    'Your phone buzzes against your ribs — Mom: “I haven’t signed the estate foreclosure yet. Call me tonight, sweetheart. I ran out of time to pretend everything is fine.”',
    'ch01_15'),
  dlg('ch01_15', 'protagonist', 'sad',
    'Foreclosure…? Why didn’t anyone—',
    'ch01_16'),
  dlg('ch01_16', null, null,
    'Every bulb in the chandelier explodes into darkness.',
    'ch01_17', { musicId: 'mus_suspense' }),
  dlg('ch01_17', null, null,
    'Glass clicks sharply. Silk tears. In the pitch black, warm breath brushes past your shoulder — a low, urgent whisper: “Don’t turn around, {name}. Someone here wants your fingerprints on this.”',
    'ch01_18', { effects: { addClueIds: ['C02'] } }),
  dlg('ch01_18', 'chr_elena', 'angry',
    'Lights! Emergency lights! Oh god — the case is empty! The Moonlight Locket is gone!',
    'ch01_19'),

  // Hallway Cliffhanger!
  dlg('ch01_19', null, null,
    'You bolt down the service corridor before the doors seal. Beneath the amber wall sconces glints a bent brass key — straight off Daniel’s harbor ring.',
    'ch01_20', { backgroundId: 'bg_vault_corridor', effects: { addClueIds: ['C01'] } }),
  dlg('ch01_20', 'chr_daniel', 'sad',
    'Wait — I heard the latch snap! I swear I wasn’t taking it, I saw someone in a midnight coat slip through—',
    'ch01_21'),
  dlg('ch01_21', null, null,
    'The archive door swings wider. Julian steps calmly out of the shadow, tucking a black velvet jeweler’s box deep inside his overcoat.',
    'ch01_22'),
  dlg('ch01_22', 'chr_julian', 'angry',
    'Leave it alone, Brooks. You’re standing in water way over your head.',
    'ch01_23'),
  dlg('ch01_23', 'protagonist', 'angry',
    'Stop talking over me — both of you! My grandmother’s heirloom just vanished, my family home is drowning, and you’re both lying to my face!',
    'ch01_cliff_choice'),

  chc('ch01_cliff_choice', 'One hall. Two liars. Who gets your first shot of trust?', [
    {
      id: 'ch01_cliff_daniel',
      text: 'I grew up beside Daniel. Let him finish.',
      effects: { stats: [{ characterId: 'chr_daniel', romance: 4, trust: 9 }, { characterId: 'chr_julian', trust: -2 }], setMemoryFlags: ['flag.ch01.sided_daniel'] },
      nextNodeId: 'ch01_cliff_r1',
    },
    {
      id: 'ch01_cliff_julian',
      text: 'Julian — show me what’s in that coat pocket now.',
      effects: { stats: [{ characterId: 'chr_julian', romance: 5, trust: 8 }, { characterId: 'chr_daniel', trust: -2 }], setMemoryFlags: ['flag.ch01.sided_julian'] },
      nextNodeId: 'ch01_cliff_r2',
    },
    {
      id: 'ch01_cliff_self',
      text: 'Neither of you gets another inch. I’m taking charge.',
      effects: { stats: [{ characterId: 'chr_elena', trust: 8 }, { characterId: 'chr_daniel', trust: 3 }, { characterId: 'chr_julian', trust: 3 }], setMemoryFlags: ['flag.ch01.sided_self'] },
      nextNodeId: 'ch01_cliff_r3',
    },
  ]),
  dlg('ch01_cliff_r1', 'chr_daniel', 'sad',
    'I’m sorry I kept you in the dark. Meet me at the café before noon — I’ll tell you everything, even if it makes you hate me.',
    'ch01_24'),
  dlg('ch01_cliff_r2', 'chr_julian', 'sad',
    'Not with security walking this hall. Come to the conservatory at dusk. Bring every accusation you have.',
    'ch01_24'),
  dlg('ch01_cliff_r3', 'protagonist', 'angry',
    'Then I find the truth without either of your excuses.',
    'ch01_24'),
  dlg('ch01_24', null, null,
    'Your phone flares white with an alert from gallery security: “VAULT CAMERA LOOPED — AUTHORIZATION CODE: {name}’S PRIVATE CURATOR PIN.”',
    'ch01_25', { effects: { addClueIds: ['C03'] } }),
  dlg('ch01_25', null, null,
    'A second text lands beneath it: “Stop looking, {name} — or you lose the only family you have left.”  —  End of Chapter 1.',
    'ch01_end'),
  chEnd('ch01_end', 'ch02'),
];

// ===========================================================================
// CHAPTER 2 — Secrets Beneath Glass
// ===========================================================================
const ch02Nodes = [
  dlg('ch02_01', null, null,
    'Sharp morning light cuts across empty velvet trays in your restoration studio. Elena kicks the door shut behind her, holding a crisp legal envelope like it’s venomous.',
    'ch02_02', { backgroundId: 'bg_restoration_studio', musicId: 'mus_investigation' }),
  dlg('ch02_02', 'chr_elena', 'angry',
    'The board just handed me an ultimatum. They know the camera used your curator PIN. Sign a quiet NDA admitting “negligence” by tonight… or they leak your name to the Paris press.',
    'ch02_03'),
  dlg('ch02_03', 'protagonist', 'angry',
    'They’re trying to buy my silence before anyone asks how a thief got my PIN!',
    'ch02_studio_choice'),

  chc('ch02_studio_choice', 'Your reputation is on the chopping block. What’s your move?', [
    {
      id: 'ch02_studio_check_log',
      text: 'Dig into Elena’s unlisted courier log right now.',
      effects: { stats: [{ characterId: 'chr_elena', trust: 10 }], addClueIds: ['C06'], setMemoryFlags: ['flag.friend.checked_with_elena'] },
      nextNodeId: 'ch02_studio_r1',
    },
    {
      id: 'ch02_studio_press',
      text: 'Refuse the NDA — stand up publicly for our studio.',
      effects: { stats: [{ characterId: 'chr_elena', trust: 7 }], setMemoryFlags: ['flag.career.protected_team'] },
      nextNodeId: 'ch02_studio_r2',
    },
    {
      id: 'ch02_studio_solo',
      text: 'Keep Elena out of the blast radius and fight alone.',
      effects: { stats: [{ characterId: 'chr_elena', trust: -3 }], setMemoryFlags: ['flag.career.went_solo'] },
      nextNodeId: 'ch02_studio_r3',
    },
  ]),
  dlg('ch02_studio_r1', 'chr_elena', 'happy',
    'Goldmine. Two nights ago someone signed a back-door delivery under an old Vance family alias. Someone wanted that necklace swapped before the gala even began.',
    'ch02_04'),
  dlg('ch02_studio_r2', 'chr_elena', 'happy',
    'God, I love you when you stop playing polite. Paris doesn’t deserve a coward — let them try to bury us.',
    'ch02_04'),
  dlg('ch02_studio_r3', 'chr_elena', 'sad',
    'You always think shutting me out protects me. It doesn’t. It just makes the hallway colder.',
    'ch02_04'),

  // Confronting Daniel — The Emotional Break
  dlg('ch02_04', null, null,
    'At noon, rain hammers the closed café. Daniel isn’t smiling anymore. He sets a battered brass key between two untouched mugs.',
    'ch02_05', { backgroundId: 'bg_harbor_cafe', musicId: 'mus_romance' }),
  dlg('ch02_05', 'chr_daniel', 'sad',
    'Your mom wrote your backup passcode on the kitchen calendar the night you moved to Paris. I only unlocked the service door because I spotted a stranger wearing a midnight ribbon near the vault.',
    'ch02_06'),
  dlg('ch02_06', 'protagonist', 'angry',
    'And the tax receipt in your pocket? How long were you going to play quiet martyr behind my back, Daniel?',
    'ch02_07'),
  dlg('ch02_07', 'chr_daniel', 'sad',
    'Since the morning I watched you pack that suitcase with stars in your eyes. I couldn’t bear watching you trade Paris for a debt nobody ever asked you to carry.',
    'ch02_08'),
  dlg('ch02_08', 'chr_daniel', 'blush',
    'Call me foolish. Call me jealous. Maybe I just knew… if I made your leaving effortless, I’d never have to prove I wasn’t enough to make you stay.',
    'ch02_daniel_line'),

  chc('ch02_daniel_line', 'His guard is shattered. What do you give him back?', [
    {
      id: 'ch02_daniel_sweet',
      text: 'Hold his hand — you never had to carry this alone.',
      lineType: 'sweet',
      effects: { stats: [{ characterId: 'chr_daniel', romance: 10, trust: 10 }], setMemoryFlags: ['flag.ch02.forgave_daniel'] },
      nextNodeId: 'ch02_daniel_r1',
    },
    {
      id: 'ch02_daniel_bold',
      text: 'Then stop letting me go — ask me right now.',
      lineType: 'bold',
      effects: { stats: [{ characterId: 'chr_daniel', romance: 13, trust: 6 }], setMemoryFlags: ['flag.ch02.bold_daniel'] },
      nextNodeId: 'ch02_daniel_r2',
    },
    {
      id: 'ch02_daniel_angry',
      text: 'I don’t want a savior, Daniel. I want an equal.',
      lineType: 'mysterious',
      effects: { stats: [{ characterId: 'chr_daniel', romance: 3, trust: 9 }], setMemoryFlags: ['flag.ch02.boundary_daniel', 'flag.family.set_boundary'] },
      nextNodeId: 'ch02_daniel_r3',
    },
  ]),
  dlg('ch02_daniel_r1', 'chr_daniel', 'blush',
    'He presses his thumb softly over your knuckles. “God, I missed you so much it actually hurt.”',
    'ch02_09'),
  dlg('ch02_daniel_r2', 'chr_daniel', 'happy',
    'He lets out a breathless laugh, inches closer. “Stay in my life, {name}. Wherever your map points — save me a seat.”',
    'ch02_09'),
  dlg('ch02_daniel_r3', 'chr_daniel', 'neutral',
    'Fair hit. From tonight on, no quiet rescues. Just the messy, honest truth — face to face.',
    'ch02_09'),

  // Confronting Julian — Electric Conservatory Confession
  dlg('ch02_09', null, null,
    'Moonlight turns the glass conservatory silver and indigo. White roses tremble near the terrace rails as Julian sets the velvet box straight into your hands.',
    'ch02_10', { backgroundId: 'bg_estate_conservatory', musicId: 'mus_title' }),
  dlg('ch02_10', 'chr_julian', 'neutral',
    'Go ahead. Open it before your imagination finishes convicting me.',
    'ch02_11'),
  dlg('ch02_11', null, null,
    'Inside lies a crisp jeweler’s blueprint bearing Julian’s own signature — proving the Moonlight Locket stolen under glass wasn’t your grandmother’s original.',
    'ch02_12', { effects: { addClueIds: ['C05'] } }),
  dlg('ch02_12', 'chr_julian', 'sad',
    'It was a decoy. My late father traded away the real sapphire ten years ago to cover a ruinous bet. If the scandal broke, my sister loses her trust — and your grandmother’s name gets dragged into court.',
    'ch02_13'),
  dlg('ch02_13', 'protagonist', 'angry',
    'So you spun a fairy tale for an entire gallery and let me take the blame when someone stole your fake?!',
    'ch02_14'),
  dlg('ch02_14', 'chr_julian', 'sad',
    'I’ve spent two years buying back clues to return the real locket quietly. I slipped into that corridor to swap the box before anyone realized it had already been targeted.',
    'ch02_15'),
  dlg('ch02_15', 'chr_julian', 'blush',
    'Then you looked up at the clasp with those stubborn eyes — and for the first time in my life, protecting my family name felt smaller than losing your respect.',
    'ch02_julian_line'),

  chc('ch02_julian_line', 'He steps closer under the roses, waiting for your verdict.', [
    {
      id: 'ch02_julian_sweet',
      text: 'You’ve been paying for your father’s ghosts alone.',
      lineType: 'sweet',
      effects: { stats: [{ characterId: 'chr_julian', romance: 10, trust: 10 }], setMemoryFlags: ['flag.ch02.forgave_julian'] },
      nextNodeId: 'ch02_julian_r1',
    },
    {
      id: 'ch02_julian_bold',
      text: 'Stop guarding the door — let me in as your partner.',
      lineType: 'bold',
      effects: { stats: [{ characterId: 'chr_julian', romance: 13, trust: 8 }], setMemoryFlags: ['flag.ch02.bold_julian'] },
      nextNodeId: 'ch02_julian_r2',
    },
    {
      id: 'ch02_julian_mysterious',
      text: 'Nice speech. Now tell me what you STILL left out.',
      lineType: 'mysterious',
      effects: { stats: [{ characterId: 'chr_julian', romance: 5, trust: 8 }], setMemoryFlags: ['flag.ch02.guarded_julian'] },
      nextNodeId: 'ch02_julian_r3',
    },
  ]),
  dlg('ch02_julian_r1', 'chr_julian', 'blush',
    'His fingers hover near your cheek, barely daring to touch. “Don’t make me fall for you while everything is still on fire.”',
    'ch02_16'),
  dlg('ch02_julian_r2', 'chr_julian', 'happy',
    'A rare, disarming smile breaks across his face. “God help anyone who tries to cross us now.”',
    'ch02_16'),
  dlg('ch02_julian_r3', 'chr_julian', 'neutral',
    'Impossibly sharp. Alright — meet me on the balcony at midnight, and I’ll hand over the last page of my father’s ledger.',
    'ch02_16'),

  // Family Reckoning & Chapter 2 Double-Twist Cliffhanger
  dlg('ch02_16', null, null,
    'Back at your workbench beneath the brass lamp, your mom’s voice cracks softly over speakerphone: “I hid the foreclosure because I was terrified you’d stay small for me.”',
    'ch02_family_choice', { backgroundId: 'bg_restoration_studio', musicId: 'mus_suspense' }),

  chc('ch02_family_choice', 'How do you answer the woman who raised you?', [
    {
      id: 'ch02_family_keep',
      text: 'We save the house together — I’m not running away.',
      effects: { stats: [{ characterId: 'chr_daniel', trust: 6 }], addClueIds: ['C08'], setMemoryFlags: ['flag.family.saved_home'] },
      nextNodeId: 'ch02_family_r1',
    },
    {
      id: 'ch02_family_honest',
      text: 'No more secrets between us — we rebuild cleanly.',
      effects: { stats: [{ characterId: 'chr_elena', trust: 5 }, { characterId: 'chr_julian', trust: 5 }], addClueIds: ['C08'], setMemoryFlags: ['flag.family.honest_mom'] },
      nextNodeId: 'ch02_family_r2',
    },
  ]),
  dlg('ch02_family_r1', 'protagonist', 'happy',
    'Beneath her keepsake ribbon slips a yellowed card: “If the sapphire ever wakes, protect the third name.”',
    'ch02_17'),
  dlg('ch02_family_r2', 'protagonist', 'neutral',
    'Inside her keepsake box waits a torn note: “If the sapphire ever wakes, protect the third name.”',
    'ch02_17'),
  dlg('ch02_17', null, null,
    'You click Julian’s replica hinge open beneath your magnifier — and your breath stops. Etched into the raw gold are four tiny digits and two sets of initials: “1998 — E.B. & C.V.”',
    'ch02_18', { effects: { addClueIds: ['C07'] } }),
  dlg('ch02_18', null, null,
    'Something heavy drops through your studio mail slot. A velvet pouch holding the REAL royal sapphire — and a burner phone humming with a single audio file.',
    'ch02_19'),
  dlg('ch02_19', null, null,
    'Your grandmother’s unmistakably soft voice crackles through the speaker: “Don’t trust the Vance heir. Don’t trust the boy from the harbor. Come alone to the balcony at midnight.”  —  End of Chapter 2.',
    'ch02_end'),
  chEnd('ch02_end', 'ch03'),
];

// ===========================================================================
// CHAPTER 3 — Midnight at Harborview (Season 1 Finale)
// ===========================================================================
const ch03Nodes = [
  dlg('ch03_01', null, null,
    'Salt wind lifts the lantern flames along the stone waterfront balcony. Midnight settles over the bay — and this time, you are not walking into anyone’s trap.',
    'ch03_elena_cb', { backgroundId: 'bg_balcony_finale', musicId: 'mus_suspense' }),
  br('ch03_elena_cb', [
    { when: [{ type: 'stat', characterId: 'chr_elena', stat: 'trust', op: 'gte', value: 55 }], nextNodeId: 'ch03_elena_strong' },
  ], 'ch03_elena_warm'),
  dlg('ch03_elena_strong', 'chr_elena', 'happy',
    'Security recordings are mirrored to my cloud, backup’s two steps behind this door, and I brought heels sharp enough to qualify as evidence. Show them who runs this room.',
    'ch03_02'),
  dlg('ch03_elena_warm', 'chr_elena', 'neutral',
    'Whatever friction we had today, I’m still behind this glass door. Signal once if either of them pushes you too far.',
    'ch03_02'),

  dlg('ch03_02', null, null,
    'Daniel climbs the harbor stairs first, jacket dark with rain. Seconds later Julian steps through the French doors carrying the original 1998 gallery ledger.',
    'ch03_03'),
  dlg('ch03_03', 'protagonist', 'angry',
    'Before either of you speaks a single word — explain why a warning in my grandmother’s own voice just told me not to trust either of you.',
    'ch03_04'),
  dlg('ch03_04', 'chr_julian', 'neutral',
    'Because that recording was made in 1998 — before our families reconciled. My father didn’t steal the locket from your grandmother, {name}. They hid it together to protect someone else.',
    'ch03_05'),
  dlg('ch03_05', 'chr_daniel', 'sad',
    'And whoever sent you that threat last night knows both of us were trying to shield you from reopening that old wound.',
    'ch03_truth_cb'),

  br('ch03_truth_cb', [
    { when: [{ type: 'hasClue', clueId: 'C04' }, { type: 'hasClue', clueId: 'C06' }], nextNodeId: 'ch03_truth_full' },
  ], 'ch03_truth_std'),
  dlg('ch03_truth_full', 'protagonist', 'happy',
    'Daniel’s tax transfer, Elena’s unlisted courier log, and “1998 — E.B. & C.V.”… The board didn’t just frame me. Someone close to this gallery wanted all three of us turning on each other.',
    'ch03_verdict_choice', { musicId: 'mus_romance' }),
  dlg('ch03_truth_std', 'protagonist', 'neutral',
    'You both kept secrets out of loyalty, not malice. Still — from midnight on, nobody edits the truth out of my life again.',
    'ch03_verdict_choice', { musicId: 'mus_romance' }),

  // Moral Stakes Choice: What happens to the secret?
  chc('ch03_verdict_choice', 'You hold the real sapphire and the ledger. What do you do with 1998?', [
    {
      id: 'ch03_verdict_expose',
      text: 'Expose the whole ledger publicly — zero more lies.',
      effects: { stats: [{ characterId: 'chr_elena', trust: 8 }, { characterId: 'chr_julian', trust: 4 }], setMemoryFlags: ['flag.verdict.public'] },
      nextNodeId: 'ch03_verdict_r1',
    },
    {
      id: 'ch03_verdict_protect',
      text: 'Keep the truce quiet while we hunt the real culprit.',
      effects: { stats: [{ characterId: 'chr_daniel', trust: 6 }, { characterId: 'chr_julian', trust: 8 }], setMemoryFlags: ['flag.verdict.quiet'] },
      nextNodeId: 'ch03_verdict_r2',
    },
  ]),
  dlg('ch03_verdict_r1', 'chr_julian', 'happy',
    'Reckless, brilliant, unstoppable. Fine — if my family’s glass house cracks tonight, at least I’m standing beside someone who tells the truth.',
    'ch03_06'),
  dlg('ch03_verdict_r2', 'chr_daniel', 'happy',
    'Smart call. We protect the people we love first — and finish what 1998 started on our own terms.',
    'ch03_06'),

  // The Confessions
  dlg('ch03_06', null, null,
    'The wind softens across the water. Silence stretches between the lanterns — raw, quiet, completely unguarded.',
    'ch03_07'),
  dlg('ch03_07', 'chr_daniel', 'blush',
    'I’m not going to beg you to choose the safe harbor over the whole world. Just know… every door I ever kept unlocked in this town had your name written on it.',
    'ch03_08'),
  dlg('ch03_08', 'chr_julian', 'blush',
    'I never let anyone past the front gate before you, {name}. If you walk away tonight, I’ll survive — I just don’t think I’ll ever stop looking back at this balcony.',
    'ch03_future_choice'),

  // Career / Future Choice
  chc('ch03_future_choice', 'First — before choosing anyone else — choose your future.', [
    {
      id: 'ch03_future_paris',
      text: 'Take the Paris Lead Conservator chair.',
      effects: { stats: [{ characterId: 'chr_elena', trust: 6 }], setMemoryFlags: ['flag.career.paris_accepted'] },
      nextNodeId: 'ch03_09',
    },
    {
      id: 'ch03_future_harbor',
      text: 'Stay and reopen your family’s gallery in Harborview.',
      effects: { stats: [{ characterId: 'chr_daniel', trust: 5 }, { characterId: 'chr_julian', trust: 5 }], setMemoryFlags: ['flag.career.harbor_gallery'] },
      nextNodeId: 'ch03_09',
    },
    {
      id: 'ch03_future_both',
      text: 'Launch your own independent studio across both cities.',
      effects: { stats: [{ characterId: 'chr_elena', trust: 8 }], setMemoryFlags: ['flag.career.own_studio'] },
      nextNodeId: 'ch03_09',
    },
  ]),

  dlg('ch03_09', null, null,
    'The real Moonlight Locket warms inside your palm. Two men who broke their own rules for you. One fierce best friend behind the glass. Midnight strikes across the bay.',
    'ch03_heart'),

  chc('ch03_heart', 'When the clock hits twelve, who do you choose?', [
    {
      id: 'ch03_choose_daniel',
      text: 'Daniel — warm harbor lights, no more distance.',
      conditions: [{ type: 'stat', characterId: 'chr_daniel', stat: 'romance', op: 'gte', value: 30 }],
      nextNodeId: 'ch03_e1_a',
    },
    {
      id: 'ch03_choose_julian',
      text: 'Julian — gilded truth beyond the locked glass.',
      conditions: [{ type: 'stat', characterId: 'chr_julian', stat: 'romance', op: 'gte', value: 30 }],
      nextNodeId: 'ch03_e2_a',
    },
    {
      id: 'ch03_choose_self',
      text: 'Yourself — claim your horizon completely free.',
      nextNodeId: 'ch03_e3_a',
    },
    {
      id: 'ch03_choose_sapphire',
      text: 'True Pact — keep all three close for 1998.',
      conditions: [
        { type: 'stat', characterId: 'chr_daniel', stat: 'trust', op: 'gte', value: 42 },
        { type: 'stat', characterId: 'chr_julian', stat: 'trust', op: 'gte', value: 40 },
        { type: 'stat', characterId: 'chr_elena', stat: 'trust', op: 'gte', value: 55 },
      ],
      nextNodeId: 'ch03_e4_a',
    },
  ]),

  // Ending 1: Daniel
  dlg('ch03_e1_a', 'chr_daniel', 'happy',
    'You cross the terrace and tangle your fingers into his. His laugh breaks soft and breathless as he wraps both arms around you beneath the glowing harbor lanterns.',
    'ch03_e1_b', { musicId: 'mus_ending' }),
  dlg('ch03_e1_b', 'chr_daniel', 'blush',
    '“No more goodbyes on train platforms, {name}. Whatever comes after midnight, we face it together.”',
    'ch03_teaser_e1'),
  dlg('ch03_teaser_e1', null, null,
    'As Daniel kisses your forehead, the sapphire clasp pops open in your palm — revealing a tiny 1998 photograph of three women. One is your grandmother. One is Julian’s mother. The third wears a silver brooch identical to Elena’s family crest — beneath four words: “She wasn’t stolen. She ran.”  —  Season 1 Complete.',
    'ch03_end_e1'),
  storyEnd('ch03_end_e1', 'E1'),

  // Ending 2: Julian
  dlg('ch03_e2_a', 'chr_julian', 'blush',
    'You step straight into his space until the guarded heir forgets every practiced line. His thumb brushes softly beneath your jaw as his forehead rests against yours.',
    'ch03_e2_b', { musicId: 'mus_ending' }),
  dlg('ch03_e2_b', 'chr_julian', 'happy',
    '“You walked into a house built on secrets and made me want every morning in the sunlight. Stay with me into Season Two.”',
    'ch03_teaser_e2'),
  dlg('ch03_teaser_e2', null, null,
    'As Julian clasps the locket around your neck, a hidden spring snaps open — revealing a faded 1998 photograph of three women: your grandmother, Julian’s mother, and a stranger wearing Elena’s family crest. Beneath it reads: “She wasn’t stolen. She ran.”  —  Season 1 Complete.',
    'ch03_end_e2'),
  storyEnd('ch03_end_e2', 'E2'),

  // Ending 3: Choose Yourself
  dlg('ch03_e3_a', 'protagonist', 'happy',
    'You smile gently at both men — steady, unafraid, wholly your own. “I care about you both. Tonight, though, the person I’m choosing to love fiercely first… is me.”',
    'ch03_e3_b', { musicId: 'mus_ending' }),
  dlg('ch03_e3_b', 'chr_elena', 'happy',
    'Elena throws open the French doors grinning ear to ear, tossing her arm cleanly around your shoulders. “That’s my best friend. Look at that sky — every inch belongs to you.”',
    'ch03_teaser_e3'),
  dlg('ch03_teaser_e3', null, null,
    'Laughing beneath the gold lanterns, you tap the sapphire’s back seam — and the locket clicks open on a faded 1998 photograph of three women: your grandmother, Julian’s mother, and a woman wearing Elena’s own family crest. Scratched below: “She wasn’t stolen. She ran.”  —  Season 1 Complete.',
    'ch03_end_e3'),
  storyEnd('ch03_end_e3', 'E3'),

  // Ending 4: True Balance
  dlg('ch03_e4_a', 'protagonist', 'happy',
    'You hold the Moonlight Locket up to the bay. “Secrets almost tore us apart tonight — honesty put us in the same corner. Nobody gets left behind when we chase 1998.”',
    'ch03_e4_b', { musicId: 'mus_ending' }),
  dlg('ch03_e4_b', 'chr_julian', 'blush',
    'Daniel nods with a crooked grin beside you; Julian lets a rare, genuine smile break through. Elena steps out holding the courier log high — four allies forged under midnight glass.',
    'ch03_teaser_e4'),
  dlg('ch03_teaser_e4', null, null,
    'Right between all four of you, the clasp springs open — revealing a 1998 photograph of your grandmother, Julian’s mother, and a third woman wearing Elena’s family crest! Elena’s breath catches as you read four scratched words: “She wasn’t stolen. She ran.”  —  Season 1 Complete.',
    'ch03_end_e4'),
  storyEnd('ch03_end_e4', 'E4'),
];

const chapters = [
  {
    id: 'ch01',
    order: 1,
    titleKey: m('chapter.ch01.title', 'Chapter 1: The Night It Vanished'),
    summaryKey: m('chapter.ch01.summary', 'A charged reunion, a ruthless heirloom test, a blackout theft — and your own passcode on the vault camera.'),
    entryNodeId: 'ch01_01',
    nodes: ch01Nodes,
  },
  {
    id: 'ch02',
    order: 2,
    titleKey: m('chapter.ch02.title', 'Chapter 2: Secrets Beneath Glass'),
    summaryKey: m('chapter.ch02.summary', 'An NDA trap, two raw confessions, the hidden “1998” hinge mark — and a warning in your grandmother’s voice.'),
    entryNodeId: 'ch02_01',
    nodes: ch02Nodes,
  },
  {
    id: 'ch03',
    order: 3,
    titleKey: m('chapter.ch03.title', 'Chapter 3: Midnight at Harborview'),
    summaryKey: m('chapter.ch03.summary', 'Season 1 Finale. Turn the tables on 1998, claim your future, choose your heart — and uncover the third woman.'),
    entryNodeId: 'ch03_01',
    nodes: ch03Nodes,
  },
];

const deductions = [
  {
    id: 'D1',
    chapterId: 'ch01',
    titleKey: m('deduction.d1.title', 'The Hallway Trap'),
    questionKey: m('deduction.d1.question', 'What proves Daniel entered the corridor chasing someone else?'),
    conclusionKey: m('deduction.d1.conclusion', 'Daniel used his spare workshop key to pursue whoever left the torn midnight silk ribbon at the glass case.'),
    pairs: [['C01', 'C02']],
    flag: 'flag.board.d1_solved',
    required: false,
  },
  {
    id: 'D2',
    chapterId: 'ch02',
    titleKey: m('deduction.d2.title', 'The 1998 Secret'),
    questionKey: m('deduction.d2.question', 'What proves the stolen locket hides a decades-old pact?'),
    conclusionKey: m('deduction.d2.conclusion', 'Julian commissioned a decoy, yet the hidden “1998 — E.B. & C.V.” mark predates his entire plan.'),
    pairs: [['C05', 'C07']],
    flag: 'flag.board.d2_solved',
    required: false,
  },
];

const outfits = [
  {
    id: 'outfit_emerald_gala',
    nameKey: m('outfit.emerald_gala.name', 'Emerald Silk Gala'),
    descriptionKey: m('outfit.emerald_gala.description', 'Forest-emerald silk wrap and tailored blazer with antique gold jewelry.'),
    assetId: 'maya_neutral',
    source: 'starting',
    triggerNodeId: null,
  },
];

const endings = [
  { id: 'E1', nameKey: m('ui.ending.e1.name', 'Harbor Lights'), summaryKey: m('ui.ending.e1.summary', 'You chose Daniel — turning years of aching loyalty into a fearless, warm love beneath the harbor lanterns.') },
  { id: 'E2', nameKey: m('ui.ending.e2.name', 'Gilded Truth'), summaryKey: m('ui.ending.e2.summary', 'You chose Julian — breaking through locked glass into a sharp, tender partnership built on honesty.') },
  { id: 'E3', nameKey: m('ui.ending.e3.name', 'Her Own Horizon'), summaryKey: m('ui.ending.e3.summary', 'You chose yourself — fierce, free, and ready to write Season Two completely on your own terms.') },
  { id: 'E4', nameKey: m('ui.ending.e4.name', 'Written in Sapphire'), summaryKey: m('ui.ending.e4.summary', 'True Season 1 Ending. You united Daniel, Julian, and Elena to solve the shocking 1998 photograph together.') },
];

const bonus = {
  schemaVersion: '1.0.0',
  rewards: [
    {
      id: 'bonus_scene_after_hours',
      kind: 'scene',
      nameKey: m('bonus.scene.name', 'After Hours: Two Unsent Notes'),
      descriptionKey: m('bonus.scene.description', 'Read the private notes Daniel and Julian wrote the night before the gala — and never had the nerve to send.'),
    },
  ],
  scene: {
    bodyKeys: [
      m('bonus.scene.p1', 'Daniel’s creased café napkin: “If you want to go back to Paris, I’ll drive you to the station myself. Just don’t ask me to stop wishing you’d stay for breakfast.”'),
      m('bonus.scene.p2', 'Julian’s crisp fountain-pen card: “I spent six months crafting a flawless replica to fool a room full of experts — and one conversation with you undid all of it.”'),
      m('bonus.scene.p3', 'Season 2 Teaser: Elena hasn’t seen that silver brooch since she was six years old. She doesn’t know her own family’s crest is locked inside 1998… yet.'),
    ],
  },
};

const timed = { schemaVersion: '1.0.0', choices: {} };

const uiStrings = {
  'ui.title': 'Pick Your Love Lines',
  'ui.tagline': 'Season 1  •  The Stolen Necklace',
  'ui.title_footer': 'Three chapters  •  Four endings  •  Your heart, your life',
  'ui.continue': 'Continue Story',
  'ui.new_game': 'New Game',
  'ui.start': 'Begin Season 1',
  'ui.save_profile': 'Save Name',
  'ui.back': 'Back',
  'ui.resume': 'Resume',
  'ui.cancel': 'Cancel',
  'ui.confirm': 'Confirm',
  'ui.quit': 'Quit',
  'ui.settings': 'Settings',
  'ui.credits': 'Credits',
  'ui.menu_button': 'Menu',
  'ui.open_board': 'Evidence Board',
  'ui.confirm_new_game': 'Start a new Season 1 playthrough? Current progress will reset while unlocked endings remain in your gallery.',
  'ui.tap_hint': 'Tap to reveal  •  Tap again to continue',

  'ui.menu.title': 'Journal & Menu',
  'ui.menu.resume': 'Return to Story',
  'ui.menu.case_file': 'Case File (Clues)',
  'ui.menu.board': 'Evidence Board',
  'ui.menu.bonds': 'Bonds & Hearts',
  'ui.menu.wardrobe': 'Protagonist',
  'ui.menu.chapter_map': 'Chapters & Replay',
  'ui.menu.love_lines': 'Love Lines Gallery',
  'ui.menu.endings': 'Season 1 Endings',
  'ui.menu.bonus': 'Bonus Epilogue',
  'ui.menu.settings': 'Settings',
  'ui.menu.save_title': 'Save & Title',

  'ui.toolbar.case_file': 'Clues',
  'ui.toolbar.board': 'Board',
  'ui.toolbar.bonds': 'Bonds',

  'ui.style.sweet': 'Sweet',
  'ui.style.bold': 'Bold',
  'ui.style.mysterious': 'Guarded',

  'ui.meter.romance': 'Romance',
  'ui.meter.trust': 'Trust',
  'ui.meter.platonic': 'Best Friend (Platonic Bond)',

  'ui.case_file.title': 'Case File',
  'ui.case_file.progress': 'Clues uncovered: {owned} / {total}',
  'ui.case_file.empty': 'No clues uncovered yet. Keep reading Chapter 1.',
  'ui.clue.critical': 'Key Clue',
  'ui.clue.optional': 'Secret',
  'ui.clue.source': 'Found at: {source}',

  'ui.bonds.title': 'Bonds & Hearts',
  'ui.bonds.note': 'Daniel and Julian are romance routes. Elena is your fierce best friend.',

  'ui.wardrobe.title': 'Heroine Profile',
  'ui.wardrobe.note': 'Customize your heroine’s name and preview her illustrated portrait.',
  'ui.wardrobe.locked': 'Locked',
  'ui.wardrobe.equipped': 'Active',
  'ui.wardrobe.equip': 'Select',

  'ui.board.title': 'Evidence Board',
  'ui.board.back_story': 'Return',
  'ui.board.intro': 'Tap a slot, then tap a matching clue below to connect the truth.',
  'ui.board.required_note': 'Bonus deductions — solving both reveals deeper insight into 1998.',
  'ui.board.owned_clues': 'Your Clues',
  'ui.board.pick_clue': 'Tap a slot first, then tap a clue below.',
  'ui.board.select_first': 'Select an empty slot above first.',
  'ui.board.slot_label': 'Clue {n}',
  'ui.board.slot_empty': '(empty)',
  'ui.board.check': 'Connect',
  'ui.board.clear': 'Clear',
  'ui.board.hint': 'Hint',
  'ui.board.hint_text': 'Inspect clues discovered in Chapter {chapter}.',
  'ui.board.solved': 'Solved',
  'ui.board.unsolved': 'Open',
  'ui.board.read_only': 'Recorded in your case file.',
  'ui.board.wrong': 'Those two clues don’t connect directly yet. Try another pair.',

  'ui.chapters.title': 'Season 1 Chapters',
  'ui.chapters.completed': 'Completed',
  'ui.chapters.current': 'Reading',
  'ui.chapters.locked': 'Locked',
  'ui.chapters.replay': 'Replay Chapter',
  'ui.chapters.resume': 'Continue Chapter',
  'ui.chapters.no_snapshot': 'Complete a chapter from the beginning to unlock replay.',
  'ui.chapters.replay_complete_title': 'Replay Finished',
  'ui.chapters.replay_complete': 'Replay complete. Your main Season 1 save remains intact.',

  'ui.love_lines.title': 'Love Lines Gallery',
  'ui.love_lines.empty': 'Pick Sweet, Bold, or Guarded romance lines to collect them here.',

  'ui.endings.title': 'Season 1 Endings',
  'ui.endings.progress': 'Endings unlocked: {found} / {total}',
  'ui.endings.locked': 'Locked Ending',
  'ui.endings.locked_desc': 'Replay choices in Chapters 1–3 to unlock a different ending.',

  'ui.ending.title': 'Season 1 Complete',
  'ui.ending.reached': 'YOUR SEASON 1 ENDING',
  'ui.result.card_title': 'YOUR LOVE LINES  •  SEASON 1',
  'ui.result.card_caption': 'Shareable Season 1 Keepsake Card',
  'ui.result.title.open_heart': 'Open Heart',
  'ui.result.blurb.open_heart': 'Warm, fearless honesty is your greatest superpower.',
  'ui.result.title.fearless_flame': 'Fearless Flame',
  'ui.result.blurb.fearless_flame': 'You speak your heart boldly and never flinch from sparks.',
  'ui.result.title.quiet_observer': 'Quiet Observer',
  'ui.result.blurb.quiet_observer': 'Sharp and guarded — you read between every single lie.',
  'ui.result.title.triple_threat': 'Balanced Heart',
  'ui.result.blurb.triple_threat': 'Warm, daring, and razor-sharp — impossible to pin down.',
  'ui.result.breakdown': 'Love Style',
  'ui.result.signature': 'Signature Line',
  'ui.result.no_signature': 'Your story is only beginning.',
  'ui.result.closest_bond': 'Closest Bond',
  'ui.result.ending': 'Ending',
  'ui.result.footer.offline': 'Pick Your Love Lines  •  Season 2 Coming Soon',
  'ui.result.share': 'Save Result Card',
  'ui.result.share_failed': 'Could not save result card.',
  'ui.result.saved': 'Saved card to {path} (summary copied)',
  'ui.result.share_summary': 'I finished Pick Your Love Lines Season 1! Ending: {ending} | Love Style: {style} (Sweet {sweet}, Bold {bold}, Guarded {mysterious}) — "{signature}"',
  'ui.result.gallery': 'Love Lines Gallery',
  'ui.result.chapters': 'Replay Season 1',
  'ui.result.title_button': 'Return to Title',

  'ui.life.header': 'Your Life After Season 1',
  'ui.life.love': 'Love',
  'ui.life.career': 'Career',
  'ui.life.family': 'Family',
  'ui.life.friendship': 'Friendship',
  'ui.life.love.e1': 'With Daniel beneath the harbor lights',
  'ui.life.love.e2': 'With Julian beyond locked glass',
  'ui.life.love.e3': 'Choosing yourself with an open horizon',
  'ui.life.love.e4': 'Uniting Daniel, Julian & Elena for 1998',
  'ui.life.career.paris': 'Accepted the Paris Lead Conservator chair',
  'ui.life.career.harbor': 'Reopening your family gallery in Harborview',
  'ui.life.career.own': 'Building an independent bi-city studio',
  'ui.life.family.saved': 'Fighting to save the family home together',
  'ui.life.family.honest': 'Rebuilding clean family honesty with no secrets',
  'ui.life.friendship.strong': 'Unbreakable duo with Elena by your side',
  'ui.life.friendship.growing': 'Rebuilding closer trust with Elena',

  'ui.bonus.title': 'Bonus Epilogue',
  'ui.bonus.note': 'All 3 chapters and all 4 endings are 100% playable with zero ads. Optional preview uses test-mode rewarded overlays only.',
  'ui.bonus.test_mode_note': 'TEST MODE — Google AdMob official test IDs only. No live ads served.',
  'ui.bonus.consent_status': 'Ad consent: {status}',
  'ui.bonus.consent': 'Ad Consent Preferences',
  'ui.bonus.consent_needed': 'Choose a consent preference before opening the optional test-mode preview.',
  'ui.bonus.ads_disabled': 'Optional ads are disabled. The full story remains playable.',
  'ui.bonus.locked': 'Optional',
  'ui.bonus.unlocked': 'Unlocked',
  'ui.bonus.read_scene': 'Read Bonus Scene',
  'ui.bonus.scene_back': 'Back to Bonus',
  'ui.bonus.watch_test_ad': 'Preview Test Rewarded Ad (5s)',
  'ui.bonus.equip_hint': 'Available in Heroine Profile',

  'ui.consent.title': 'Ad Privacy & Consent',
  'ui.consent.body': 'This build runs in test mode and sends zero data off your device. Optional rewarded ads only unlock bonus epilogue extras.',
  'ui.consent.personalized': 'Allow Personalized (Test Mode)',
  'ui.consent.non_personalized': 'Allow Non-Personalized (Test Mode)',
  'ui.consent.none': 'No Ads — Story Only',
  'ui.consent.status.unknown': 'Not yet chosen',
  'ui.consent.status.personalized': 'Personalized (test mode)',
  'ui.consent.status.non_personalized': 'Non-personalized (test mode)',
  'ui.consent.status.none': 'No ads',

  'ui.ad.title': 'Test-Mode Rewarded Preview',
  'ui.ad.body': 'Local preview using official Google AdMob test IDs. No network requests are made.',
  'ui.ad.id_label': 'Test unit: {unit}',
  'ui.ad.countdown': 'Reward ready in {seconds}s…',
  'ui.ad.ready': 'Preview complete! Tap Claim below.',
  'ui.ad.claim': 'Claim Bonus Scene',
  'ui.ad.cancel': 'Close',
  'ui.ad.reward_claimed': 'Bonus epilogue unlocked!',

  'ui.settings.title': 'Settings',
  'ui.settings.audio': 'Audio',
  'ui.settings.music': 'Music Volume',
  'ui.settings.sfx': 'Sound Effects',
  'ui.settings.reading': 'Reading & Typewriter',
  'ui.settings.text_speed': 'Typewriter Speed',
  'ui.settings.text_speed_label.slow': 'Slow',
  'ui.settings.text_speed_label.relaxed': 'Relaxed',
  'ui.settings.text_speed_label.medium': 'Medium',
  'ui.settings.text_speed_label.fast': 'Fast',
  'ui.settings.text_size': 'Text Size',
  'ui.text_size.small': 'Small',
  'ui.text_size.medium': 'Medium',
  'ui.text_size.large': 'Large',
  'ui.settings.auto_advance': 'Auto-Advance Dialogue',
  'ui.settings.gameplay': 'Gameplay',
  'ui.settings.timed_choices': 'Timed Choices (Optional)',
  'ui.settings.timer_seconds': 'Timer Duration',
  'ui.timer_option': '{seconds}s',
  'ui.settings.show_feedback': 'Show Heart & Trust Changes',
  'ui.settings.accessibility': 'Comfort & Accessibility',
  'ui.settings.reduce_motion': 'Reduce Transitions & Motion',
  'ui.settings.high_contrast': 'High Contrast Dialogue Panel',
  'ui.settings.haptics': 'Gentle Haptics',
  'ui.settings.language': 'Language',
  'ui.language.en': 'English',
  'ui.settings.ad_consent': 'Update Ad Consent',
  'ui.settings.edit_profile': 'Change Heroine Name',

  'ui.creator.title': 'Meet Your Heroine',
  'ui.creator.edit_title': 'Heroine Profile',
  'ui.creator.name': 'Your Name',
  'ui.creator.name_placeholder': 'Maya',
  'ui.creator.pronouns': 'Pronouns',
  'ui.pronoun.she': 'she / her',
  'ui.pronoun.he': 'he / him',
  'ui.pronoun.they': 'they / them',
  'ui.creator.hint': 'Illustrated adult heroine (Maya Bennett by default). Rename her anytime in Settings.',

  'ui.timer_remaining': '{seconds}s',
  'ui.timed_expired': 'Time slipped by…',

  'ui.toast.clue': 'Clue uncovered: {clue}',
  'ui.toast.outfit': 'Unlocked look: {outfit}',
  'ui.toast.board_solved': 'Deduction solved: {deduction}',
  'ui.toast.bonus': 'Bonus unlocked: {bonus}',
  'ui.toast.love_line': '{style} Love Line collected',
  'ui.toast.ad_consent_saved': 'Ad consent preference saved',

  'ui.credits.title': 'Credits',
  'ui.credits.body': 'Pick Your Love Lines — Season 1: The Stolen Necklace\nPackage: com.zaibitech.pickyourlovelines\n\nStory, UI & Systems: Original project work.\nIllustrations: Original semi-realistic illustrations generated exclusively for this game.\nTypography: Cormorant Garamond & Lora (SIL Open Font License 1.1).\nMusic & SFX: Original synthesized soundtrack.\nEngine: Godot 4.3 (MIT License).\n\nAds: Test mode only (official Google AdMob test IDs). Zero data leaves your device.',
};

for (const [k, v] of Object.entries(uiStrings)) m(k, v);

writeJson('story/story.json', {
  schemaVersion: '1.0.0',
  storyId: 'pick-your-love-lines',
  defaultLocale: 'en',
  startChapterId: 'ch01',
  characters,
  clues,
  chapters,
});
writeJson('story/locales/en.json', { locale: 'en', messages });
writeJson('story/deductions.json', { schemaVersion: '1.0.0', deductions });
writeJson('story/outfits.json', { schemaVersion: '1.0.0', outfits });
writeJson('story/endings.json', { schemaVersion: '1.0.0', endings });
writeJson('story/bonus.json', bonus);
writeJson('story/timed.json', timed);

console.log(`Generated upgraded Season 1: ${chapters.length} chapters, ${chapters.reduce((a, c) => a + c.nodes.length, 0)} nodes, ${clues.length} clues, ${endings.length} endings, ${Object.keys(messages).length} locale keys.`);
