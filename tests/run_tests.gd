extends SceneTree
## Headless GDScript test suite for Pick Your Love Lines.
## Run with: godot --headless --path . --script tests/run_tests.gd
## Covers engine semantics (mirroring tests/story.test.mjs), all six endings,
## manual Evidence Board gate, save/load round trips, Love Style math,
## ads/consent test-mode rules, bonus rewards, localization keys, assets, and replay.

const GameStateScript = preload("res://scripts/game_state.gd")
const StoryEngineScript = preload("res://scripts/story_engine.gd")
const AdsServiceScript = preload("res://scripts/ads_service.gd")
const AudioManagerScript = preload("res://scripts/audio_manager.gd")
const ResultCardScript = preload("res://scripts/result_card.gd")
const CreatorPreviewScript = preload("res://scripts/creator_preview.gd")
const MainScript = preload("res://scripts/main.gd")

const CHARACTER_IDS := ["chr_wren", "chr_theo", "chr_dahlia", "chr_milo"]
const ROMANCEABLE_IDS := ["chr_wren", "chr_theo", "chr_dahlia"]
const CRITICAL_CLUES := ["C01", "C02", "C03", "C04", "C05", "C06", "C07", "C09", "C10", "C12", "C13", "C15", "C16"]
const OPTIONAL_CLUES := ["C08", "C11", "C14", "C17", "C18"]
const ENDING_IDS := ["E1", "E2", "E3", "E4", "E5", "E6"]
const BACKGROUNDS := [
	"bg_theatre_exterior", "bg_grand_lobby", "bg_rotunda_display",
	"bg_ballroom_masquerade", "bg_green_room", "bg_service_corridor",
	"bg_lighting_booth", "bg_prompt_desk", "bg_main_stage",
]
const EXPRESSIONS := ["neutral", "warm", "amused", "surprised", "concerned", "guarded", "vulnerable", "blush"]
const OUTFIT_IDS := ["outfit_debut", "outfit_celestes_coat", "outfit_gilded_masque", "outfit_bonus_starlight", "outfit_bonus_velvet_rose"]
const AUDIO_FILES := [
	"mus_title", "mus_gala", "mus_masquerade", "mus_investigation", "mus_suspense", "mus_romance", "mus_ending",
	"amb_gala_crowd", "amb_backstage",
	"sfx_clue_found", "sfx_outfit_unlock", "sfx_deduction_solved", "sfx_bonus_unlock", "sfx_link_correct",
	"sfx_link_wrong", "sfx_hint", "sfx_pin_place", "sfx_love_line_collected", "sfx_choice_sweet",
	"sfx_choice_bold", "sfx_choice_mysterious", "sfx_ui_tap", "sfx_ui_back", "sfx_ui_confirm",
	"sfx_ui_page", "sfx_ui_toggle", "sfx_ui_unavailable", "sfx_text_advance", "sfx_chapter_sting",
	"sfx_camera_shutter", "sfx_applause", "sfx_bell", "sfx_curtain", "sfx_footstep", "sfx_latch_click",
	"sfx_lights_out", "sfx_phone_buzz",
]

const TEAM_GROUP := {
	"ch01": "ch01_team_shared", "ch02": "ch02_team_shared", "ch03": "ch03_team_shared",
	"ch04": "ch04_team_shared", "ch07": "ch07_team_shared",
}
const TEAM_ALT := {
	"ch01": "ch01_team_wren", "ch02": "ch02_team_milo", "ch03": "ch03_team_wren",
	"ch04": "ch04_team_dahlia", "ch07": "ch07_team_wren",
}
const OBSERVE_CLUE := {
	"ch03_observe": "ch03_observe_look", "ch04_observe": "ch04_observe_take",
	"ch05_observe": "ch05_observe_stop", "ch06_observe": "ch06_observe_ask",
	"ch07_observe": "ch07_observe_read",
}
const OBSERVE_SKIP := {
	"ch03_observe": "ch03_observe_privacy", "ch04_observe": "ch04_observe_return",
	"ch05_observe": "ch05_observe_pass", "ch06_observe": "ch06_observe_nopry",
	"ch07_observe": "ch07_observe_leave",
}

var checks := 0
var failures: Array = []


func check(condition: bool, message: String) -> void:
	checks += 1
	if not condition:
		failures.append(message)
		printerr("FAIL: " + message)


func check_eq(actual, expected, message: String) -> void:
	checks += 1
	if actual != expected:
		failures.append("%s (expected %s, got %s)" % [message, str(expected), str(actual)])
		printerr("FAIL: %s (expected %s, got %s)" % [message, str(expected), str(actual)])


func default_profile() -> Dictionary:
	return {
		"name": "Tester", "pronouns": "they", "skin": 2, "face": 1,
		"eye_shape": 0, "eye_color": 3, "hair_style": 4, "hair_color": 2, "accessory": 1,
	}


func scripted_pick(node: Dictionary, config: Dictionary) -> String:
	var node_id := str(node.get("id", ""))
	if node_id.ends_with("_focus"):
		var focus_chapter := node_id.substr(0, node_id.length() - 6)
		var focus_key := str(config.get("focus", "wren"))
		var by_chapter = config.get("focusByChapter", null)
		if typeof(by_chapter) == TYPE_DICTIONARY and (by_chapter as Dictionary).has(focus_chapter):
			focus_key = str(by_chapter[focus_chapter])
		return node_id + "_" + focus_key
	if node_id.ends_with("_line"):
		return node_id + "_" + str(config.get("line", "sweet"))
	if node_id == "ch03_timed":
		return str(config.get("timedChoice", "ch03_timed_wait"))
	if node_id == "ch05_dance":
		return "ch05_dance_" + str(config.get("dance", "wren"))
	if node_id == "ch06_theo":
		return str(config.get("theoChoice", "ch06_theo_stand"))
	if node_id == "ch06_dahlia":
		return str(config.get("dahliaChoice", "ch06_dahlia_promise"))
	if node_id.ends_with("_team"):
		var team_chapter := node_id.substr(0, node_id.length() - 5)
		if config.get("group", true) == false:
			return str(TEAM_ALT.get(team_chapter, ""))
		return str(TEAM_GROUP.get(team_chapter, ""))
	if OBSERVE_CLUE.has(node_id):
		if bool(config.get("optionalClues", false)):
			return str(OBSERVE_CLUE[node_id])
		return str(OBSERVE_SKIP[node_id])
	if node_id == "ch07_accuse":
		return "ch07_accuse_" + str(config.get("accuse", "milo"))
	if node_id == "ch08_heart":
		return "ch08_choose_" + str(config.get("heart", "company"))
	check(false, "scripted_pick has no rule for choice node " + node_id)
	return ""


func run_script(config: Dictionary, opts: Dictionary = {}) -> Dictionary:
	var state = GameStateScript.new()
	var engine = StoryEngineScript.new(state)
	var auto_solve: bool = bool(opts.get("autoSolve", true))
	engine.auto_solve_deductions = auto_solve
	engine.start_new_game(default_profile())
	var trace: Array = []
	var reached_reminder := false
	var guard := 0
	while guard < 6000:
		guard += 1
		var node: Dictionary = engine.get_current_node()
		if node.is_empty():
			check(false, "run_script reached an empty node")
			break
		var node_id := str(node.get("id", ""))
		var node_type := str(node.get("type", ""))
		if node_type == "end":
			break
		if node_type == "dialogue":
			if node_id == "ch07_board_reminder":
				reached_reminder = true
				if bool(opts.get("stopAtReminder", false)):
					break
				if not auto_solve and bool(opts.get("solveBoard", true)):
					check(engine.solve_deduction("D4"), "run_script could not solve D4 on the Evidence Board at ch07_board_reminder")
			if not engine.advance_dialogue():
				check(false, "advance_dialogue failed at " + node_id)
				break
			continue
		if node_type == "choice":
			if bool(opts.get("dryRunAtHeart", false)) and node_id == "ch08_heart":
				break
			var pick: String = scripted_pick(node, config)
			trace.append({"node": node_id, "choice": pick})
			if not engine.select_choice(pick):
				check(false, "select_choice failed: %s at %s" % [pick, node_id])
				break
			continue
		check(false, "run_script hit unexpected node type '%s' at %s" % [node_type, node_id])
		break
	check(guard < 6000, "run_script terminated within guard limit")
	return {"state": state, "engine": engine, "trace": trace, "guard": guard, "reachedReminder": reached_reminder}


func free_run(run: Dictionary) -> void:
	var engine = run.get("engine", null)
	var state = run.get("state", null)
	if engine != null:
		engine.free()
	if state != null:
		state.free()


func _initialize() -> void:
	print("Running Pick Your Love Lines GDScript tests...")
	test_scripts_compile()
	test_story_catalog_and_assets()
	test_manual_deduction_requires_clues()
	test_six_endings_auto_solve()
	test_manual_board_run_and_d4_gate()
	test_save_load_round_trip()
	test_love_style_math()
	test_ads_consent_and_bonus_rewards()
	test_chapter_replay_restores_progress()
	print("Checks run: %d, failures: %d" % [checks, failures.size()])
	if failures.is_empty():
		print("ALL TESTS PASSED")
		quit(0)
	else:
		printerr("TESTS FAILED")
		quit(1)


# ---------------------------------------------------------------------------
# Script compilation guards
# ---------------------------------------------------------------------------

func test_scripts_compile() -> void:
	# Preloaded constants above force Godot to parse every gameplay/UI script.
	check(GameStateScript != null, "game_state.gd compiles")
	check(StoryEngineScript != null, "story_engine.gd compiles")
	check(AdsServiceScript != null, "ads_service.gd compiles")
	check(AudioManagerScript != null, "audio_manager.gd compiles")
	check(ResultCardScript != null, "result_card.gd compiles")
	check(CreatorPreviewScript != null, "creator_preview.gd compiles")
	check(MainScript != null, "main.gd compiles")
	# The StoryEngine autoload exposes the data/chapters API; with no chapter file
	# present it must fail cleanly instead of crashing.
	var state = GameStateScript.new()
	var engine = StoryEngineScript.new(state)
	check(engine.current_node().is_empty(), "current_node is empty before a chapter starts")
	check(not engine.choose(0), "choose fails cleanly before a chapter starts")
	check(not engine.advance(), "advance fails cleanly before a chapter starts")
	if not FileAccess.file_exists("res://data/chapters/ch01.json"):
		check(not engine.start_chapter("ch01"), "start_chapter fails cleanly when data/chapters/ch01.json is absent")
	engine.free()
	state.free()


# ---------------------------------------------------------------------------
# Story catalog, localization, and asset presence
# ---------------------------------------------------------------------------

func test_story_catalog_and_assets() -> void:
	var state = GameStateScript.new()
	var engine = StoryEngineScript.new(state)
	check_eq(engine.chapter_order, ["ch01", "ch02", "ch03", "ch04", "ch05", "ch06", "ch07", "ch08"], "eight ordered chapters")
	check_eq(engine.nodes_by_id.size(), 137, "canonical node count")
	check_eq(engine.clues_by_id.size(), 18, "clue count")
	check_eq(engine.deductions.size(), 4, "deduction count")
	check_eq(engine.outfits.size(), 5, "outfit count")
	check_eq(engine.endings.size(), 6, "ending count")
	check_eq(engine.characters_by_id.size(), 4, "character count")
	check_eq(engine.timed_choices.size(), 1, "one optional timed choice node")
	for character_id in CHARACTER_IDS:
		check(engine.characters_by_id.has(character_id), "character present: " + character_id)
		check(not engine.character_name(character_id).is_empty(), "character name localized: " + character_id)
		check(not engine.character_role(character_id).is_empty(), "character role localized: " + character_id)
	var messages: Dictionary = engine.messages
	# Localization keys for every story-facing piece of data must exist.
	for chapter_id in engine.chapter_order:
		check(messages.has(str(engine.chapters_by_id[chapter_id].get("titleKey", ""))), "chapter title key exists: " + chapter_id)
		check(messages.has(str(engine.chapters_by_id[chapter_id].get("summaryKey", ""))), "chapter summary key exists: " + chapter_id)
	var typed_love_lines := 0
	for chapter_id in engine.chapter_order:
		var chapter: Dictionary = engine.chapters_by_id[chapter_id]
		for node in chapter.get("nodes", []):
			var node_id := str(node.get("id", ""))
			if node.has("textKey"):
				check(messages.has(str(node["textKey"])), "node text key exists: " + node_id)
			if node.has("promptKey"):
				check(messages.has(str(node["promptKey"])), "prompt key exists: " + node_id)
			for choice in node.get("choices", []):
				check(messages.has(str(choice.get("textKey", ""))), "choice text key exists: " + str(choice.get("id", "")))
				if choice.has("lineType"):
					typed_love_lines += 1
					check(["sweet", "bold", "mysterious"].has(str(choice["lineType"])), "valid Love Line style on " + str(choice.get("id", "")))
	check_eq(typed_love_lines, 21, "21 typed Love Line choices")
	for clue_id in engine.clues_by_id.keys():
		check(messages.has(str(engine.clues_by_id[clue_id].get("titleKey", ""))), "clue title key exists: " + str(clue_id))
		check(messages.has(str(engine.clues_by_id[clue_id].get("summaryKey", ""))), "clue summary key exists: " + str(clue_id))
		check(messages.has(str(engine.clues_by_id[clue_id].get("sourceKey", ""))), "clue source key exists: " + str(clue_id))
	for deduction in engine.deductions:
		for key_name in ["titleKey", "questionKey", "conclusionKey"]:
			check(messages.has(str(deduction.get(key_name, ""))), "deduction key exists: " + str(deduction.get("id", "")))
	for outfit in engine.outfits:
		check(messages.has(str(outfit.get("nameKey", ""))), "outfit name key exists: " + str(outfit.get("id", "")))
		check(messages.has(str(outfit.get("descriptionKey", ""))), "outfit description key exists: " + str(outfit.get("id", "")))
	for ending in engine.endings:
		check(messages.has(str(ending.get("nameKey", ""))), "ending name key exists: " + str(ending.get("id", "")))
		check(messages.has(str(ending.get("summaryKey", ""))), "ending summary key exists: " + str(ending.get("id", "")))
	for reward in engine.bonus.get("rewards", []):
		check(messages.has(str(reward.get("nameKey", ""))), "bonus name key exists: " + str(reward.get("id", "")))
		check(messages.has(str(reward.get("descriptionKey", ""))), "bonus description key exists: " + str(reward.get("id", "")))
	var scene: Dictionary = engine.bonus.get("scene", {})
	check(not (scene.get("bodyKeys", []) as Array).is_empty(), "bonus scene body keys exist")
	for key in scene.get("bodyKeys", []):
		check(messages.has(str(key)), "bonus scene key exists: " + str(key))
	for ui_key in ["ui.case_file.progress", "ui.timer_option", "ui.endings.progress", "ui.result.title.triple_threat", "ui.result.share_summary"]:
		check(messages.has(ui_key), "UI key exists: " + ui_key)

	# Original art and audio assets must be present in the project.
	for bg_id in BACKGROUNDS:
		check(FileAccess.file_exists(engine.background_path(bg_id)), "background exists: " + bg_id)
	for character in engine.story.get("characters", []):
		var cid := str(character.get("id", ""))
		var short_id := cid.substr(4)
		for expr_id in EXPRESSIONS:
			check(FileAccess.file_exists("res://assets/characters/%s_%s.svg" % [short_id, expr_id]), "portrait exists: %s_%s" % [short_id, expr_id])
	for outfit_id in OUTFIT_IDS:
		check(FileAccess.file_exists("res://assets/characters/protagonist_%s.svg" % outfit_id), "protagonist outfit exists: " + outfit_id)
		check(engine.outfits_by_id.has(outfit_id), "outfit data exists: " + outfit_id)
	for audio_id in AUDIO_FILES:
		check(FileAccess.file_exists("res://assets/audio/%s.wav" % audio_id), "audio asset exists: " + audio_id)
	check(FileAccess.file_exists("res://icon.svg"), "app icon exists")
	engine.free()
	state.free()


# ---------------------------------------------------------------------------
# Deduction solver semantics
# ---------------------------------------------------------------------------

func test_manual_deduction_requires_clues() -> void:
	var state = GameStateScript.new()
	var engine = StoryEngineScript.new(state)
	engine.auto_solve_deductions = false
	check(not engine.solve_deduction("D1"), "D1 cannot be solved without clues")
	check(not engine.solve_deduction("D4"), "D4 cannot be solved without clues")
	check(not engine.solve_deduction("D_UNKNOWN"), "unknown deduction cannot be solved")
	state.add_clue("C03")
	check(not engine.solve_deduction("D1"), "D1 requires both C03 and C06")
	check(not engine.clues_owned_for_deduction("D1"), "D1 pair not complete with one clue")
	state.add_clue("C06")
	check(engine.clues_owned_for_deduction("D1"), "D1 pair complete with C03+C06")
	check(engine.solve_deduction("D1"), "D1 solves once both clues are owned")
	check(state.has_flag("flag.ch03.d1_solved"), "D1 sets its flag")
	check(engine.is_deduction_solved("D1"), "D1 recorded as solved")
	check(not engine.solve_deduction("D1"), "D1 cannot be solved twice")
	# D4 needs all three pairs.
	state.add_clue("C10")
	state.add_clue("C07")
	state.add_clue("C01")
	state.add_clue("C05")
	check(not engine.solve_deduction("D4"), "D4 still locked without C15+C13")
	state.add_clue("C15")
	state.add_clue("C13")
	check(engine.solve_deduction("D4"), "D4 solves once all three pairs are owned")
	check(state.has_flag("flag.ch07.d4_solved"), "D4 sets the board gate flag")
	# Auto-solve helper: owning C15+C13 (added for D4 above) also completes D3.
	check(not engine.is_deduction_solved("D3"), "D3 is not auto-solved while auto_solve_deductions is off")
	check_eq(engine.solve_eligible_deductions(), ["D3"], "auto-solve finds D3 once C15+C13 are owned")
	check(engine.is_deduction_solved("D3"), "D3 recorded as solved by auto-solve")
	check_eq(engine.solve_eligible_deductions(), [], "no eligible deductions remain before C09+C02")
	state.add_clue("C09")
	state.add_clue("C02")
	check_eq(engine.solve_eligible_deductions(), ["D2"], "auto-solve finds D2 once C09+C02 are owned")
	check(engine.is_deduction_solved("D2"), "D2 recorded as solved by auto-solve")
	check_eq(engine.solve_eligible_deductions(), [], "all deductions solved by auto-solve")
	engine.free()
	state.free()


# ---------------------------------------------------------------------------
# Six endings under the reference auto-solve semantics
# ---------------------------------------------------------------------------

func test_six_endings_auto_solve() -> void:
	var e6_focus := {"ch01": "wren", "ch02": "theo", "ch03": "dahlia", "ch04": "milo", "ch06": "wren", "ch07": "theo"}
	var cases := [
		{"label": "E1", "expected": "E1", "config": {"focus": "wren", "dance": "wren", "optionalClues": false, "accuse": "milo", "heart": "wren"}},
		{"label": "E2", "expected": "E2", "config": {"focus": "theo", "dance": "theo", "optionalClues": false, "accuse": "milo", "heart": "theo"}},
		{"label": "E3", "expected": "E3", "config": {"focus": "dahlia", "dance": "dahlia", "optionalClues": false, "accuse": "milo", "heart": "dahlia"}},
		{"label": "E4", "expected": "E4", "config": {"focusByChapter": e6_focus, "dance": "dahlia", "optionalClues": false, "accuse": "milo", "heart": "company"}},
		{"label": "E5-theo", "expected": "E5", "config": {"focus": "wren", "optionalClues": false, "accuse": "theo", "heart": "company"}},
		{"label": "E5-dahlia", "expected": "E5", "config": {"focus": "theo", "optionalClues": true, "accuse": "dahlia", "heart": "company"}},
		{"label": "E6", "expected": "E6", "config": {"focusByChapter": e6_focus, "dance": "dahlia", "optionalClues": true, "accuse": "milo", "heart": "final"}},
	]
	for case in cases:
		var label := str(case["label"])
		var expected := str(case["expected"])
		var run := run_script(case["config"])
		var state = run["state"]
		var engine = run["engine"]
		var trace: Array = run["trace"]
		check_eq(engine.get_current_ending_id(), expected, label + " ending id")
		check(engine.is_at_ending(), label + " at ending node")
		check_eq(str(state.s["run"].get("last_ending_id", "")), expected, label + " last_ending_id recorded")
		check((state.s["collection"]["endings"] as Array).has(expected), label + " ending added to gallery collection")
		check_eq((state.s["run"]["completed_chapters"] as Array).size(), 8, label + " completes all eight chapters")
		check_eq((state.s["run"]["deductions"] as Array).size(), 4, label + " auto-solves D1-D4")
		for deduction_id in ["D1", "D2", "D3", "D4"]:
			check(engine.is_deduction_solved(deduction_id), label + " solved " + deduction_id)
		check(state.has_flag("flag.ch07.d4_solved"), label + " D4 flag set")
		for clue_id in CRITICAL_CLUES:
			check(state.has_clue(clue_id), label + " owns critical clue " + clue_id)
		check_eq((state.s["run"]["love_lines"] as Array).size(), 7, label + " collects seven Love Lines")
		var style_total := 0
		for style_key in ["sweet", "bold", "mysterious"]:
			style_total += int(state.s["run"]["style_counts"][style_key])
		check_eq(style_total, 7, label + " style counts sum to seven")
		if expected == "E5":
			var reached_heart := false
			for entry in trace:
				if str(entry["node"]) == "ch08_heart":
					reached_heart = true
			check(not reached_heart, label + " skips ch08_heart")
		if expected == "E6":
			for clue_id in OPTIONAL_CLUES:
				check(state.has_clue(clue_id), "E6 owns optional clue " + clue_id)
			for character_id in CHARACTER_IDS:
				check(state.get_meter(character_id, "trust") >= 60, "E6 trust >= 60 for " + character_id)
		free_run(run)
	# Timed choice timeout path and both timed choices lead to the same story point.
	for timed_choice in ["ch03_timed_wait", "ch03_timed_press"]:
		var base_config := {"focus": "wren", "dance": "wren", "optionalClues": false, "accuse": "milo", "heart": "wren", "timedChoice": timed_choice}
		var timed_run := run_script(base_config)
		check_eq(timed_run["engine"].get_current_ending_id(), "E1", "timed choice " + timed_choice + " still reaches E1")
		free_run(timed_run)
	var timed_state = GameStateScript.new()
	var timed_engine = StoryEngineScript.new(timed_state)
	var timed_cfg: Dictionary = timed_engine.get_timed_config("ch03_timed")
	check_eq(int(timed_cfg.get("seconds", 0)), 15, "timed node default is 15 seconds")
	check_eq(str(timed_cfg.get("defaultChoiceId", "")), "ch03_timed_wait", "timed node default choice")
	timed_engine.free()
	timed_state.free()


# ---------------------------------------------------------------------------
# Manual Evidence Board play (auto-solve disabled, as in the game UI)
# ---------------------------------------------------------------------------

func test_manual_board_run_and_d4_gate() -> void:
	var e1_config := {"focus": "wren", "dance": "wren", "optionalClues": false, "accuse": "milo", "heart": "wren"}
	# Full manual run: only D4 is solved (on the board at the gate), proving
	# the engine does not auto-solve when the UI disables it, and the story
	# still reaches the same ending with zero rewarded ads.
	var manual := run_script(e1_config, {"autoSolve": false, "solveBoard": true})
	var manual_state = manual["state"]
	var manual_engine = manual["engine"]
	check_eq(manual_engine.get_current_ending_id(), "E1", "manual-board run reaches E1")
	check(manual_state.has_flag("flag.ch07.d4_solved"), "manual-board run solves D4 at the gate")
	check(not manual_state.has_flag("flag.ch03.d1_solved"), "manual-board run leaves D1 for the player")
	check(not manual_engine.is_deduction_solved("D1"), "manual-board run does not auto-solve D1")
	check_eq(manual_state.s["collection"]["bonus_unlocked"], [], "story run grants no ad-only bonus")
	free_run(manual)

	# Gate test: without D4 the story loops on ch07_board_reminder forever.
	var gated := run_script(e1_config, {"autoSolve": false, "stopAtReminder": true})
	var g_state = gated["state"]
	var g_engine = gated["engine"]
	check(bool(gated["reachedReminder"]), "script reaches ch07_board_reminder")
	check_eq(str(g_engine.get_current_node().get("id", "")), "ch07_board_reminder", "current node is the board reminder")
	check(not g_engine.is_deduction_solved("D4"), "D4 is unsolved at the reminder")
	check(not g_state.has_flag("flag.ch07.d4_solved"), "D4 flag is unset at the reminder")
	check(g_engine.clues_owned_for_deduction("D4"), "all D4 clues are owned by ch07")
	check(g_engine.advance_dialogue(), "advance from reminder enters the gate")
	check_eq(str(g_engine.get_current_node().get("id", "")), "ch07_board_reminder", "gate loops back to the reminder without D4")
	check(g_engine.advance_dialogue(), "tapping again stays in the loop")
	check_eq(str(g_engine.get_current_node().get("id", "")), "ch07_board_reminder", "still gated without D4")
	check(g_engine.solve_deduction("D4"), "player solves D4 on the board")
	check(g_state.has_flag("flag.ch07.d4_solved"), "solving D4 sets the gate flag")
	check(g_engine.advance_dialogue(), "advance passes the gate once D4 is solved")
	check_eq(str(g_engine.get_current_node().get("id", "")), "ch07_accuse", "gate opens the accusation after D4")
	free_run(gated)


# ---------------------------------------------------------------------------
# Save / load round trip
# ---------------------------------------------------------------------------

func test_save_load_round_trip() -> void:
	var save_path := "user://test_savegame_roundtrip.json"
	var bad_version_path := "user://test_savegame_bad_version.json"
	var state = GameStateScript.new()
	var profile := {"name": "Rowan", "pronouns": "she", "skin": 4, "face": 2, "eye_shape": 1, "eye_color": 4, "hair_style": 5, "hair_color": 4, "accessory": 4}
	state.new_game(profile)
	var settings: Dictionary = state.get_settings()
	settings["music_volume"] = 0.35
	settings["sfx_volume"] = 0.9
	settings["text_speed"] = 54.0
	settings["auto_advance"] = true
	settings["timed_choices"] = true
	settings["timer_seconds"] = 20
	settings["show_feedback"] = false
	settings["reduce_motion"] = true
	settings["high_contrast"] = true
	settings["haptics"] = false
	settings["text_size"] = "large"
	state.s["ads_consent"] = "non_personalized"
	state.s["run"]["current_chapter_id"] = "ch03"
	state.s["run"]["current_node_id"] = "ch03_n02"
	state.s["run"]["background_id"] = "bg_green_room"
	state.s["run"]["music_id"] = "mus_investigation"
	state.adjust_meter("chr_wren", "romance", 15)
	state.adjust_meter("chr_wren", "trust", -5)
	state.add_clue("C01")
	state.set_flag("flag.ch01.met_wren")
	state.add_love_line({"id": "ch01_line_sweet", "textKey": "choice.ch01_line_sweet", "lineType": "sweet"}, "ch01_line", "ch01")
	state.add_love_line({"id": "ch02_line_sweet", "textKey": "choice.ch02_line_sweet", "lineType": "sweet"}, "ch02_line", "ch02")
	state.record_deduction("D1", "flag.ch03.d1_solved")
	state.unlock_outfit("outfit_celestes_coat")
	state.equip_outfit("outfit_celestes_coat")
	state.unlock_bonus("bonus_scene_after_hours")
	state.unlock_bonus("outfit_bonus_starlight", "outfit_bonus_starlight")
	state.record_ending("E2")
	var expected_style: Dictionary = state.compute_love_style()
	check(not state.has_save(save_path), "test save path is initially absent")
	check(state.save_game(save_path), "save_game writes the round-trip save")
	check(state.has_save(save_path), "saved file exists")

	var loaded = GameStateScript.new()
	check(loaded.load_game(save_path), "load_game reads the round-trip save")
	check_eq(str(loaded.s["profile"]["name"]), "Rowan", "profile name survives save/load")
	check_eq(str(loaded.s["profile"]["pronouns"]), "she", "profile pronouns survive save/load")
	check_eq(int(loaded.s["profile"]["skin"]), 4, "profile skin survives save/load")
	check_eq(int(loaded.s["profile"]["face"]), 2, "profile face survives save/load")
	check_eq(int(loaded.s["profile"]["eye_shape"]), 1, "profile eye shape survives save/load")
	check_eq(int(loaded.s["profile"]["eye_color"]), 4, "profile eye color survives save/load")
	check_eq(int(loaded.s["profile"]["hair_style"]), 5, "profile hair style survives save/load")
	check_eq(int(loaded.s["profile"]["hair_color"]), 4, "profile hair color survives save/load")
	check_eq(int(loaded.s["profile"]["accessory"]), 4, "profile accessory survives save/load")
	var loaded_settings: Dictionary = loaded.get_settings()
	check(is_equal_approx(float(loaded_settings["music_volume"]), 0.35), "music volume survives save/load")
	check(is_equal_approx(float(loaded_settings["sfx_volume"]), 0.9), "sfx volume survives save/load")
	check(is_equal_approx(float(loaded_settings["text_speed"]), 54.0), "text speed survives save/load")
	check_eq(bool(loaded_settings["auto_advance"]), true, "auto_advance survives save/load")
	check_eq(bool(loaded_settings["timed_choices"]), true, "timed_choices survives save/load")
	check_eq(int(loaded_settings["timer_seconds"]), 20, "timer_seconds survives save/load")
	check_eq(bool(loaded_settings["show_feedback"]), false, "show_feedback survives save/load")
	check_eq(bool(loaded_settings["reduce_motion"]), true, "reduce_motion survives save/load")
	check_eq(bool(loaded_settings["high_contrast"]), true, "high_contrast survives save/load")
	check_eq(bool(loaded_settings["haptics"]), false, "haptics survives save/load")
	check_eq(str(loaded_settings["text_size"]), "large", "text_size survives save/load")
	check_eq(str(loaded.s["ads_consent"]), "non_personalized", "ads consent survives save/load")
	check_eq(str(loaded.s["run"]["current_chapter_id"]), "ch03", "current chapter survives save/load")
	check_eq(str(loaded.s["run"]["current_node_id"]), "ch03_n02", "current node survives save/load")
	check_eq(str(loaded.s["run"]["background_id"]), "bg_green_room", "background survives save/load")
	check_eq(str(loaded.s["run"]["music_id"]), "mus_investigation", "music survives save/load")
	check_eq(int(loaded.get_meter("chr_wren", "romance")), 35, "romance meter survives save/load")
	check_eq(int(loaded.get_meter("chr_wren", "trust")), 25, "trust meter survives save/load")
	check_eq(typeof(loaded.s["run"]["meters"]["chr_wren"]["romance"]), TYPE_INT, "loaded meters are ints")
	check_eq(loaded.s["run"]["clues"], ["C01"], "clues survive save/load")
	check(loaded.has_flag("flag.ch01.met_wren"), "memory flag survives save/load")
	check_eq(int(loaded.s["run"]["style_counts"]["sweet"]), 2, "style counts survive save/load (sweet)")
	check_eq(int(loaded.s["run"]["style_counts"]["bold"]), 0, "style counts survive save/load (bold)")
	check_eq(int(loaded.s["run"]["style_counts"]["mysterious"]), 0, "style counts survive save/load (mysterious)")
	check_eq(typeof(loaded.s["run"]["style_counts"]["sweet"]), TYPE_INT, "loaded style counts are ints")
	check_eq((loaded.s["run"]["love_lines"] as Array).size(), 2, "run love lines survive save/load")
	check_eq((loaded.s["collection"]["love_lines"] as Array).size(), 2, "gallery love lines survive save/load")
	check_eq(loaded.s["run"]["deductions"], ["D1"], "deductions survive save/load")
	check(loaded.has_flag("flag.ch03.d1_solved"), "deduction flag survives save/load")
	check(loaded.s["run"]["unlocked_outfits"].has("outfit_debut"), "debut outfit present after load")
	check(loaded.s["run"]["unlocked_outfits"].has("outfit_celestes_coat"), "story outfit survives save/load")
	check(loaded.s["run"]["unlocked_outfits"].has("outfit_bonus_starlight"), "bonus outfit survives save/load")
	check_eq(str(loaded.s["run"]["selected_outfit"]), "outfit_celestes_coat", "equipped outfit survives save/load")
	check(loaded.s["collection"]["bonus_unlocked"].has("bonus_scene_after_hours"), "bonus scene unlock survives save/load")
	check(loaded.s["collection"]["bonus_unlocked"].has("outfit_bonus_starlight"), "bonus outfit unlock survives save/load")
	check(loaded.s["collection"]["endings"].has("E2"), "ending collection survives save/load")
	check_eq(str(loaded.s["run"]["last_ending_id"]), "E2", "last ending survives save/load")
	var loaded_style: Dictionary = loaded.compute_love_style()
	check_eq(str(loaded_style["slug"]), str(expected_style["slug"]), "love style slug identical after load")
	check_eq(int(loaded_style["sweet"]), 2, "love style counts identical after load")
	check_eq(str(loaded_style["signature"]["choiceId"]), "ch02_line_sweet", "latest dominant Love Line is the signature")

	check(not loaded.load_game("user://test_savegame_missing_98765.json"), "missing save fails cleanly")
	var bad_file = FileAccess.open(bad_version_path, FileAccess.WRITE)
	bad_file.store_string("{\"save_version\": 99}")
	bad_file.close()
	check(not loaded.load_game(bad_version_path), "unsupported save version is rejected")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(save_path))
	DirAccess.remove_absolute(ProjectSettings.globalize_path(bad_version_path))
	check(not state.has_save(save_path), "round-trip save file cleaned up")
	check(not loaded.s.is_empty(), "rejected load keeps existing state intact")
	loaded.free()
	state.free()


# ---------------------------------------------------------------------------
# Love Style math
# ---------------------------------------------------------------------------

func test_love_style_math() -> void:
	var state = GameStateScript.new()
	var empty_style: Dictionary = state.compute_love_style()
	check_eq(str(empty_style["slug"]), "triple_threat", "zero Love Lines gives balanced triple_threat style")
	check_eq(str(empty_style["titleKey"]), "ui.result.title.triple_threat", "style title key")

	var run: Dictionary = state.s["run"]
	run["style_counts"] = {"sweet": 4, "bold": 2, "mysterious": 1}
	run["love_lines"] = [
		{"choiceId": "a", "nodeId": "n1", "chapterId": "ch01", "lineType": "sweet", "textKey": "choice.ch01_line_sweet"},
		{"choiceId": "b", "nodeId": "n2", "chapterId": "ch02", "lineType": "bold", "textKey": "choice.ch02_line_bold"},
		{"choiceId": "c", "nodeId": "n3", "chapterId": "ch03", "lineType": "sweet", "textKey": "choice.ch03_line_sweet"},
		{"choiceId": "d", "nodeId": "n4", "chapterId": "ch04", "lineType": "mysterious", "textKey": "choice.ch04_line_mysterious"},
	]
	var sweet_style: Dictionary = state.compute_love_style()
	check_eq(str(sweet_style["slug"]), "open_heart", "sweet majority gives open_heart")
	check_eq(str(sweet_style["signature"]["choiceId"]), "c", "signature is the latest line of the dominant style")
	check_eq(int(sweet_style["total"]), 7, "love style total counts all Love Lines")
	check_eq(int(sweet_style["percentages"]["sweet"]), 57, "sweet percentage rounded")

	run["style_counts"] = {"sweet": 1, "bold": 5, "mysterious": 1}
	check_eq(str(state.compute_love_style()["slug"]), "fearless_flame", "bold majority gives fearless_flame")
	run["style_counts"] = {"sweet": 1, "bold": 1, "mysterious": 5}
	check_eq(str(state.compute_love_style()["slug"]), "quiet_observer", "mysterious majority gives quiet_observer")
	run["style_counts"] = {"sweet": 3, "bold": 3, "mysterious": 1}
	check_eq(str(state.compute_love_style()["slug"]), "triple_threat", "top tie gives triple_threat")

	# Closest bond tie-break: highest trust, then highest romance; Milo has no romance meter.
	run["meters"]["chr_wren"]["trust"] = 70
	run["meters"]["chr_wren"]["romance"] = 60
	run["meters"]["chr_dahlia"]["trust"] = 70
	run["meters"]["chr_dahlia"]["romance"] = 40
	run["meters"]["chr_theo"]["trust"] = 20
	run["meters"]["chr_milo"]["trust"] = 70
	var bond_style: Dictionary = state.compute_love_style()
	check_eq(str(bond_style["closestBond"]), "chr_wren", "closest bond tie-breaks on romance")
	check_eq(int(bond_style["closestTrust"]), 70, "closest bond trust value")
	check_eq(int(bond_style["closestRomance"]), 60, "closest bond romance value")
	run["meters"]["chr_milo"]["trust"] = 90
	check_eq(str(state.compute_love_style()["closestBond"]), "chr_milo", "Milo can be the closest platonic bond")
	state.free()


# ---------------------------------------------------------------------------
# Ads, consent, and optional bonus rewards (test mode, zero live requests)
# ---------------------------------------------------------------------------

func test_ads_consent_and_bonus_rewards() -> void:
	var ads = AdsServiceScript.new()
	check(ads.is_test_mode(), "ads adapter is in test mode")
	check_eq(ads.static_app_id(), "ca-app-pub-3940256099942544~3347511713", "official AdMob test app id")
	check_eq(ads.static_rewarded_unit_id(), "ca-app-pub-3940256099942544/5224354917", "official AdMob test rewarded unit id")
	var session: Dictionary = ads.create_test_session("bonus_scene_after_hours")
	check_eq(bool(session.get("liveRequest", true)), false, "test ad session makes no live request")
	check_eq(bool(session.get("testMode", false)), true, "test ad session flagged as test mode")
	check(not ads.can_request_rewarded_ad("unknown"), "unknown consent cannot request ads")
	check(not ads.can_request_rewarded_ad("none"), "no-ads consent blocks rewarded ads")
	check(not ads.can_request_rewarded_ad("bogus"), "invalid consent blocks rewarded ads")
	check(ads.can_request_rewarded_ad("personalized"), "personalized consent allows optional rewarded ads")
	check(ads.can_request_rewarded_ad("non_personalized"), "non-personalized consent allows optional rewarded ads")
	check_eq(ads.consent_status_key("personalized"), "ui.consent.status.personalized", "personalized consent label key")
	check_eq(ads.consent_status_key("non_personalized"), "ui.consent.status.non_personalized", "non-personalized consent label key")
	check_eq(ads.consent_status_key("none"), "ui.consent.status.none", "no-ads consent label key")
	check_eq(ads.consent_status_key("unknown"), "ui.consent.status.unknown", "unknown consent label key")
	check(ads.is_valid_consent("none"), "none is a valid stored consent value")
	check(not ads.is_valid_consent("live_ads"), "arbitrary consent strings are rejected")

	var state = GameStateScript.new()
	var engine = StoryEngineScript.new(state)
	engine.auto_solve_deductions = false
	check_eq(engine.bonus_rewards_by_id.size(), 3, "exactly three optional bonus rewards")
	check_eq(str(engine.bonus_rewards_by_id["bonus_scene_after_hours"]["kind"]), "scene", "bonus scene reward kind")
	check_eq(str(engine.bonus_rewards_by_id["outfit_bonus_starlight"]["kind"]), "outfit", "bonus outfit reward kind")
	check_eq(str(engine.bonus_rewards_by_id["outfit_bonus_velvet_rose"]["kind"]), "outfit", "second bonus outfit reward kind")
	# Starting state has no bonus content and a fully playable story.
	check(not state.has_bonus("bonus_scene_after_hours"), "bonus scene locked by default")
	check(not state.s["run"]["unlocked_outfits"].has("outfit_bonus_starlight"), "bonus outfit locked by default")
	var scene_claim: Dictionary = engine.claim_rewarded_bonus("bonus_scene_after_hours")
	check(bool(scene_claim.get("ok", false)), "bonus scene can be claimed")
	check_eq(bool(scene_claim.get("isNew", false)), true, "first bonus scene claim is new")
	check(state.has_bonus("bonus_scene_after_hours"), "bonus scene unlocked in collection")
	check(not state.s["run"]["unlocked_outfits"].has("outfit_bonus_starlight"), "scene claim does not unlock outfits")
	var events: Array = engine.consume_events()
	var saw_bonus_event := false
	for event in events:
		if str(event.get("type", "")) == "bonus" and str(event.get("bonusId", "")) == "bonus_scene_after_hours":
			saw_bonus_event = true
	check(saw_bonus_event, "bonus unlock emits a bonus event")
	var repeat_claim: Dictionary = engine.claim_rewarded_bonus("bonus_scene_after_hours")
	check_eq(bool(repeat_claim.get("ok", false)), true, "repeat claim still reports ok")
	check_eq(bool(repeat_claim.get("isNew", true)), false, "repeat claim is not new")
	var outfit_claim: Dictionary = engine.claim_rewarded_bonus("outfit_bonus_starlight")
	check(bool(outfit_claim.get("ok", false)), "bonus outfit can be claimed")
	check(state.has_bonus("outfit_bonus_starlight"), "bonus outfit recorded in collection")
	check(state.s["run"]["unlocked_outfits"].has("outfit_bonus_starlight"), "bonus outfit unlocked for the run")
	check(state.s["collection"]["unlocked_outfits"].has("outfit_bonus_starlight"), "bonus outfit unlocked in collection")
	check(state.equip_outfit("outfit_bonus_starlight"), "bonus outfit can be equipped")
	check_eq(str(state.s["run"]["selected_outfit"]), "outfit_bonus_starlight", "selected outfit updated")
	check(not state.equip_outfit("outfit_bonus_velvet_rose"), "locked bonus outfit cannot be equipped")
	var unknown_claim: Dictionary = engine.claim_rewarded_bonus("not_a_reward")
	check(not bool(unknown_claim.get("ok", true)), "unknown reward id fails cleanly")
	check_eq(state.s["run"]["clues"], [], "claiming bonuses grants no clues")
	check_eq((state.s["run"]["deductions"] as Array).size(), 0, "claiming bonuses solves no deductions")
	check_eq((state.s["collection"]["endings"] as Array).size(), 0, "claiming bonuses unlocks no ending")
	engine.free()
	state.free()


# ---------------------------------------------------------------------------
# Chapter replay snapshot / restore
# ---------------------------------------------------------------------------

func test_chapter_replay_restores_progress() -> void:
	var e1_config := {"focus": "wren", "dance": "wren", "optionalClues": false, "accuse": "milo", "heart": "wren"}
	var fresh = GameStateScript.new()
	var fresh_engine = StoryEngineScript.new(fresh)
	fresh_engine.auto_solve_deductions = true
	fresh_engine.start_new_game(default_profile())
	check(not fresh_engine.start_chapter_replay("ch01"), "replay is unavailable before a chapter is completed")
	fresh_engine.free()
	fresh.free()

	var run := run_script(e1_config)
	var state = run["state"]
	var engine = run["engine"]
	check_eq(engine.get_current_ending_id(), "E1", "main run reaches E1 before replay")
	var snapshots: Dictionary = state.s["run"]["chapter_snapshots"]
	check(snapshots.has("ch01"), "ch01 snapshot captured at chapter start")
	check(snapshots.has("ch08"), "ch08 snapshot captured at chapter start")
	var ending_node_id := str(state.s["run"]["current_node_id"])
	check(engine.start_chapter_replay("ch01"), "completed ch01 can be replayed")
	check_eq(bool(state.s["run"]["is_replay"]), true, "replay flag active")
	check_eq(str(state.s["run"]["current_chapter_id"]), "ch01", "replay starts in ch01")
	check(not (state.s["run"]["replay_backup"] as Dictionary).is_empty(), "replay backup saved")
	var replay_result: Dictionary = {}
	var guard := 0
	while guard < 800:
		guard += 1
		var consumed: Dictionary = engine.consume_replay_result()
		if not consumed.is_empty():
			replay_result = consumed
			break
		var node: Dictionary = engine.get_current_node()
		var node_type := str(node.get("type", ""))
		if node_type == "dialogue":
			engine.advance_dialogue()
			continue
		if node_type == "choice":
			engine.select_choice(scripted_pick(node, e1_config))
			continue
		break
	check(not replay_result.is_empty(), "ch01 replay produces a replay result")
	check_eq(bool(replay_result.get("replay", false)), true, "replay result is flagged as replay")
	check_eq(str(replay_result.get("chapterId", "")), "ch01", "replay result chapter id")
	check_eq(str(replay_result.get("endingId", "")), "", "non-final chapter replay has no ending id")
	check_eq(bool(state.s["run"]["is_replay"]), false, "main run restored after replay")
	check_eq(str(state.s["run"]["current_chapter_id"]), "ch08", "restored to ch08")
	check_eq(str(state.s["run"]["current_node_id"]), ending_node_id, "restored to the ending node")
	check_eq(str(engine.get_current_ending_id()), "E1", "main ending remains E1 after replay")
	check_eq(str(state.s["run"]["last_ending_id"]), "E1", "last ending unchanged after replay")
	check((state.s["collection"]["endings"] as Array).has("E1"), "ending collection unchanged after replay")
	check(state.s["run"]["chapter_snapshots"].has("ch02"), "chapter snapshots survive replay")
	var restored_deductions: Array = state.s["run"]["deductions"]
	for deduction_id in ["D1", "D2", "D3", "D4"]:
		check(restored_deductions.has(deduction_id), "main-run deduction preserved after replay: " + deduction_id)
	free_run(run)
