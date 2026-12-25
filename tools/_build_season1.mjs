#!/usr/bin/env node
/**
 * Builds the rewritten Season 1 story data for "Pick Your Love Lines":
 *   - 3 strong, emotional chapters with cliffhangers + proper Season 1 ending point
 *   - Heroine (Maya, renameable) torn between Daniel (warm childhood friend)
 *     and Julian (mysterious heir), each hiding a secret tied to a stolen necklace
 *   - Best friend Elena (platonic friendship route) + Family & Career choices
 *   - 4 Season 1 endings: Daniel (E1), Julian (E2), Choose Yourself (E3), True Balance (E4)
 *   - All prose lives strictly in story/locales/en.json (schema-validated, zero raw prose in story.json)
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
  if (messages[key] !== undefined) {
    throw new Error(`Duplicate localization key: ${key}`);
  }
  messages[key] = value;
  return key;
};

// ---------- Characters ----------
const characters = [
  {
    id: 'chr_daniel',
    nameKey: m('char.daniel.name', 'Daniel Brooks'),
    roleKey: m('char.daniel.role', 'Childhood Friend & Harbor Café Owner'),
    bioKey: m('char.daniel.bio', 'Warm, steady, and quietly loyal. He stayed in Harborview when you left for the city — and knows more about your family’s past than he lets on.'),
    routeType: 'romance',
    startingMeters: { romance: 25, trust: 35 },
  },
  {
    id: 'chr_julian',
    nameKey: m('char.julian.name', 'Julian Vance'),
    roleKey: m('char.julian.role', 'Heir to the Vance Foundation'),
    bioKey: m('char.julian.bio', 'Guarded, poised, and devastatingly observant. Every answer he gives hides another secret behind the glass.'),
    routeType: 'romance',
    startingMeters: { romance: 20, trust: 25 },
  },
  {
    id: 'chr_elena',
    nameKey: m('char.elena.name', 'Elena Ortiz'),
    roleKey: m('char.elena.role', 'Best Friend & Assistant Curator'),
    bioKey: m('char.elena.bio', 'Your fierce confidante since college. She has your back in every gallery fight — and will tell you the truth even when it stings.'),
    routeType: 'platonic',
    startingMeters: { trust: 45 },
  },
];

// ---------- Clues ----------
const clues = [
  {
    id: 'C01',
    chapterId: 'ch01',
    kind: 'critical',
    titleKey: m('clue.c01.title', 'Bent Brass Key'),
    summaryKey: m('clue.c01.summary', 'An older brass service key dropped near the vault door — identical to the one dangling on Daniel’s workshop ring.'),
    sourceKey: m('clue.c01.source', 'Gallery Service Corridor'),
  },
  {
    id: 'C02',
    chapterId: 'ch01',
    kind: 'critical',
    titleKey: m('clue.c02.title', 'Torn Midnight Ribbon'),
    summaryKey: m('clue.c02.summary', 'A sliver of navy silk ribbon caught beneath the shattered glass clasp, threaded with silver wire.'),
    sourceKey: m('clue.c02.source', 'Moonlight Locket Display'),
  },
  {
    id: 'C03',
    chapterId: 'ch01',
    kind: 'critical',
    titleKey: m('clue.c03.title', 'Anonymous Warning'),
    summaryKey: m('clue.c03.summary', 'A message sent minutes after the blackout: “Stop looking, {name} — or you’ll lose the only family you have left.”'),
    sourceKey: m('clue.c03.source', 'Your Phone'),
  },
  {
    id: 'C04',
    chapterId: 'ch01',
    kind: 'optional',
    titleKey: m('clue.c04.title', 'Quiet Tax Receipt'),
    summaryKey: m('clue.c04.summary', 'A folded harbor-bank slip tucked inside Daniel’s jacket — three months of your mother’s overdue estate taxes paid in full.'),
    sourceKey: m('clue.c04.source', 'Harborfront Café'),
  },
  {
    id: 'C05',
    chapterId: 'ch02',
    kind: 'critical',
    titleKey: m('clue.c05.title', 'Replica Clasp Sketch'),
    summaryKey: m('clue.c05.summary', 'A jeweler’s blueprint bearing Julian’s signature. The Moonlight Locket on display tonight was a carefully commissioned decoy.'),
    sourceKey: m('clue.c05.source', 'Vance Estate Conservatory'),
  },
  {
    id: 'C06',
    chapterId: 'ch02',
    kind: 'optional',
    titleKey: m('clue.c06.title', 'Unlisted Courier Log'),
    summaryKey: m('clue.c06.summary', 'Elena’s back-door sign-in sheet lists an off-hours courier carrying a velvet box under an old Vance family alias.'),
    sourceKey: m('clue.c06.source', 'Restoration Studio'),
  },
  {
    id: 'C07',
    chapterId: 'ch02',
    kind: 'critical',
    titleKey: m('clue.c07.title', 'Scratched Date “1998”'),
    summaryKey: m('clue.c07.summary', 'Microscopic digits etched inside the decoy’s hidden hinge — older than the gallery itself, and older than Julian’s commission.'),
    sourceKey: m('clue.c07.source', 'Restoration Magnifier'),
  },
  {
    id: 'C08',
    chapterId: 'ch02',
    kind: 'optional',
    titleKey: m('clue.c08.title', 'Grandmother’s Torn Letter'),
    summaryKey: m('clue.c08.summary', 'Half a letter folded inside an old velvet box: “We swore never to let the second daughter pay for our mistake.”'),
    sourceKey: m('clue.c08.source', 'Mother’s Keepsake Box'),
  },
];

// ---------- Helpers to define nodes cleanly ----------
const dlg = (id, speakerId, expressionId, text, nextNodeId, extras = {}) => {
  const node = {
    id,
    type: 'dialogue',
    textKey: m(`line.${id}`, text),
    nextNodeId,
  };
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
      const out = {
        id: c.id,
        textKey: m(`choice.${c.id}`, c.text),
        nextNodeId: c.nextNodeId,
      };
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

const br = (id, branches, defaultNextNodeId) => ({
  id,
  type: 'branch',
  branches,
  defaultNextNodeId,
});

const chEnd = (id, nextChapterId) => ({
  id,
  type: 'end',
  nextChapterId,
});

const storyEnd = (id, endingId) => ({
  id,
  type: 'end',
  endingId,
});

// ===========================================================================
// CHAPTER 1 — The Night It Vanished
// ===========================================================================
const ch01Nodes = [
  dlg('ch01_01', null, null,
    'Rain taps softly against the harbor glass as evening settles over Harborview. Three years away, and the salt air still knows your name.',
    'ch01_02', { backgroundId: 'bg_harbor_cafe', musicId: 'mus_romance' }),
  dlg('ch01_02', 'chr_daniel', 'happy',
    'I knew it was you before the bell finished ringing. Nobody else pauses on the third step just to look at the boats.',
    'ch01_03'),
  dlg('ch01_03', 'protagonist', 'happy',
    'Daniel. You haven’t changed a bit — except maybe you finally stopped burning the espresso.',
    'ch01_04'),
  dlg('ch01_04', 'chr_daniel', 'blush',
    'Hey, that happened twice. Three times, tops. Anyway… chamomile, half a spoon of honey. I figured you’d be running on nerves before the gala.',
    'ch01_05'),
  dlg('ch01_05', null, null,
    'Warm steam rises between you. When he reaches over to steady your mug, a brass key slips partway from his coat pocket — and a folded bank slip peeks out beside it.',
    'ch01_cafe_choice'),
  chc('ch01_cafe_choice', 'How do you greet him after three years?', [
    {
      id: 'ch01_cafe_sweet',
      text: 'You really never forgot how I take my tea.',
      lineType: 'sweet',
      effects: {
        stats: [{ characterId: 'chr_daniel', romance: 4, trust: 4 }],
        setMemoryFlags: ['flag.ch01.daniel_sweet'],
      },
      nextNodeId: 'ch01_cafe_r_sweet',
    },
    {
      id: 'ch01_cafe_bold',
      text: 'I missed you more than I let myself admit.',
      lineType: 'bold',
      effects: {
        stats: [{ characterId: 'chr_daniel', romance: 6, trust: 2 }],
        setMemoryFlags: ['flag.ch01.daniel_bold'],
      },
      nextNodeId: 'ch01_cafe_r_bold',
    },
    {
      id: 'ch01_cafe_receipt',
      text: 'Wait — is that my mother’s estate bank slip?',
      effects: {
        stats: [{ characterId: 'chr_daniel', trust: 2 }],
        addClueIds: ['C04'],
        setMemoryFlags: ['flag.ch01.saw_receipt', 'flag.family.noticed_debt'],
      },
      nextNodeId: 'ch01_cafe_r_receipt',
    },
  ]),
  dlg('ch01_cafe_r_sweet', 'chr_daniel', 'blush',
    'Some things stay easy to remember, {name}. Even when the distance tries to make them complicated.',
    'ch01_07'),
  dlg('ch01_cafe_r_bold', 'chr_daniel', 'happy',
    'Careful, saying lines like that out loud. I might stop pretending I wasn’t counting down the days until your train got in.',
    'ch01_07'),
  dlg('ch01_cafe_r_receipt', 'chr_daniel', 'sad',
    'Please don’t ask me about that tonight. Your mom needed breathing room so you wouldn’t have to turn down your fellowship. Promise me you’ll just shine at the gallery?',
    'ch01_07'),

  // Transition to Aurelia Gallery Exterior & Elena
  dlg('ch01_07', null, null,
    'An hour later, lanterns bloom gold along the wet cobblestones outside Aurelia Gallery. Elena is waiting under the stone arch with two umbrellas and a fierce grin.',
    'ch01_08', { backgroundId: 'bg_gallery_exterior', musicId: 'mus_gala' }),
  dlg('ch01_08', 'chr_elena', 'happy',
    'Look at you! Half the board in Paris is watching tonight’s restoration unveiling. Tell me you’re ready to make them beg you to take the Lead Conservator chair.',
    'ch01_09'),
  dlg('ch01_09', 'protagonist', 'neutral',
    'Elena, I wouldn’t even be standing here without your notes. If tonight goes right… both our names should be on that grant.',
    'ch01_10'),
  dlg('ch01_10', 'chr_elena', 'blush',
    'Stop before I ruin my mascara on the front steps. Seriously, though — the Vance Foundation heir is already inside. Everyone says he’s ice.',
    'ch01_career_choice'),
  chc('ch01_career_choice', 'Your dream fellowship is watching tonight.', [
    {
      id: 'ch01_career_shared',
      text: 'I’ll share the spotlight with Elena — we built this.',
      effects: {
        stats: [{ characterId: 'chr_elena', trust: 10 }],
        setMemoryFlags: ['flag.career.shared_credit', 'flag.friend.backed_elena'],
      },
      nextNodeId: 'ch01_career_r1',
    },
    {
      id: 'ch01_career_bold',
      text: 'I’ll lead the pitch myself and win the Paris chair.',
      effects: {
        stats: [{ characterId: 'chr_elena', trust: -2 }],
        setMemoryFlags: ['flag.career.fellowship_bold'],
      },
      nextNodeId: 'ch01_career_r2',
    },
    {
      id: 'ch01_career_home',
      text: 'I’m focused on honoring my grandmother first.',
      effects: {
        stats: [{ characterId: 'chr_elena', trust: 6 }],
        setMemoryFlags: ['flag.family.honored_gran'],
      },
      nextNodeId: 'ch01_career_r3',
    },
  ]),
  dlg('ch01_career_r1', 'chr_elena', 'happy',
    'That right there is why I’d walk through fire for you. Now let’s go steal the room before anyone else steals our wine.',
    'ch01_12'),
  dlg('ch01_career_r2', 'chr_elena', 'neutral',
    'Good. Be fearless, {name}. Just remember I’m standing behind you — not three miles out of sight.',
    'ch01_12'),
  dlg('ch01_career_r3', 'chr_elena', 'happy',
    'Your grandmother would be so proud of how steady your heart is. Come on — the Moonlight Locket is waiting.',
    'ch01_12'),

  // Inside the Grand Gallery & Meeting Julian
  dlg('ch01_12', null, null,
    'Inside, crystal light pools across dark marble. At the center of the hall rests your grandmother’s pride: the Moonlight Locket, sapphire glowing like midnight water beneath glass.',
    'ch01_13', { backgroundId: 'bg_grand_gallery', musicId: 'mus_title' }),
  dlg('ch01_13', null, null,
    'A low voice cuts smoothly through the hush behind your shoulder.',
    'ch01_14'),
  dlg('ch01_14', 'chr_julian', 'neutral',
    'Most people only see the sapphire. You’re looking straight at the hinge pin.',
    'ch01_15'),
  dlg('ch01_15', 'protagonist', 'neutral',
    'Mr. Vance. When you’ve spent three years fixing other people’s heirlooms, you learn the clasps tell the truest stories.',
    'ch01_16'),
  dlg('ch01_16', 'chr_julian', 'happy',
    'Then I hope you’re ready to hear what this one has been hiding. Fair warning — my family rarely tells the truth cleanly.',
    'ch01_julian_choice'),
  chc('ch01_julian_choice', 'How do you answer the mysterious heir?', [
    {
      id: 'ch01_julian_mysterious',
      text: 'I’m not afraid of what’s hidden behind polite smiles.',
      lineType: 'mysterious',
      effects: {
        stats: [{ characterId: 'chr_julian', romance: 4, trust: 5 }],
        setMemoryFlags: ['flag.ch01.julian_myst'],
      },
      nextNodeId: 'ch01_julian_r1',
    },
    {
      id: 'ch01_julian_bold',
      text: 'Then stop speaking in riddles and tell me directly.',
      lineType: 'bold',
      effects: {
        stats: [{ characterId: 'chr_julian', romance: 6, trust: 2 }],
        setMemoryFlags: ['flag.ch01.julian_bold'],
      },
      nextNodeId: 'ch01_julian_r2',
    },
    {
      id: 'ch01_julian_sweet',
      text: 'Maybe you just haven’t met someone you can trust yet.',
      lineType: 'sweet',
      effects: {
        stats: [{ characterId: 'chr_julian', romance: 4, trust: 4 }],
        setMemoryFlags: ['flag.ch01.julian_sweet'],
      },
      nextNodeId: 'ch01_julian_r3',
    },
  ]),
  dlg('ch01_julian_r1', 'chr_julian', 'blush',
    'Interesting. I braced myself for flattery or suspicion — not someone who sees straight through the glass.',
    'ch01_18'),
  dlg('ch01_julian_r2', 'chr_julian', 'happy',
    'Point taken, {name}. You’re refreshingly dangerous for a room full of donors.',
    'ch01_18'),
  dlg('ch01_julian_r3', 'chr_julian', 'sad',
    'Trust is expensive in my house. Keep looking at me like that and I might forget why I kept my walls up.',
    'ch01_18'),

  // Family phone message + The Blackout & Theft
  dlg('ch01_18', null, null,
    'Your phone buzzes quietly in your clutch. It’s from your mom: “Thinking of your grandmother tonight. I haven’t signed the house papers yet. Call me when you’re free, sweetheart.”',
    'ch01_19'),
  dlg('ch01_19', 'protagonist', 'sad',
    'The house papers…? She never told me things were that close to the edge.',
    'ch01_20'),
  dlg('ch01_20', null, null,
    'Before you can reply, every chandelier overhead snaps dead. Darkness swallows the hall in a single gasp.',
    'ch01_21', { musicId: 'mus_suspense' }),
  dlg('ch01_21', null, null,
    'A sharp metallic click rings out beside the marble plinth. Cold air rushes from the back corridor. When the emergency sconces flicker on ten seconds later — the glass case stands open and empty.',
    'ch01_22', { effects: { addClueIds: ['C02'] } }),
  dlg('ch01_22', 'chr_elena', 'angry',
    'The Moonlight Locket is gone! Nobody move — security is locking the front doors!',
    'ch01_23'),
  dlg('ch01_23', null, null,
    'You crouch beside the velvet plinth and pluck a torn midnight-blue silk ribbon caught beneath the latch. Then you spot the heavy archive door swinging silently shut down the service corridor.',
    'ch01_24', { backgroundId: 'bg_vault_corridor' }),
  dlg('ch01_24', null, null,
    'Down the dim hall, a bent brass key glints on the floorboards — unmistakably matching the ring Daniel carried an hour ago.',
    'ch01_25', { effects: { addClueIds: ['C01'] } }),
  dlg('ch01_25', 'chr_daniel', 'sad',
    '{name} — wait. I can explain what I’m doing back here. I swear I wasn’t—',
    'ch01_26'),
  dlg('ch01_26', null, null,
    'Footsteps echo behind you. Julian steps into the amber sconce light, calmly sliding a small black velvet jeweler’s box deep inside his wool overcoat pocket.',
    'ch01_27'),
  dlg('ch01_27', 'chr_julian', 'angry',
    'Stand down, Brooks. You have no idea what you almost walked into.',
    'ch01_28'),
  dlg('ch01_28', 'protagonist', 'angry',
    'Both of you — stop! You’re hiding something from me right after my grandmother’s necklace vanished!',
    'ch01_cliff_choice'),
  chc('ch01_cliff_choice', 'Who do you trust in this hallway right now?', [
    {
      id: 'ch01_cliff_daniel',
      text: 'I grew up with Daniel. Let him speak first.',
      effects: {
        stats: [
          { characterId: 'chr_daniel', romance: 4, trust: 8 },
          { characterId: 'chr_julian', trust: -2 },
        ],
        setMemoryFlags: ['flag.ch01.sided_daniel'],
      },
      nextNodeId: 'ch01_cliff_r1',
    },
    {
      id: 'ch01_cliff_julian',
      text: 'Julian, empty your coat pocket — tell me the truth.',
      effects: {
        stats: [
          { characterId: 'chr_julian', romance: 4, trust: 8 },
          { characterId: 'chr_daniel', trust: -2 },
        ],
        setMemoryFlags: ['flag.ch01.sided_julian'],
      },
      nextNodeId: 'ch01_cliff_r2',
    },
    {
      id: 'ch01_cliff_self',
      text: 'Neither of you gets to lie to me. Step aside.',
      effects: {
        stats: [
          { characterId: 'chr_elena', trust: 6 },
          { characterId: 'chr_daniel', trust: 3 },
          { characterId: 'chr_julian', trust: 3 },
        ],
        setMemoryFlags: ['flag.ch01.sided_self'],
      },
      nextNodeId: 'ch01_cliff_r3',
    },
  ]),
  dlg('ch01_cliff_r1', 'chr_daniel', 'sad',
    'Thank you… just give me until morning. I’ll tell you everything I kept off your shoulders.',
    'ch01_29_end'),
  dlg('ch01_cliff_r2', 'chr_julian', 'sad',
    'Not here. Not with security listening. Meet me at the conservatory tomorrow — and I’ll put every card on the table.',
    'ch01_29_end'),
  dlg('ch01_cliff_r3', 'protagonist', 'angry',
    'I’m finding that necklace myself. And neither of you is keeping me in the dark anymore.',
    'ch01_29_end'),
  dlg('ch01_29_end', null, null,
    'Before either man can answer, your phone vibrates hard in your palm. An unknown number glows on the dark screen.',
    'ch01_30', { effects: { addClueIds: ['C03'] } }),
  dlg('ch01_30', null, null,
    '“Stop looking, {name} — or you’ll lose the only family you have left.”  —  End of Chapter 1.',
    'ch01_end'),
  chEnd('ch01_end', 'ch02'),
];

// ===========================================================================
// CHAPTER 2 — Secrets Beneath Glass
// ===========================================================================
const ch02Nodes = [
  dlg('ch02_01', null, null,
    'Morning light filters weakly through the tall windows of your restoration studio. Velvet trays sit empty across your desk — and Elena is already pacing with two iced coffees.',
    'ch02_02', { backgroundId: 'bg_restoration_studio', musicId: 'mus_investigation' }),
  dlg('ch02_02', 'chr_elena', 'angry',
    'The press already called twice. Paris wants to know if the estate theft ruins your fellowship showcase. Tell me you slept at least an hour?',
    'ch02_03'),
  dlg('ch02_03', 'protagonist', 'sad',
    'Not a wink. Every time I closed my eyes, I saw that message — and both Daniel and Julian hiding in the dark.',
    'ch02_studio_choice'),
  chc('ch02_studio_choice', 'How do you handle the press and the courier log?', [
    {
      id: 'ch02_studio_check_log',
      text: 'Check Elena’s unlisted courier log with her.',
      effects: {
        stats: [{ characterId: 'chr_elena', trust: 8 }],
        addClueIds: ['C06'],
        setMemoryFlags: ['flag.friend.checked_with_elena'],
      },
      nextNodeId: 'ch02_studio_r1',
    },
    {
      id: 'ch02_studio_press',
      text: 'Issue a bold statement defending our restoration team.',
      effects: {
        stats: [{ characterId: 'chr_elena', trust: 6 }],
        setMemoryFlags: ['flag.career.protected_team'],
      },
      nextNodeId: 'ch02_studio_r2',
    },
    {
      id: 'ch02_studio_solo',
      text: 'I’ll handle the questions alone — stay out of the line of fire.',
      effects: {
        stats: [{ characterId: 'chr_elena', trust: -3 }],
        setMemoryFlags: ['flag.career.went_solo'],
      },
      nextNodeId: 'ch02_studio_r3',
    },
  ]),
  dlg('ch02_studio_r1', 'chr_elena', 'happy',
    'Look at this entry — someone signed in under an old Vance family alias two nights ago. I’m keeping a copy safe for you.',
    'ch02_05'),
  dlg('ch02_studio_r2', 'chr_elena', 'happy',
    'Bold and classy. Paris likes a conservator who doesn’t flinch when the chandeliers go out.',
    'ch02_05'),
  dlg('ch02_studio_r3', 'chr_elena', 'sad',
    'Don’t freeze me out, {name}. You don’t have to carry every piece of this by yourself.',
    'ch02_05'),

  // Confronting Daniel at Harbor Café
  dlg('ch02_05', null, null,
    'By noon, you find Daniel wiping down the empty espresso bar. The usual easy laugh is gone from his shoulders.',
    'ch02_06', { backgroundId: 'bg_harbor_cafe', musicId: 'mus_romance' }),
  dlg('ch02_06', 'chr_daniel', 'sad',
    'I didn’t sleep either. I dropped that key because I was chasing someone who slipped past the service lock with a midnight ribbon around their wrist.',
    'ch02_07'),
  dlg('ch02_07', 'protagonist', 'angry',
    'Why did you even HAVE a gallery service key, Daniel? And why didn’t you tell me you were helping my mom?',
    'ch02_08'),
  dlg('ch02_08', 'chr_daniel', 'sad',
    'Three years ago, when your Paris fellowship came through, your family owed back taxes on the house. I told your mom I’d fix the gallery’s woodwork for a spare key and keep an eye on the estate — so you could leave without looking back.',
    'ch02_09'),
  dlg('ch02_09', 'chr_daniel', 'blush',
    'I just… I hated the thought of you giving up your dream because of a debt nobody ever told you about. I wasn’t trying to keep secrets from you, {name}. I was trying to keep your sky wide open.',
    'ch02_daniel_line'),
  chc('ch02_daniel_line', 'What does your heart say to Daniel?', [
    {
      id: 'ch02_daniel_sweet',
      text: 'You always protected me… let me carry some of it too.',
      lineType: 'sweet',
      effects: {
        stats: [{ characterId: 'chr_daniel', romance: 10, trust: 10 }],
        setMemoryFlags: ['flag.ch02.forgave_daniel'],
      },
      nextNodeId: 'ch02_daniel_r1',
    },
    {
      id: 'ch02_daniel_bold',
      text: 'Next time, look me in the eye and ask me to stay.',
      lineType: 'bold',
      effects: {
        stats: [{ characterId: 'chr_daniel', romance: 12, trust: 6 }],
        setMemoryFlags: ['flag.ch02.bold_daniel'],
      },
      nextNodeId: 'ch02_daniel_r2',
    },
    {
      id: 'ch02_daniel_angry',
      text: 'I appreciate the sacrifice, but I decide my own life.',
      lineType: 'mysterious',
      effects: {
        stats: [{ characterId: 'chr_daniel', romance: 2, trust: 8 }],
        setMemoryFlags: ['flag.ch02.boundary_daniel', 'flag.family.set_boundary'],
      },
      nextNodeId: 'ch02_daniel_r3',
    },
  ]),
  dlg('ch02_daniel_r1', 'chr_daniel', 'blush',
    'Hearing you say that feels like someone finally turned the harbor lights back on.',
    'ch02_11'),
  dlg('ch02_daniel_r2', 'chr_daniel', 'happy',
    'Careful — if I ask you to stay now, I’m not sure I’ll ever learn how to let you go again.',
    'ch02_11'),
  dlg('ch02_daniel_r3', 'chr_daniel', 'neutral',
    'You’re right. I owe you the whole truth from now on — no more quiet favors behind your back.',
    'ch02_11'),

  // Confronting Julian in the Estate Conservatory
  dlg('ch02_11', null, null,
    'Dusk spills indigo over the glass arches of the Vance conservatory. White roses climb beside lanterns where Julian waits with the black velvet box from the hallway.',
    'ch02_12', { backgroundId: 'bg_estate_conservatory', musicId: 'mus_title' }),
  dlg('ch02_12', 'chr_julian', 'neutral',
    'Before you accuse me of stealing your grandmother’s heirloom… look inside.',
    'ch02_13'),
  dlg('ch02_13', null, null,
    'Inside lies a detailed jeweler’s blueprint — and a cold knot forms in your chest. The Moonlight Locket displayed under glass wasn’t the original.',
    'ch02_14', { effects: { addClueIds: ['C05'] } }),
  dlg('ch02_14', 'chr_julian', 'sad',
    'It was a replica. I commissioned it six months ago. My late father secretly traded away the real Moonlight Locket ten years ago to hide a ruinous debt — and if that became public, my younger sister’s trust and your grandmother’s legacy would both be torn apart.',
    'ch02_15'),
  dlg('ch02_15', 'protagonist', 'angry',
    'You staged an entire gallery reopening around a fake — and never told the conservator standing right in front of it?!',
    'ch02_16'),
  dlg('ch02_16', 'chr_julian', 'sad',
    'I’ve spent two years quietly tracking down the real sapphire to return it to your family intact. I took the replica out of the corridor before anyone realized both pieces had been swapped right under my nose.',
    'ch02_17'),
  dlg('ch02_17', 'chr_julian', 'blush',
    'Then I met you — and suddenly keeping you in the dark felt worse than losing the Vance name.',
    'ch02_julian_line'),
  chc('ch02_julian_line', 'How do you answer Julian’s confession?', [
    {
      id: 'ch02_julian_sweet',
      text: 'You’ve been carrying your father’s mistake all alone.',
      lineType: 'sweet',
      effects: {
        stats: [{ characterId: 'chr_julian', romance: 10, trust: 10 }],
        setMemoryFlags: ['flag.ch02.forgave_julian'],
      },
      nextNodeId: 'ch02_julian_r1',
    },
    {
      id: 'ch02_julian_bold',
      text: 'Trust me with the rest of the hunt — starting tonight.',
      lineType: 'bold',
      effects: {
        stats: [{ characterId: 'chr_julian', romance: 12, trust: 8 }],
        setMemoryFlags: ['flag.ch02.bold_julian'],
      },
      nextNodeId: 'ch02_julian_r2',
    },
    {
      id: 'ch02_julian_mysterious',
      text: 'You’re brilliant, Julian… and still holding something back.',
      lineType: 'mysterious',
      effects: {
        stats: [{ characterId: 'chr_julian', romance: 4, trust: 7 }],
        setMemoryFlags: ['flag.ch02.guarded_julian'],
      },
      nextNodeId: 'ch02_julian_r3',
    },
  ]),
  dlg('ch02_julian_r1', 'chr_julian', 'blush',
    'Nobody has looked past the Vance crest in years. Don’t make me fall for you while the roof is still on fire, {name}.',
    'ch02_19'),
  dlg('ch02_julian_r2', 'chr_julian', 'happy',
    'Partners, then. For the first time in a decade, I actually like the odds.',
    'ch02_19'),
  dlg('ch02_julian_r3', 'chr_julian', 'neutral',
    'Sharp as ever. I promise — tonight on the balcony, you get every last piece.',
    'ch02_19'),

  // Family keepsake choice + Chapter 2 Cliffhanger
  dlg('ch02_19', null, null,
    'Back at your restoration desk beneath the warm lamp, you open your mother’s keepsake box and slip the replica clasp beneath your magnifier.',
    'ch02_family_choice', { backgroundId: 'bg_restoration_studio', musicId: 'mus_suspense' }),
  chc('ch02_family_choice', 'Your mother calls, asking what you want for the family home.', [
    {
      id: 'ch02_family_keep',
      text: 'I’ll help save the house — family comes first.',
      effects: {
        stats: [{ characterId: 'chr_daniel', trust: 6 }],
        addClueIds: ['C08'],
        setMemoryFlags: ['flag.family.saved_home'],
      },
      nextNodeId: 'ch02_family_r1',
    },
    {
      id: 'ch02_family_honest',
      text: 'Let’s decide together honestly — no more hidden debts.',
      effects: {
        stats: [{ characterId: 'chr_elena', trust: 5 }, { characterId: 'chr_julian', trust: 4 }],
        addClueIds: ['C08'],
        setMemoryFlags: ['flag.family.honest_mom'],
      },
      nextNodeId: 'ch02_family_r2',
    },
  ]),
  dlg('ch02_family_r1', 'protagonist', 'happy',
    'As you set down the phone, a torn cream letter flutters from the keepsake box: “We swore never to let the second daughter pay for our mistake.”',
    'ch02_21'),
  dlg('ch02_family_r2', 'protagonist', 'neutral',
    'Between the old ribbons inside the box lies half a letter: “We swore never to let the second daughter pay for our mistake.”',
    'ch02_21'),
  dlg('ch02_21', null, null,
    'Under the brass magnifier, tiny etched digits glint inside the replica’s hidden hinge: “1998.” Neither Daniel nor Julian was old enough to carve that mark.',
    'ch02_22', { effects: { addClueIds: ['C07'] } }),
  dlg('ch02_22', null, null,
    'Down on the wet street outside, a sleek black sedan glides silently to the curb. A gloved hand slips a wax-sealed envelope under your studio door — inside glows the REAL stolen sapphire and a single line.',
    'ch02_23'),
  dlg('ch02_23', null, null,
    '“Harborview Balcony. Midnight. Come alone if you want the truth about 1998.”  —  End of Chapter 2.',
    'ch02_end'),
  chEnd('ch02_end', 'ch03'),
];

// ===========================================================================
// CHAPTER 3 — Midnight at Harborview (Season 1 Finale)
// ===========================================================================
const ch03Nodes = [
  dlg('ch03_01', null, null,
    'Lanterns tremble over the dark harbor water. Midnight hangs cool and luminous along the grand waterfront balcony — and you did not come unprepared.',
    'ch03_elena_cb', { backgroundId: 'bg_balcony_finale', musicId: 'mus_suspense' }),
  br('ch03_elena_cb', [
    {
      when: [{ type: 'stat', characterId: 'chr_elena', stat: 'trust', op: 'gte', value: 55 }],
      nextNodeId: 'ch03_elena_strong',
    },
  ], 'ch03_elena_warm'),
  dlg('ch03_elena_strong', 'chr_elena', 'happy',
    'I’m tucked right behind the archive door with backup on speed dial. You never walk into a storm alone, {name} — not while I’m your best friend.',
    'ch03_03'),
  dlg('ch03_elena_warm', 'chr_elena', 'neutral',
    'Wait by the glass — if anything feels wrong, signal me once. Whatever happened between us today, I’m still in your corner.',
    'ch03_03'),

  dlg('ch03_03', null, null,
    'Minutes later, footsteps rise from opposite ends of the stone balcony. Daniel arrives breathless from the harbor stairs; Julian steps through the French doors carrying the original gallery ledger.',
    'ch03_04'),
  dlg('ch03_04', 'chr_daniel', 'neutral',
    'You shouldn’t be out here alone. That message wasn’t just a threat — whoever owns that ribbon followed me to the dock.',
    'ch03_05'),
  dlg('ch03_05', 'chr_julian', 'neutral',
    'And the 1998 mark changes everything. The ledger proves your grandmother and my father didn’t steal from each other — they hid the locket together to keep a third party away.',
    'ch03_truth_cb'),

  // Optional clue/deduction callback
  br('ch03_truth_cb', [
    {
      when: [
        { type: 'hasClue', clueId: 'C04' },
        { type: 'hasClue', clueId: 'C06' },
      ],
      nextNodeId: 'ch03_truth_full',
    },
  ], 'ch03_truth_std'),
  dlg('ch03_truth_full', 'protagonist', 'happy',
    'Between Daniel’s quiet tax receipt, Elena’s unlisted courier log, and that hidden 1998 hinge… every missing piece just locked into place. Nobody in this circle is my enemy.',
    'ch03_07', { musicId: 'mus_romance' }),
  dlg('ch03_truth_std', 'protagonist', 'neutral',
    'You both kept secrets trying to shield the people you love. I’m glad the real sapphire is finally back in my hands — where it belongs.',
    'ch03_07', { musicId: 'mus_romance' }),

  dlg('ch03_07', null, null,
    'The wind softens, carrying the glow of harbor lights across the terrace. Before you can take another breath, a quiet honesty settles between the three of you.',
    'ch03_08'),
  dlg('ch03_08', 'chr_daniel', 'blush',
    'If you want the life you built in Paris, I won’t hold you back for a second. I just wanted you to know… every year you were gone, my heart never stopped saving your seat.',
    'ch03_09'),
  dlg('ch03_09', 'chr_julian', 'blush',
    'I have spent my whole life guarding my family’s name behind locked glass. With you, {name}, I finally want to open the door — no matter what Season Two of this mystery brings.',
    'ch03_future_choice'),

  // Career / Future choice before the heart choice
  chc('ch03_future_choice', 'First, decide what comes next for your own future.', [
    {
      id: 'ch03_future_paris',
      text: 'Accept the Paris fellowship and rise to the top.',
      effects: {
        stats: [{ characterId: 'chr_elena', trust: 6 }],
        setMemoryFlags: ['flag.career.paris_accepted'],
      },
      nextNodeId: 'ch03_11',
    },
    {
      id: 'ch03_future_harbor',
      text: 'Stay in Harborview and reopen the family gallery.',
      effects: {
        stats: [{ characterId: 'chr_daniel', trust: 5 }, { characterId: 'chr_julian', trust: 5 }],
        setMemoryFlags: ['flag.career.harbor_gallery'],
      },
      nextNodeId: 'ch03_11',
    },
    {
      id: 'ch03_future_both',
      text: 'Found an independent studio split between both cities.',
      effects: {
        stats: [{ characterId: 'chr_elena', trust: 8 }],
        setMemoryFlags: ['flag.career.own_studio'],
      },
      nextNodeId: 'ch03_11',
    },
  ]),

  // Optional board prompt before heart choice (non-blocking!)
  dlg('ch03_11', null, null,
    'The real Moonlight Locket rests warm in your palm. Two men who loved you imperfectly. One fierce best friend behind the glass. A whole life stretching out across the water.',
    'ch03_heart'),

  chc('ch03_heart', 'When midnight strikes, who do you choose?', [
    {
      id: 'ch03_choose_daniel',
      text: 'Take Daniel’s hand — warm harbor lights.',
      conditions: [{ type: 'stat', characterId: 'chr_daniel', stat: 'romance', op: 'gte', value: 30 }],
      nextNodeId: 'ch03_e1_a',
    },
    {
      id: 'ch03_choose_julian',
      text: 'Step toward Julian — gilded truth.',
      conditions: [{ type: 'stat', characterId: 'chr_julian', stat: 'romance', op: 'gte', value: 30 }],
      nextNodeId: 'ch03_e2_a',
    },
    {
      id: 'ch03_choose_self',
      text: 'Choose yourself — write your own horizon.',
      nextNodeId: 'ch03_e3_a',
    },
    {
      id: 'ch03_choose_sapphire',
      text: 'Keep all three close — unlock the true pact.',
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
    'You lace your fingers through his — warm, familiar, suddenly breathtakingly new. For a heartbeat he only laughs softly and pulls you close beneath the lanterns.',
    'ch03_e1_b', { musicId: 'mus_ending' }),
  dlg('ch03_e1_b', 'chr_daniel', 'blush',
    '“No more secrets, {name}. Whatever comes next, we face it side by side.”',
    'ch03_teaser_e1'),
  dlg('ch03_teaser_e1', null, null,
    'As Daniel kisses your forehead, the sapphire clasp clicks softly open in your free hand — revealing a tiny faded photograph of two women dated 1998. One wears your grandmother’s smile. The other wears the Vance crest.  —  Season 1 Complete. To Be Continued…',
    'ch03_end_e1'),
  storyEnd('ch03_end_e1', 'E1'),

  // Ending 2: Julian
  dlg('ch03_e2_a', 'chr_julian', 'blush',
    'You close the quiet distance between you. For once, the heir to the Vance Foundation looks entirely unguarded — his hand gently cupping your cheek under the moonlight.',
    'ch03_e2_b', { musicId: 'mus_ending' }),
  dlg('ch03_e2_b', 'chr_julian', 'happy',
    '“You walked into a room built on secrets and made me want to live in the light. Stay with me into whatever comes next.”',
    'ch03_teaser_e2'),
  dlg('ch03_teaser_e2', null, null,
    'As you slip the locket around your neck together, a hidden spring clicks open at the back — revealing a faded photograph of two women dated 1998. One is your grandmother. The other bears Julian’s mother’s eyes.  —  Season 1 Complete. To Be Continued…',
    'ch03_end_e2'),
  storyEnd('ch03_end_e2', 'E2'),

  // Ending 3: Choose Yourself
  dlg('ch03_e3_a', 'protagonist', 'happy',
    'You smile at both men — soft, steady, completely your own. “I care about you both. Tonight, though, the person I’m choosing to stand by first… is me.”',
    'ch03_e3_b', { musicId: 'mus_ending' }),
  dlg('ch03_e3_b', 'chr_elena', 'happy',
    'Elena slips through the glass doors with a quiet cheer and wraps an arm around your shoulders. “That’s my best friend. Look at that horizon — it’s all yours.”',
    'ch03_teaser_e3'),
  dlg('ch03_teaser_e3', null, null,
    'Alone beneath the gold lanterns for one triumphant breath, you tap the sapphire’s back seam — and the hidden latch pops open, revealing a tiny 1998 photograph of two women wearing the Vance and Bennett crests.  —  Season 1 Complete. To Be Continued…',
    'ch03_end_e3'),
  storyEnd('ch03_end_e3', 'E3'),

  // Ending 4: True Balance / Written in Sapphire
  dlg('ch03_e4_a', 'protagonist', 'happy',
    'You lift the Moonlight Locket so the lanternlight catches every facet. “We only uncovered the truth because we stopped hiding behind fear. Nobody walks away tonight — we solve the rest of 1998 together.”',
    'ch03_e4_b', { musicId: 'mus_ending' }),
  dlg('ch03_e4_b', 'chr_julian', 'blush',
    'Daniel laughs softly beside you while Julian offers a rare, genuine smile. Elena steps out from the doorway holding the ledger aloft — four hearts standing as one.',
    'ch03_teaser_e4'),
  dlg('ch03_teaser_e4', null, null,
    'At that exact instant, the clasp springs open on its own — revealing a faded 1998 photograph of your grandmother and a woman bearing the Vance crest, with four words scratched beneath: “Find the third sister.”  —  Season 1 Complete. To Be Continued…',
    'ch03_end_e4'),
  storyEnd('ch03_end_e4', 'E4'),
];

const chapters = [
  {
    id: 'ch01',
    order: 1,
    titleKey: m('chapter.ch01.title', 'Chapter 1: The Night It Vanished'),
    summaryKey: m('chapter.ch01.summary', 'A warm reunion, a guarded heir, a family debt — and a blackout that steals the Moonlight Locket.'),
    entryNodeId: 'ch01_01',
    nodes: ch01Nodes,
  },
  {
    id: 'ch02',
    order: 2,
    titleKey: m('chapter.ch02.title', 'Chapter 2: Secrets Beneath Glass'),
    summaryKey: m('chapter.ch02.summary', 'Confront Daniel and Julian, uncover the replica’s secret hinge, and receive a chilling midnight summons.'),
    entryNodeId: 'ch02_01',
    nodes: ch02Nodes,
  },
  {
    id: 'ch03',
    order: 3,
    titleKey: m('chapter.ch03.title', 'Chapter 3: Midnight at Harborview'),
    summaryKey: m('chapter.ch03.summary', 'Season 1 Finale. Under the harbor lanterns, decide your career, your bonds, and who holds your heart.'),
    entryNodeId: 'ch03_01',
    nodes: ch03Nodes,
  },
];

// ---------- Auxiliary catalogs ----------
const deductions = [
  {
    id: 'D1',
    chapterId: 'ch01',
    titleKey: m('deduction.d1.title', 'The Service Corridor Secret'),
    questionKey: m('deduction.d1.question', 'What proves Daniel entered the corridor right after the theft?'),
    conclusionKey: m('deduction.d1.conclusion', 'Daniel used his spare workshop key to chase whoever left the torn midnight silk ribbon at the glass case.'),
    pairs: [['C01', 'C02']],
    flag: 'flag.board.d1_solved',
    required: false,
  },
  {
    id: 'D2',
    chapterId: 'ch02',
    titleKey: m('deduction.d2.title', 'The 1998 Secret'),
    questionKey: m('deduction.d2.question', 'What reveals the stolen locket was never the whole story?'),
    conclusionKey: m('deduction.d2.conclusion', 'Julian commissioned a decoy, yet the hidden “1998” hinge mark points back to an older family pact.'),
    pairs: [['C05', 'C07']],
    flag: 'flag.board.d2_solved',
    required: false,
  },
];

const outfits = [
  {
    id: 'outfit_emerald_gala',
    nameKey: m('outfit.emerald_gala.name', 'Emerald Silk Gala'),
    descriptionKey: m('outfit.emerald_gala.description', 'Your signature forest-emerald silk wrap and tailored dark blazer with antique gold jewelry.'),
    assetId: 'maya_neutral',
    source: 'starting',
    triggerNodeId: null,
  },
];

const endings = [
  {
    id: 'E1',
    nameKey: m('ui.ending.e1.name', 'Harbor Lights'),
    summaryKey: m('ui.ending.e1.summary', 'You chose Daniel — turning years of quiet loyalty into a warm, fearless love beside the harbor. Season 1 complete.'),
  },
  {
    id: 'E2',
    nameKey: m('ui.ending.e2.name', 'Gilded Truth'),
    summaryKey: m('ui.ending.e2.summary', 'You chose Julian — stepping past locked glass into a tender, electric partnership built on honesty. Season 1 complete.'),
  },
  {
    id: 'E3',
    nameKey: m('ui.ending.e3.name', 'Her Own Horizon'),
    summaryKey: m('ui.ending.e3.summary', 'You chose yourself — proud, unhurried, and free to write the next chapter entirely on your own terms. Season 1 complete.'),
  },
  {
    id: 'E4',
    nameKey: m('ui.ending.e4.name', 'Written in Sapphire'),
    summaryKey: m('ui.ending.e4.summary', 'True Season 1 Ending. You kept Daniel, Julian, and Elena close — turning old secrets into a shared alliance for Season 2.'),
  },
];

const bonus = {
  schemaVersion: '1.0.0',
  rewards: [
    {
      id: 'bonus_scene_after_hours',
      kind: 'scene',
      nameKey: m('bonus.scene.name', 'After Hours: Two Letters'),
      descriptionKey: m('bonus.scene.description', 'An optional quiet epilogue moment reading the unsent notes Daniel and Julian wrote the night before the gala.'),
    },
  ],
  scene: {
    bodyKeys: [
      m('bonus.scene.p1', 'Daniel’s folded café napkin sits beside your teacup: “If you decide to stay for one more coffee tomorrow, I’ll close the shop early just to watch the sunset with you.”'),
      m('bonus.scene.p2', 'Julian’s crisp fountain-pen card rests inside the velvet box: “When I commissioned the replica, I never planned on admiring the restorer far more than the jewel.”'),
      m('bonus.scene.p3', 'Season 2 Preview: Who was the third woman in the 1998 photograph — and why did she leave the real sapphire at your studio door?'),
    ],
  },
};

const timed = {
  schemaVersion: '1.0.0',
  choices: {},
};

// ---------- UI Localization ----------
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
  'ui.confirm_new_game': 'Start a new Season 1 playthrough? Your current chapter progress will reset, while unlocked endings remain in your gallery.',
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
  'ui.board.intro': 'Tap a slot, then tap a matching clue below to piece together the truth.',
  'ui.board.required_note': 'Optional mystery bonus — solving both reveals deeper insight into 1998.',
  'ui.board.owned_clues': 'Your Clues',
  'ui.board.pick_clue': 'Tap a slot first, then tap a clue below.',
  'ui.board.select_first': 'Select an empty slot above first.',
  'ui.board.slot_label': 'Clue {n}',
  'ui.board.slot_empty': '(empty)',
  'ui.board.check': 'Connect',
  'ui.board.clear': 'Clear',
  'ui.board.hint': 'Hint',
  'ui.board.hint_text': 'Look closely at clues uncovered in Chapter {chapter}.',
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
  'ui.chapters.replay_complete': 'You finished replaying this chapter. Your main save remains safe.',

  'ui.love_lines.title': 'Love Lines Gallery',
  'ui.love_lines.empty': 'Choose Sweet, Bold, or Guarded romance lines to collect them here.',

  'ui.endings.title': 'Season 1 Endings',
  'ui.endings.progress': 'Endings unlocked: {found} / {total}',
  'ui.endings.locked': 'Locked Ending',
  'ui.endings.locked_desc': 'Replay choices in Chapters 1–3 to discover a different fate.',

  'ui.ending.title': 'Season 1 Complete',
  'ui.ending.reached': 'YOUR SEASON 1 ENDING',
  'ui.result.card_title': 'YOUR LOVE LINES  •  SEASON 1',
  'ui.result.card_caption': 'Shareable Season 1 Keepsake Card',
  'ui.result.title.open_heart': 'Open Heart',
  'ui.result.blurb.open_heart': 'You lead with warmth, honesty, and gentle courage.',
  'ui.result.title.fearless_flame': 'Fearless Flame',
  'ui.result.blurb.fearless_flame': 'You speak your heart boldly and never shy away from the spark.',
  'ui.result.title.quiet_observer': 'Quiet Observer',
  'ui.result.blurb.quiet_observer': 'Thoughtful and guarded — you see through masks before anyone else.',
  'ui.result.title.triple_threat': 'Balanced Heart',
  'ui.result.blurb.triple_threat': 'Warm, daring, and perceptive — you refuse to fit inside a single box.',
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
  'ui.life.love.e1': 'With Daniel by the harbor lights',
  'ui.life.love.e2': 'With Julian beyond locked glass',
  'ui.life.love.e3': 'Choosing yourself with an open heart',
  'ui.life.love.e4': 'Uniting Daniel, Julian & Elena in a shared pact',
  'ui.life.career.paris': 'Accepted the Paris Lead Conservator fellowship',
  'ui.life.career.harbor': 'Staying to reopen the family gallery in Harborview',
  'ui.life.career.own': 'Building an independent studio across both cities',
  'ui.life.family.saved': 'Committed to protecting the family home',
  'ui.life.family.honest': 'Rebuilding family trust with open honesty',
  'ui.life.friendship.strong': 'Unbreakable duo with Elena by your side',
  'ui.life.friendship.growing': 'Rebuilding closer trust with Elena',

  'ui.bonus.title': 'Bonus Epilogue',
  'ui.bonus.note': 'All 3 chapters and all 4 endings are 100% playable with zero ads. This optional bonus scene uses test-mode rewarded overlays only.',
  'ui.bonus.test_mode_note': 'TEST MODE ACTIVE — Google AdMob official test IDs only. No live ads are served.',
  'ui.bonus.consent_status': 'Ad consent: {status}',
  'ui.bonus.consent': 'Ad Consent Preferences',
  'ui.bonus.consent_needed': 'Choose a consent preference before opening the optional test-mode preview.',
  'ui.bonus.ads_disabled': 'Optional ads are disabled in your preferences. The full story remains playable.',
  'ui.bonus.locked': 'Optional',
  'ui.bonus.unlocked': 'Unlocked',
  'ui.bonus.read_scene': 'Read Bonus Scene',
  'ui.bonus.scene_back': 'Back to Bonus',
  'ui.bonus.watch_test_ad': 'Preview Test Rewarded Ad (5s)',
  'ui.bonus.equip_hint': 'Available in Heroine Profile',

  'ui.consent.title': 'Ad Privacy & Consent',
  'ui.consent.body': 'This build is in test mode and sends zero data off your device. Optional rewarded ads only unlock bonus epilogue extras and are never shown during the story.',
  'ui.consent.personalized': 'Allow Personalized (Test Mode)',
  'ui.consent.non_personalized': 'Allow Non-Personalized (Test Mode)',
  'ui.consent.none': 'No Ads — Story Only',
  'ui.consent.status.unknown': 'Not yet chosen',
  'ui.consent.status.personalized': 'Personalized (test mode)',
  'ui.consent.status.non_personalized': 'Non-personalized (test mode)',
  'ui.consent.status.none': 'No ads',

  'ui.ad.title': 'Test-Mode Rewarded Preview',
  'ui.ad.body': 'Simulated local preview using official Google AdMob test IDs. No network requests are made.',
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
  'ui.creator.hint': 'Illustrated adult heroine (Maya Bennett by default). You can rename her anytime in Settings.',

  'ui.timer_remaining': '{seconds}s',
  'ui.timed_expired': 'Time slipped by…',

  'ui.toast.clue': 'Clue uncovered: {clue}',
  'ui.toast.outfit': 'Unlocked look: {outfit}',
  'ui.toast.board_solved': 'Deduction solved: {deduction}',
  'ui.toast.bonus': 'Bonus unlocked: {bonus}',
  'ui.toast.love_line': '{style} Love Line collected',
  'ui.toast.ad_consent_saved': 'Ad consent preference saved',

  'ui.credits.title': 'Credits',
  'ui.credits.body': 'Pick Your Love Lines — Season 1: The Stolen Necklace\n\nStory, UI & Systems: Original project work.\nIllustrations: Original semi-realistic illustrations generated exclusively for this game.\nTypography: Cormorant Garamond & Lora (SIL Open Font License 1.1).\nMusic & SFX: Original synthesized soundtrack.\nEngine: Godot 4.3 (MIT License).\n\nAds: Test mode only (official Google AdMob test IDs). Zero data leaves your device.',
};

for (const [k, v] of Object.entries(uiStrings)) {
  m(k, v);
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

writeJson('story/story.json', story);
writeJson('story/locales/en.json', { locale: 'en', messages });
writeJson('story/deductions.json', { schemaVersion: '1.0.0', deductions });
writeJson('story/outfits.json', { schemaVersion: '1.0.0', outfits });
writeJson('story/endings.json', { schemaVersion: '1.0.0', endings });
writeJson('story/bonus.json', bonus);
writeJson('story/timed.json', timed);

const totalNodes = chapters.reduce((acc, ch) => acc + ch.nodes.length, 0);
console.log(`Generated Season 1 story: ${chapters.length} chapters, ${totalNodes} nodes, ${clues.length} clues, ${endings.length} endings, ${Object.keys(messages).length} locale keys.`);
