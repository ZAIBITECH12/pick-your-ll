extends SceneTree
## Headless GDScript test suite for Pick Your Love Lines — Season 1.
## Run with: godot --headless --path . --script tests/run_tests.gd

const GameStateScript = preload("res://scripts/game_state.gd")
const StoryEngineScript = preload("res://scripts/story_engine.gd")
const AdsServiceScript = preload("res://scripts/ads_service.gd")
const AudioManagerScript = preload("res://scripts/audio_manager.gd")
const ResultCardScript = preload("res://scripts/result_card.gd")
const CreatorPreviewScript = preload("res://scripts/creator_preview.gd")
const MainScript = preload("res://scripts/main.gd")

const CHARACTER_IDS := ["chr_daniel", "chr_julian", "chr_elena"]
const CRITICAL_CLUES := ["C01", "C02", "C03", "C05", "C07"]
const ENDING_IDS := ["E1", "E2", "E3", "E4"]
const BACKGROUNDS := [
	"bg_title", "bg_gallery_exterior", "bg_grand_gallery", "bg_harbor_cafe",
	"bg_estate_conservatory", "bg_restoration_studio", "bg_vault_corridor", "bg_balcony_finale",
]
const CHAR_FILES := ["maya", "daniel", "julian", "elena"]
const SPRITE_EXPRS := ["neutral", "happy", "sad", "blush"]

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


func run_path(picks: Dictionary) -> Dictionary:
	var state = GameStateScript.new()
	var engine = StoryEngineScript.new(state)
	engine.auto_solve_deductions = false
	engine.start_new_game({"name": "Maya", "pronouns": "she"})
	var guard := 0
	while guard < 1000:
		guard += 1
		var node: Dictionary = engine.get_current_node()
		if node.is_empty():
			check(false, "empty node encountered")
			break
		var ntype := str(node.get("type", ""))
		if ntype == "end":
			break
		if ntype == "dialogue":
			check(engine.advance_dialogue(), "advance_dialogue at " + str(node.get("id", "")))
			continue
		if ntype == "choice":
			var nid := str(node.get("id", ""))
			var avail: Array = engine.available_choices()
			check(avail.size() >= (1 if nid == "ch03_heart" else 2), "valid choice count at " + nid)
			var pick := str(picks.get(nid, avail[0]["id"]))
			check(engine.select_choice(pick), "select_choice %s at %s" % [pick, nid])
			continue
		check(false, "unexpected node type: " + ntype)
		break
	check(guard < 1000, "run_path finished within guard")
	return {"state": state, "engine": engine}


func _initialize() -> void:
	print("Running Pick Your Love Lines Season 1 GDScript tests...")
	test_scripts_and_assets()
	test_all_four_endings_and_life_pillars()
	test_deduction_board_rules()
	test_save_load_and_settings()
	test_ads_test_mode_only()
	test_chapter_replay()
	print("Checks run: %d, failures: %d" % [checks, failures.size()])
	if failures.is_empty():
		print("ALL TESTS PASSED")
		quit(0)
	else:
		printerr("TESTS FAILED")
		quit(1)


func test_scripts_and_assets() -> void:
	check(GameStateScript != null, "game_state.gd compiles")
	check(StoryEngineScript != null, "story_engine.gd compiles")
	check(AdsServiceScript != null, "ads_service.gd compiles")
	check(AudioManagerScript != null, "audio_manager.gd compiles")
	check(ResultCardScript != null, "result_card.gd compiles")
	check(CreatorPreviewScript != null, "creator_preview.gd compiles")
	check(MainScript != null, "main.gd compiles")

	var state = GameStateScript.new()
	var engine = StoryEngineScript.new(state)
	check_eq(engine.chapter_order, ["ch01", "ch02", "ch03"], "three Season 1 chapters")
	check_eq(engine.clues_by_id.size(), 8, "eight clues")
	check_eq(engine.deductions.size(), 2, "two deductions")
	check_eq(engine.endings.size(), 4, "four endings")
	check_eq(engine.characters_by_id.size(), 3, "three NPCs")
	for bg_id in BACKGROUNDS:
		check(FileAccess.file_exists(engine.background_path(bg_id)), "bg exists: " + bg_id)
	for who in CHAR_FILES:
		for e in SPRITE_EXPRS:
			check(FileAccess.file_exists("res://assets/characters/%s_%s.webp" % [who, e]), "char exists: %s_%s" % [who, e])
	check(FileAccess.file_exists("res://assets/ui/splash.png"), "dark splash exists")
	check(FileAccess.file_exists("res://icon.png"), "app icon exists")
	check(FileAccess.file_exists("res://assets/ui/launcher_192.png"), "launcher icon exists")
	check(FileAccess.file_exists("res://assets/ui/adaptive_fg_432.png"), "adaptive fg exists")
	check(FileAccess.file_exists("res://assets/ui/adaptive_bg_432.png"), "adaptive bg exists")
	check(FileAccess.file_exists("res://assets/fonts/CormorantGaramond.ttf"), "display font exists")
	check(FileAccess.file_exists("res://assets/fonts/Lora.ttf"), "body font exists")
	engine.free()
	state.free()


func test_all_four_endings_and_life_pillars() -> void:
	var cases := [
		{"expected": "E1", "picks": {"ch01_cafe_choice": "ch01_cafe_bold", "ch01_cliff_choice": "ch01_cliff_daniel", "ch02_daniel_line": "ch02_daniel_sweet", "ch03_future_choice": "ch03_future_harbor", "ch03_heart": "ch03_choose_daniel"}, "love": "ui.life.love.e1", "career": "ui.life.career.harbor"},
		{"expected": "E2", "picks": {"ch01_julian_choice": "ch01_julian_bold", "ch01_cliff_choice": "ch01_cliff_julian", "ch02_julian_line": "ch02_julian_bold", "ch03_future_choice": "ch03_future_paris", "ch03_heart": "ch03_choose_julian"}, "love": "ui.life.love.e2", "career": "ui.life.career.paris"},
		{"expected": "E3", "picks": {"ch01_cafe_choice": "ch01_cafe_receipt", "ch01_cliff_choice": "ch01_cliff_self", "ch02_studio_choice": "ch02_studio_press", "ch03_future_choice": "ch03_future_both", "ch03_heart": "ch03_choose_self"}, "love": "ui.life.love.e3", "career": "ui.life.career.own"},
		{"expected": "E4", "picks": {"ch01_cafe_choice": "ch01_cafe_sweet", "ch01_career_choice": "ch01_career_shared", "ch01_julian_choice": "ch01_julian_mysterious", "ch01_cliff_choice": "ch01_cliff_self", "ch02_studio_choice": "ch02_studio_check_log", "ch02_daniel_line": "ch02_daniel_sweet", "ch02_julian_line": "ch02_julian_sweet", "ch02_family_choice": "ch02_family_honest", "ch03_future_choice": "ch03_future_both", "ch03_heart": "ch03_choose_sapphire"}, "love": "ui.life.love.e4", "career": "ui.life.career.own"},
	]
	for c in cases:
		var run := run_path(c["picks"])
		var s = run["state"]
		var e = run["engine"]
		check_eq(e.get_current_ending_id(), str(c["expected"]), "ending matches " + str(c["expected"]))
		for cid in CRITICAL_CLUES:
			check(s.has_clue(cid), "owns critical clue " + cid)
		var life: Dictionary = s.compute_life_summary(e.get_current_ending_id())
		check_eq(str(life["loveKey"]), str(c["love"]), "life love pillar matches")
		check_eq(str(life["careerKey"]), str(c["career"]), "life career pillar matches")
		e.free()
		s.free()


func test_deduction_board_rules() -> void:
	var state = GameStateScript.new()
	var engine = StoryEngineScript.new(state)
	engine.auto_solve_deductions = false
	check(not engine.solve_deduction("D1"), "D1 locked without clues")
	state.add_clue("C01")
	check(not engine.solve_deduction("D1"), "D1 locked with one clue")
	state.add_clue("C02")
	check(engine.solve_deduction("D1"), "D1 solves with C01+C02")
	check(not engine.solve_deduction("D2"), "D2 locked without C05+C07")
	state.add_clue("C05")
	state.add_clue("C07")
	check(engine.solve_deduction("D2"), "D2 solves with C05+C07")
	engine.free()
	state.free()


func test_save_load_and_settings() -> void:
	var path := "user://test_season1_save.json"
	var state = GameStateScript.new()
	state.new_game({"name": "ElenaTest", "pronouns": "she"})
	check(is_equal_approx(float(state.get_setting("text_speed")), 22.0), "default typewriter speed is slower 22.0")
	state.set_setting("text_speed", 14.0, false)
	state.adjust_meter("chr_daniel", "romance", 10)
	state.add_clue("C01")
	check(state.save_game(path), "save_game succeeds")

	var loaded = GameStateScript.new()
	check(loaded.load_game(path), "load_game succeeds")
	check_eq(loaded.get_profile_name(), "ElenaTest", "profile name persisted")
	check(loaded.has_clue("C01"), "clue persisted")
	check_eq(loaded.get_meter("chr_daniel", "romance"), 35, "meter persisted")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	loaded.free()
	state.free()


func test_ads_test_mode_only() -> void:
	var ads = AdsServiceScript.new()
	check(ads.is_test_mode(), "AdMob remains in test mode")
	check_eq(ads.static_app_id(), "ca-app-pub-3940256099942544~3347511713", "official test app id")
	check_eq(ads.static_rewarded_unit_id(), "ca-app-pub-3940256099942544/5224354917", "official test unit id")
	check(not ads.can_request_rewarded_ad("none"), "no-ads blocks ads")
	check(not ads.can_request_rewarded_ad("unknown"), "unknown blocks ads")
	check(ads.can_request_rewarded_ad("non_personalized"), "non_personalized allowed in test mode")


func test_chapter_replay() -> void:
	var run := run_path({"ch03_heart": "ch03_choose_self"})
	var s = run["state"]
	var e = run["engine"]
	check_eq(e.get_current_ending_id(), "E3", "main run ends in E3")
	check(e.start_chapter_replay("ch01"), "completed ch01 can replay")
	check(bool(s.s["run"]["is_replay"]), "replay active")
	e.free()
	s.free()
