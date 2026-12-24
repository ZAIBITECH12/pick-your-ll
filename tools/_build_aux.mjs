import fs from 'node:fs';

const enPath = 'story/locales/en.json';
const catalog = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const messages = catalog.messages;
// Idempotent regeneration: this generator owns these prefixes and rebuilds them.
for (const key of Object.keys(messages)) {
  if (/^(?:ui|deduction|outfit|bonus)\./.test(key)) delete messages[key];
}
function add(key, text) {
  if (!/^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)+$/.test(key)) throw new Error('bad key ' + key);
  if (Object.prototype.hasOwnProperty.call(messages, key)) throw new Error('duplicate key ' + key);
  messages[key] = text;
}

// Deductions
const deductions = [
  { id: 'D1', chapterId: 'ch03', titleKey: 'deduction.d1.title', questionKey: 'deduction.d1.question', conclusionKey: 'deduction.d1.conclusion', pairs: [['C03', 'C06']], flag: 'flag.ch03.d1_solved', required: false },
  { id: 'D2', chapterId: 'ch04', titleKey: 'deduction.d2.title', questionKey: 'deduction.d2.question', conclusionKey: 'deduction.d2.conclusion', pairs: [['C09', 'C02']], flag: 'flag.ch04.d2_solved', required: false },
  { id: 'D3', chapterId: 'ch06', titleKey: 'deduction.d3.title', questionKey: 'deduction.d3.question', conclusionKey: 'deduction.d3.conclusion', pairs: [['C15', 'C13']], flag: 'flag.ch06.d3_solved', required: false },
  { id: 'D4', chapterId: 'ch07', titleKey: 'deduction.d4.title', questionKey: 'deduction.d4.question', conclusionKey: 'deduction.d4.conclusion', pairs: [['C10', 'C07'], ['C01', 'C05'], ['C15', 'C13']], flag: 'flag.ch07.d4_solved', required: true },
];
add('deduction.d1.title', 'D1: Theo\'s Bar Alibi');
add('deduction.d1.question', 'Why did Theo lie about the blackout? Link the cufflink to the bar tab.');
add('deduction.d1.conclusion', 'Theo\'s bar alibi is false. His tab closed at 11:47 PM, and his cufflink was already under the plinth.');
add('deduction.d2.title', 'D2: The Gala Is a Cover');
add('deduction.d2.question', 'What is the gala really covering? Link the side letter to the programme.');
add('deduction.d2.conclusion', 'The gala is a cover for the Arden\'s closure. The sale requires the theatre to shut its doors.');
add('deduction.d3.title', 'D3: Opportunity in the Blackout');
add('deduction.d3.question', 'Who had time to reach the Rotunda? Link the sign-out sheet to the backstage passage.');
add('deduction.d3.conclusion', 'Milo left the booth and had time to reach the Rotunda during the 90-second blackout.');
add('deduction.d4.title', 'D4: The Final Encore');
add('deduction.d4.question', 'Who took The Velvet Alibi? Reconstruct the time window, the means, and the opportunity.');
add('deduction.d4.conclusion', 'Milo took The Velvet Alibi. The window, the brass key, and the backstage passage all point to him.');
fs.writeFileSync('story/deductions.json', JSON.stringify({ schemaVersion: '1.0.0', deductions }, null, 2) + '\n', 'utf8');

// Outfits
const outfits = [
  { id: 'outfit_debut', nameKey: 'outfit.debut.name', descriptionKey: 'outfit.debut.description', assetId: 'protagonist_outfit_debut', source: 'starting', triggerNodeId: null },
  { id: 'outfit_celestes_coat', nameKey: 'outfit.celestes_coat.name', descriptionKey: 'outfit.celestes_coat.description', assetId: 'protagonist_outfit_celestes_coat', source: 'story', triggerNodeId: 'ch02_n06' },
  { id: 'outfit_gilded_masque', nameKey: 'outfit.gilded_masque.name', descriptionKey: 'outfit.gilded_masque.description', assetId: 'protagonist_outfit_gilded_masque', source: 'story', triggerNodeId: 'ch05_n01' },
  { id: 'outfit_bonus_starlight', nameKey: 'outfit.bonus_starlight.name', descriptionKey: 'outfit.bonus_starlight.description', assetId: 'protagonist_outfit_bonus_starlight', source: 'rewarded_ad', triggerNodeId: null, bonusId: 'outfit_bonus_starlight' },
  { id: 'outfit_bonus_velvet_rose', nameKey: 'outfit.bonus_velvet_rose.name', descriptionKey: 'outfit.bonus_velvet_rose.description', assetId: 'protagonist_outfit_bonus_velvet_rose', source: 'rewarded_ad', triggerNodeId: null, bonusId: 'outfit_bonus_velvet_rose' },
];
add('outfit.debut.name', 'Curator\'s Debut');
add('outfit.debut.description', 'A sharp black-and-burgundy gala outfit for the Arden\'s guest curator.');
add('outfit.celestes_coat.name', 'Celeste\'s Gala Coat');
add('outfit.celestes_coat.description', 'Burgundy wool with gold trim, left in wardrobe for the night everything changed.');
add('outfit.gilded_masque.name', 'Gilded Masque');
add('outfit.gilded_masque.description', 'Burgundy velvet and gold embroidery for the Masquerade Waltz.');
add('outfit.bonus_starlight.name', 'Starlight Bonus Outfit');
add('outfit.bonus_starlight.description', 'An optional midnight-blue and gold ensemble unlocked through a rewarded test ad. Cosmetic only.');
add('outfit.bonus_velvet_rose.name', 'Velvet Rose Bonus Outfit');
add('outfit.bonus_velvet_rose.description', 'An optional rose-and-gold ensemble unlocked through a rewarded test ad. Cosmetic only.');
fs.writeFileSync('story/outfits.json', JSON.stringify({ schemaVersion: '1.0.0', outfits }, null, 2) + '\n', 'utf8');

// Timed choices (optional quick reactions; never Love Lines, never carry clues or flags)
const timed = {
  schemaVersion: '1.0.0',
  choices: {
    ch03_timed: { seconds: 15, defaultChoiceId: 'ch03_timed_wait' },
  },
};
fs.writeFileSync('story/timed.json', JSON.stringify(timed, null, 2) + '\n', 'utf8');

// Bonus and rewarded test-ad items
const bonus = {
  schemaVersion: '1.0.0',
  rewards: [
    { id: 'bonus_scene_after_hours', kind: 'scene', nameKey: 'bonus.scene.name', descriptionKey: 'bonus.scene.description' },
    { id: 'outfit_bonus_starlight', kind: 'outfit', nameKey: 'outfit.bonus_starlight.name', descriptionKey: 'outfit.bonus_starlight.description' },
    { id: 'outfit_bonus_velvet_rose', kind: 'outfit', nameKey: 'outfit.bonus_velvet_rose.name', descriptionKey: 'outfit.bonus_velvet_rose.description' },
  ],
  scene: {
    bodyKeys: ['bonus.scene.p1', 'bonus.scene.p2', 'bonus.scene.p3'],
  },
};
add('bonus.scene.name', 'After Hours: A Bonus Scene');
add('bonus.scene.description', 'A short optional scene with Milo after the gala. Unlocking it never changes the story or endings.');
add('bonus.scene.p1', 'The last guests have gone home. The Arden settles into the particular quiet that only an empty theatre knows, all dust and gold light and the faint smell of velvet.');
add('bonus.scene.p2', 'Milo sets two cups of tea on the prompt desk. "I keep thinking about the curtain call," he says. "Not the part where I got caught. The part where you did not look away."');
add('bonus.scene.p3', 'You sit together under the ghost light while the clock on the wall slips past midnight. Whatever comes next, the Arden is still standing. So are you.');
fs.writeFileSync('story/bonus.json', JSON.stringify(bonus, null, 2) + '\n', 'utf8');

// Ending metadata used by the UI and ending gallery
const endings = {
  schemaVersion: '1.0.0',
  endings: [
    { id: 'E1', nameKey: 'ui.ending.e1.name', summaryKey: 'ui.ending.e1.summary' },
    { id: 'E2', nameKey: 'ui.ending.e2.name', summaryKey: 'ui.ending.e2.summary' },
    { id: 'E3', nameKey: 'ui.ending.e3.name', summaryKey: 'ui.ending.e3.summary' },
    { id: 'E4', nameKey: 'ui.ending.e4.name', summaryKey: 'ui.ending.e4.summary' },
    { id: 'E5', nameKey: 'ui.ending.e5.name', summaryKey: 'ui.ending.e5.summary' },
    { id: 'E6', nameKey: 'ui.ending.e6.name', summaryKey: 'ui.ending.e6.summary' },
  ],
};
add('ui.ending.e1.name', 'The Detective\'s Vow');
add('ui.ending.e1.summary', 'Wren uses Celeste\'s clause to void the sale, then stays at the Arden as your partner -- and asks for one quiet waltz.');
add('ui.ending.e2.name', 'The Heir\'s Oath');
add('ui.ending.e2.summary', 'Theo breaks with the foundation\'s board, tells the truth in daylight, and chooses you.');
add('ui.ending.e3.name', 'Above the Fold');
add('ui.ending.e3.summary', 'Dahlia publishes the full story with Lucia Reyes credited as co-author, and saves the last dance for you.');
add('ui.ending.e4.name', 'All Our Own Lines');
add('ui.ending.e4.summary', 'Milo accepts responsibility, and you rebuild your friendship while leading the Arden\'s public reading.');
add('ui.ending.e5.name', 'The Wrong Lead');
add('ui.ending.e5.summary', 'A false accusation lets the real thief slip away. The Arden goes dark, and the case goes cold.');
add('ui.ending.e6.name', 'The Final Encore');
add('ui.ending.e6.summary', 'Every optional clue and every trust earned brings the whole ensemble to opening night. Your next act is unwritten.');
fs.writeFileSync('story/endings.json', JSON.stringify(endings, null, 2) + '\n', 'utf8');

// UI strings
const ui = {
  'ui.title': 'Pick Your Love Lines',
  'ui.tagline': 'A romantic mystery in eight acts.',
  'ui.title_footer': 'Teen-rated romantic mystery. Original story, art, and audio.',
  'ui.continue': 'Continue',
  'ui.new_game': 'New Game',
  'ui.settings': 'Settings',
  'ui.credits': 'Credits & Licenses',
  'ui.quit': 'Quit',
  'ui.back': 'Back',
  'ui.close': 'Close',
  'ui.confirm': 'Confirm',
  'ui.cancel': 'Cancel',
  'ui.start': 'Begin the Gala',
  'ui.save_profile': 'Save Profile',
  'ui.continue_btn': 'Continue',
  'ui.open_board': 'Open Evidence Board',
  'ui.resume': 'Resume Story',
  'ui.preview': 'Preview',
  'ui.confirm_new_game': 'Starting a new run will replace your current autosave. Continue?',
  'ui.creator.title': 'Create Your Curator',
  'ui.creator.edit_title': 'Edit Profile',
  'ui.creator.name': 'Name',
  'ui.creator.name_placeholder': 'Enter your name',
  'ui.creator.pronouns': 'Pronouns',
  'ui.pronoun.she': 'she / her',
  'ui.pronoun.he': 'he / him',
  'ui.pronoun.they': 'they / them',
  'ui.creator.skin': 'Skin tone',
  'ui.creator.face': 'Face shape',
  'ui.creator.eye_shape': 'Eye shape',
  'ui.creator.eye_color': 'Eye color',
  'ui.creator.hair_style': 'Hairstyle',
  'ui.creator.hair_color': 'Hair color',
  'ui.creator.accessory': 'Accessory',
  'ui.skin.0': 'Porcelain', 'ui.skin.1': 'Sand', 'ui.skin.2': 'Honey', 'ui.skin.3': 'Umber', 'ui.skin.4': 'Espresso',
  'ui.face.0': 'Soft oval', 'ui.face.1': 'Angular', 'ui.face.2': 'Round',
  'ui.eye_shape.0': 'Almond', 'ui.eye_shape.1': 'Round', 'ui.eye_shape.2': 'Upturned',
  'ui.eye_color.0': 'Brown', 'ui.eye_color.1': 'Hazel', 'ui.eye_color.2': 'Green', 'ui.eye_color.3': 'Blue', 'ui.eye_color.4': 'Grey',
  'ui.hair_style.0': 'Gala waves', 'ui.hair_style.1': 'Sleek bob', 'ui.hair_style.2': 'High bun', 'ui.hair_style.3': 'Short crop', 'ui.hair_style.4': 'Long braids', 'ui.hair_style.5': 'Side sweep',
  'ui.hair_color.0': 'Black', 'ui.hair_color.1': 'Espresso', 'ui.hair_color.2': 'Chestnut', 'ui.hair_color.3': 'Auburn', 'ui.hair_color.4': 'Gold',
  'ui.accessory.0': 'None', 'ui.accessory.1': 'Glasses', 'ui.accessory.2': 'Earrings', 'ui.accessory.3': 'Hairpin', 'ui.accessory.4': 'Masquerade half-mask',
  'ui.toolbar.case_file': 'Case File',
  'ui.toolbar.board': 'Board',
  'ui.toolbar.bonds': 'Bonds',
  'ui.menu_button': 'Menu',
  'ui.menu.title': 'Menu',
  'ui.menu.resume': 'Resume Story',
  'ui.menu.case_file': 'Case File',
  'ui.menu.board': 'Evidence Board',
  'ui.menu.bonds': 'Relationships',
  'ui.menu.wardrobe': 'Wardrobe',
  'ui.menu.chapter_map': 'Chapter Map',
  'ui.menu.love_lines': 'Love Lines',
  'ui.menu.endings': 'Ending Gallery',
  'ui.menu.bonus': 'Bonus & Extras',
  'ui.menu.settings': 'Settings',
  'ui.menu.save_title': 'Save & Return to Title',
  'ui.toast.clue': 'Clue added: {clue}',
  'ui.toast.love_line': 'Love Line collected ({style})',
  'ui.toast.outfit': 'Outfit unlocked: {outfit}',
  'ui.toast.bonus': 'Bonus unlocked: {bonus}',
  'ui.toast.board_solved': 'Deduction solved: {deduction}',
  'ui.toast.result_saved': 'Result card saved to {path} and summary copied to the clipboard.',
  'ui.toast.ad_consent_saved': 'Ad consent preference saved.',
  'ui.meter.romance': 'Romance',
  'ui.meter.trust': 'Trust',
  'ui.meter.platonic': 'Platonic bond',
  'ui.case_file.title': 'Case File',
  'ui.case_file.empty': 'No clues yet. Search the gala and listen closely.',
  'ui.case_file.progress': 'Clues recovered: {owned} / {total}',
  'ui.clue.critical': 'Critical clue',
  'ui.clue.optional': 'Optional clue',
  'ui.clue.source': 'Source: {source}',
  'ui.board.title': 'Evidence Board',
  'ui.board.intro': 'Link the clues that prove each deduction. Wrong links cost nothing and can be retried.',
  'ui.board.solved': 'Solved',
  'ui.board.unsolved': 'Unsolved',
  'ui.board.slot_empty': 'Empty slot',
  'ui.board.slot_label': 'Slot {n}',
  'ui.board.check': 'Check links',
  'ui.board.clear': 'Clear slots',
  'ui.board.hint': 'Free hint',
  'ui.board.hint_text': 'Hint: look again in Chapter {chapter} for a clue in this deduction.',
  'ui.board.correct': 'The links hold. Deduction solved.',
  'ui.board.wrong': 'Those links do not hold yet. Try again; there is no penalty.',
  'ui.board.pick_clue': 'Select a slot, then choose an owned clue.',
  'ui.board.owned_clues': 'Owned clues',
  'ui.board.required_note': 'Solve D4 before naming the thief.',
  'ui.board.select_first': 'Select a slot first, then choose a clue.',
  'ui.board.read_only': 'This deduction is already solved.',
  'ui.board.back_story': 'Back to Story',
  'ui.bonds.title': 'Relationships',
  'ui.bonds.note': 'Romance and Trust grow through the lines you choose. Milo\'s bond is platonic and uses Trust only.',
  'ui.wardrobe.title': 'Wardrobe',
  'ui.wardrobe.note': 'Outfits are cosmetic and never change stats, clues, or endings.',
  'ui.wardrobe.equip': 'Wear',
  'ui.wardrobe.equipped': 'Wearing',
  'ui.wardrobe.locked': 'Locked',
  'ui.chapters.title': 'Chapter Map',
  'ui.chapters.locked': 'Locked',
  'ui.chapters.current': 'In progress',
  'ui.chapters.completed': 'Completed',
  'ui.chapters.replay': 'Replay',
  'ui.chapters.resume': 'Resume',
  'ui.chapters.replay_complete': 'Chapter replay complete. Your main progress is unchanged.',
  'ui.chapters.replay_complete_title': 'Replay Complete',
  'ui.chapters.no_snapshot': 'Complete this chapter to replay it.',
  'ui.chapters.back_story': 'Back to Story',
  'ui.love_lines.title': 'Love Lines',
  'ui.love_lines.empty': 'No Love Lines collected yet. Every Sweet, Bold, or Mysterious line you choose is saved here.',
  'ui.style.sweet': 'Sweet',
  'ui.style.bold': 'Bold',
  'ui.style.mysterious': 'Mysterious',
  'ui.endings.title': 'Ending Gallery',
  'ui.endings.progress': 'Endings discovered: {found} / {total}',
  'ui.endings.locked': 'Locked ending',
  'ui.endings.locked_desc': 'Play the story to discover this ending.',
  'ui.result.card_title': 'Your Love Style',
  'ui.result.title.open_heart': 'The Open Heart',
  'ui.result.title.fearless_flame': 'The Fearless Flame',
  'ui.result.title.quiet_observer': 'The Quiet Observer',
  'ui.result.title.triple_threat': 'The Triple Threat',
  'ui.result.blurb.open_heart': 'You lead with warmth. Your Sweet lines build trust, open confessions, and make the Arden feel like a place where people can tell the truth.',
  'ui.result.blurb.fearless_flame': 'You lead with nerve. Your Bold lines turn tension into momentum and make every glance feel like a challenge.',
  'ui.result.blurb.quiet_observer': 'You lead with attention. Your Mysterious lines notice what others miss and turn small details into keys.',
  'ui.result.blurb.triple_threat': 'You keep the room guessing. Sweet, Bold, and Mysterious instincts balance at the top, and no single approach owns your story.',
  'ui.result.breakdown': 'Style breakdown',
  'ui.result.signature': 'Signature Love Line',
  'ui.result.closest_bond': 'Closest bond',
  'ui.result.ending': 'Ending',
  'ui.result.footer.offline': 'Played offline - Pick Your Love Lines',
  'ui.result.share': 'Share / Save Card',
  'ui.result.gallery': 'Love Lines Gallery',
  'ui.result.chapters': 'Chapter Map',
  'ui.result.title_button': 'Return to Title',
  'ui.result.share_summary': 'My Love Style is {style} ({sweet} Sweet / {bold} Bold / {mysterious} Mysterious). Ending: {ending}. Signature Love Line: "{signature}" -- Pick Your Love Lines',
  'ui.result.saved': 'Result card saved to {path} and summary copied to the clipboard.',
  'ui.result.share_failed': 'Could not save the result card in this build.',
  'ui.result.card_caption': 'Your Love Style result card preview',
  'ui.result.no_signature': 'No signature line recorded.',
  'ui.ending.reached': 'Ending reached',
  'ui.ending.title': 'Curtain Call',
  'ui.bonus.title': 'Bonus & Extras',
  'ui.bonus.note': 'Optional extras only. The full story and all six endings can be played without ads, and ads never appear during dialogue.',
  'ui.bonus.test_mode_note': 'Test mode: simulated rewarded ads use Google AdMob test IDs. No live ad requests or personal data are involved.',
  'ui.bonus.consent': 'Ad consent settings',
  'ui.bonus.consent_status': 'Current consent: {status}',
  'ui.consent.status.unknown': 'Not set',
  'ui.consent.status.personalized': 'Personalized ads allowed',
  'ui.consent.status.non_personalized': 'Non-personalized ads only',
  'ui.consent.status.none': 'No ads',
  'ui.bonus.unlocked': 'Unlocked',
  'ui.bonus.locked': 'Locked',
  'ui.bonus.watch_test_ad': 'Watch test rewarded ad',
  'ui.bonus.read_scene': 'Read bonus scene',
  'ui.bonus.equip_hint': 'Unlocked outfits can be equipped in the Wardrobe.',
  'ui.bonus.ads_disabled': 'Ads are disabled in your consent settings, so this optional bonus stays locked.',
  'ui.bonus.consent_needed': 'Choose an ad consent option before watching a test ad.',
  'ui.consent.title': 'Ad Consent (Test Mode)',
  'ui.consent.body': 'Rewarded ads are optional and only unlock bonus scenes or outfits. They never gate the story or endings. In this test-mode build, no live ads run; choose how a production build would handle ad consent. You can change this at any time.',
  'ui.consent.personalized': 'Allow personalized ads',
  'ui.consent.non_personalized': 'Non-personalized ads only',
  'ui.consent.none': 'No ads',
  'ui.ad.title': 'Test Rewarded Ad',
  'ui.ad.body': 'Simulated rewarded ad for testing only. No network request is made. Google AdMob test IDs are configured in scripts/ads_service.gd.',
  'ui.ad.id_label': 'Test rewarded ad unit: {unit}',
  'ui.ad.countdown': 'Reward unlocks in {seconds}s',
  'ui.ad.ready': 'Reward ready to claim.',
  'ui.ad.claim': 'Claim reward',
  'ui.ad.cancel': 'Close without reward',
  'ui.ad.reward_claimed': 'Reward granted. Optional bonus unlocked.',
  'ui.bonus.scene_back': 'Back to Bonus & Extras',
  'ui.settings.title': 'Settings',
  'ui.settings.audio': 'Audio',
  'ui.settings.music': 'Music volume',
  'ui.settings.sfx': 'Sound effects volume',
  'ui.settings.reading': 'Reading',
  'ui.settings.text_speed': 'Typewriter speed',
  'ui.settings.text_size': 'Text size',
  'ui.text_size.small': 'Small',
  'ui.text_size.medium': 'Medium',
  'ui.text_size.large': 'Large',
  'ui.settings.auto_advance': 'Auto-advance dialogue',
  'ui.settings.gameplay': 'Gameplay',
  'ui.settings.timed_choices': 'Optional timed choices',
  'ui.settings.timer_seconds': 'Timer length (seconds)',
  'ui.timer_option': '{seconds} seconds',
  'ui.settings.show_feedback': 'Show stat change feedback',
  'ui.settings.accessibility': 'Accessibility',
  'ui.settings.reduce_motion': 'Reduce motion',
  'ui.settings.high_contrast': 'High contrast',
  'ui.settings.haptics': 'Haptics',
  'ui.settings.language': 'Language',
  'ui.language.en': 'English',
  'ui.settings.ad_consent': 'Ad consent settings',
  'ui.settings.edit_profile': 'Edit profile',
  'ui.timer_remaining': 'Time left: {seconds}s',
  'ui.timed_expired': 'Time is up. The safe choice was selected.',
  'ui.credits.title': 'Credits & Licenses',
  'ui.credits.body': 'PICK YOUR LOVE LINES\n\nAn original Teen-rated romantic mystery visual novel.\n\nStory, characters, design, JSON schema, and tests: original project work.\n\nVisuals: original clean-silhouette vector art created for this project (adopted as the final original visual style).\n\nAudio: original procedurally synthesized music, ambience, and sound effects created for this project.\n\nEngine: Godot Engine 4.x, MIT License, Copyright (c) Godot Engine contributors.\n\nAds: test mode uses official Google AdMob test IDs only; no live ad requests are made. Reward ads unlock optional bonus content only.\n\nPackage ID: com.example.pickyourlovelines is a development placeholder pending user confirmation. The final ID must end in .pickyourlovelines.\n\nAll bundled art, audio, story, and UI are original project work; no third-party or unlicensed assets are included.',
};
for (const [k, v] of Object.entries(ui)) add(k, v);

catalog.messages = messages;
fs.writeFileSync(enPath, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
console.log('messages=' + Object.keys(messages).length);
