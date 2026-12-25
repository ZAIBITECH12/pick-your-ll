extends Node
## Persistent game state: profile, settings, run state, collections, saves, and Love Style math.

const SAVE_VERSION := 2
const DEFAULT_SAVE_PATH := "user://savegame.json"
const SETTINGS_PATH := "user://settings.cfg"
const SETTINGS_SECTION := "settings"
const MIN_TEXT_SPEED := 8.0
const MAX_TEXT_SPEED := 65.0
const DEFAULT_TEXT_SPEED := 22.0
const MIN_TIMER_SECONDS := 5
const MAX_TIMER_SECONDS := 120
const TEXT_SIZE_VALUES := ["small", "medium", "large"]
const BOOL_SETTING_KEYS := ["auto_advance", "timed_choices", "show_feedback", "reduce_motion", "high_contrast", "haptics"]

const CHARACTER_IDS := ["chr_daniel", "chr_julian", "chr_elena"]
const ROMANCEABLE_IDS := ["chr_daniel", "chr_julian"]
const ALL_OUTFITS := [
	"outfit_emerald_gala",
]
const ROMANCE_START := 20
const TRUST_START := 30

var s: Dictionary = {}


func _init() -> void:
	initialize_new()
	# Restore persisted settings (user://settings.cfg) for every new instance,
	# including the autoload and direct GameStateScript.new() callers.
	load_settings()


func initialize_new() -> void:
	s = {
		"save_version": SAVE_VERSION,
		"profile": _default_profile(),
		"settings": _default_settings(),
		"ads_consent": "unknown",
		"run": _default_run(),
		"collection": {
			"unlocked_outfits": ["outfit_emerald_gala"],
			"love_lines": [],
			"endings": [],
			"bonus_unlocked": [],
		},
	}


func _default_profile() -> Dictionary:
	return {
		"name": "Maya",
		"pronouns": "she",
		"skin": 0,
		"face": 0,
		"eye_shape": 0,
		"eye_color": 0,
		"hair_style": 0,
		"hair_color": 0,
		"accessory": 0,
	}


func _default_settings() -> Dictionary:
	return {
		"music_volume": 0.6,
		"sfx_volume": 0.8,
		"text_speed": DEFAULT_TEXT_SPEED,
		"auto_advance": false,
		"timed_choices": false,
		"timer_seconds": 15,
		"show_feedback": true,
		"reduce_motion": false,
		"high_contrast": false,
		"haptics": true,
		"language": "en",
		"text_size": "medium",
	}


func _default_run() -> Dictionary:
	return {
		"current_chapter_id": "",
		"current_node_id": "",
		"background_id": "bg_harbor_cafe",
		"music_id": "mus_title",
		"meters": _default_meters(),
		"clues": [],
		"memory_flags": {},
		"style_counts": {"sweet": 0, "bold": 0, "mysterious": 0},
		"love_lines": [],
		"deductions": [],
		"completed_chapters": [],
		"unlocked_outfits": ["outfit_emerald_gala"],
		"selected_outfit": "outfit_emerald_gala",
		"furthest_chapter_index": 0,
		"chapter_snapshots": {},
		"last_ending_id": "",
		"is_replay": false,
		"replay_chapter_id": "",
		"replay_backup": {},
	}


func _default_meters() -> Dictionary:
	return {
		"chr_daniel": {"romance": 25, "trust": 35},
		"chr_julian": {"romance": 20, "trust": 25},
		"chr_elena": {"trust": 45},
	}


func new_game(profile: Dictionary) -> void:
	var keep_settings: Dictionary = s.get("settings", _default_settings()).duplicate(true)
	var keep_consent: String = str(s.get("ads_consent", "unknown"))
	var keep_collection: Dictionary = s.get("collection", {}).duplicate(true)
	if keep_collection.is_empty():
		keep_collection = {"unlocked_outfits": ["outfit_emerald_gala"], "love_lines": [], "endings": [], "bonus_unlocked": []}
	if not (keep_collection.get("unlocked_outfits", []) as Array).has("outfit_emerald_gala"):
		keep_collection["unlocked_outfits"] = ["outfit_emerald_gala"] + (keep_collection.get("unlocked_outfits", []) as Array)
	s = {
		"save_version": SAVE_VERSION,
		"profile": _merge_profile(profile),
		"settings": keep_settings,
		"ads_consent": keep_consent,
		"run": _default_run(),
		"collection": keep_collection,
	}
	(s["run"]["unlocked_outfits"] as Array).clear()
	for outfit_id in s["collection"]["unlocked_outfits"]:
		(s["run"]["unlocked_outfits"] as Array).append(outfit_id)
	if not (s["run"]["unlocked_outfits"] as Array).has(str(s["run"]["selected_outfit"])):
		s["run"]["selected_outfit"] = "outfit_emerald_gala"


func _merge_profile(profile: Dictionary) -> Dictionary:
	var out: Dictionary = _default_profile()
	for key in out.keys():
		if profile.has(key):
			out[key] = profile[key]
	if str(out["name"]).strip_edges().is_empty():
		out["name"] = "Maya"
	if not ["she", "he", "they"].has(str(out["pronouns"])):
		out["pronouns"] = "she"
	for numeric_key in ["skin", "face", "eye_shape", "eye_color", "hair_style", "hair_color", "accessory"]:
		out[numeric_key] = int(out[numeric_key])
	return out


func set_profile(profile: Dictionary) -> void:
	s["profile"] = _merge_profile(profile)


func get_profile_name() -> String:
	return str(s.get("profile", {}).get("name", "Maya"))


func get_settings() -> Dictionary:
	if not s.has("settings"):
		s["settings"] = _default_settings()
	return s["settings"]


func get_setting(key: String, default_value = null):
	var settings: Dictionary = get_settings()
	if settings.has(key):
		return settings[key]
	return default_value


func set_setting(key: String, value, persist: bool = true) -> bool:
	if not _default_settings().has(key):
		push_warning("GameState: unknown setting '%s'." % key)
		return false
	s["settings"] = _normalize_settings({key: value}, get_settings())
	if persist:
		return save_settings()
	return true


func _normalize_settings(values: Dictionary, base: Dictionary = {}) -> Dictionary:
	var out: Dictionary = _default_settings()
	for key in out.keys():
		if base.has(key):
			out[key] = base[key]
		if values.has(key):
			out[key] = values[key]
	out["music_volume"] = clampf(float(out["music_volume"]), 0.0, 1.0)
	out["sfx_volume"] = clampf(float(out["sfx_volume"]), 0.0, 1.0)
	out["text_speed"] = clampf(float(out["text_speed"]), MIN_TEXT_SPEED, MAX_TEXT_SPEED)
	out["timer_seconds"] = clampi(int(out["timer_seconds"]), MIN_TIMER_SECONDS, MAX_TIMER_SECONDS)
	for bool_key in BOOL_SETTING_KEYS:
		out[bool_key] = _setting_to_bool(out[bool_key])
	if not TEXT_SIZE_VALUES.has(str(out["text_size"])):
		out["text_size"] = "medium"
	var language := str(out.get("language", "en")).strip_edges()
	out["language"] = language if not language.is_empty() else "en"
	return out


func _setting_to_bool(value) -> bool:
	if typeof(value) == TYPE_STRING:
		var text := (value as String).strip_edges().to_lower()
		return text == "true" or text == "1" or text == "yes" or text == "on"
	return bool(value)


# ---------------------------------------------------------------------------
# Settings persistence (ConfigFile at user://settings.cfg)
# ---------------------------------------------------------------------------

func save_settings(path: String = SETTINGS_PATH) -> bool:
	var config := ConfigFile.new()
	if FileAccess.file_exists(path):
		# Preserve any unrelated sections/keys already stored in the file.
		if config.load(path) != OK:
			config = ConfigFile.new()
	var settings: Dictionary = get_settings()
	for key in settings.keys():
		config.set_value(SETTINGS_SECTION, str(key), settings[key])
	var err := config.save(path)
	if err != OK:
		push_error("GameState: failed to save settings to %s (error %d)." % [path, err])
		return false
	return true


func load_settings(path: String = SETTINGS_PATH) -> bool:
	if not FileAccess.file_exists(path):
		return false
	var config := ConfigFile.new()
	if config.load(path) != OK:
		push_warning("GameState: ignoring unreadable settings file: %s" % path)
		return false
	if not config.has_section(SETTINGS_SECTION):
		return false
	var loaded: Dictionary = {}
	for key in _default_settings().keys():
		if config.has_section_key(SETTINGS_SECTION, key):
			loaded[key] = config.get_value(SETTINGS_SECTION, key)
	if loaded.is_empty():
		return false
	s["settings"] = _normalize_settings(loaded, get_settings())
	return true


# ---------------------------------------------------------------------------
# Save / load
# ---------------------------------------------------------------------------

func save_game(path: String = DEFAULT_SAVE_PATH) -> bool:
	var file := FileAccess.open(path, FileAccess.WRITE)
	if file == null:
		return false
	file.store_string(JSON.stringify(s))
	file.close()
	# Keep the ConfigFile settings mirror in sync with every save.
	if not save_settings():
		return false
	return true


func has_save(path: String = DEFAULT_SAVE_PATH) -> bool:
	return FileAccess.file_exists(path)


func load_game(path: String = DEFAULT_SAVE_PATH) -> bool:
	if not FileAccess.file_exists(path):
		return false
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		return false
	var text := file.get_as_text()
	file.close()
	var parsed = JSON.parse_string(text)
	if typeof(parsed) != TYPE_DICTIONARY:
		return false
	var loaded: Dictionary = parsed
	if int(loaded.get("save_version", 0)) != SAVE_VERSION:
		return false
	s = _normalize_state(loaded)
	# Settings persisted in user://settings.cfg win over older JSON save values.
	load_settings()
	return true


func _normalize_state(loaded: Dictionary) -> Dictionary:
	var out: Dictionary = {
		"save_version": SAVE_VERSION,
		"profile": _merge_profile(loaded.get("profile", {})),
		"settings": _default_settings(),
		"ads_consent": str(loaded.get("ads_consent", "unknown")),
		"run": _default_run(),
		"collection": {"unlocked_outfits": ["outfit_emerald_gala"], "love_lines": [], "endings": [], "bonus_unlocked": []},
	}
	var loaded_settings = loaded.get("settings", {})
	if typeof(loaded_settings) == TYPE_DICTIONARY:
		out["settings"] = _normalize_settings(loaded_settings as Dictionary)
	if not ["unknown", "personalized", "non_personalized", "none"].has(str(out["ads_consent"])):
		out["ads_consent"] = "unknown"

	var loaded_collection = loaded.get("collection", {})
	if typeof(loaded_collection) == TYPE_DICTIONARY:
		for key in ["unlocked_outfits", "love_lines", "endings", "bonus_unlocked"]:
			if typeof(loaded_collection.get(key)) == TYPE_ARRAY:
				out["collection"][key] = (loaded_collection[key] as Array).duplicate(true)
	if not (out["collection"]["unlocked_outfits"] as Array).has("outfit_emerald_gala"):
		(out["collection"]["unlocked_outfits"] as Array).push_front("outfit_emerald_gala")

	var loaded_run = loaded.get("run", {})
	var run: Dictionary = out["run"]
	if typeof(loaded_run) == TYPE_DICTIONARY:
		for key in ["current_chapter_id", "current_node_id", "background_id", "music_id", "selected_outfit", "last_ending_id", "replay_chapter_id"]:
			if loaded_run.has(key):
				run[key] = str(loaded_run[key])
		for key in ["clues", "love_lines", "deductions", "completed_chapters", "unlocked_outfits"]:
			if typeof(loaded_run.get(key)) == TYPE_ARRAY:
				run[key] = (loaded_run[key] as Array).duplicate(true)
		if typeof(loaded_run.get("memory_flags")) == TYPE_DICTIONARY:
			run["memory_flags"] = (loaded_run["memory_flags"] as Dictionary).duplicate(true)
		if typeof(loaded_run.get("chapter_snapshots")) == TYPE_DICTIONARY:
			run["chapter_snapshots"] = (loaded_run["chapter_snapshots"] as Dictionary).duplicate(true)
		if typeof(loaded_run.get("replay_backup")) == TYPE_DICTIONARY:
			run["replay_backup"] = (loaded_run["replay_backup"] as Dictionary).duplicate(true)
		for key in ["is_replay"]:
			if loaded_run.has(key):
				run[key] = bool(loaded_run[key])
		if loaded_run.has("furthest_chapter_index"):
			run["furthest_chapter_index"] = int(loaded_run["furthest_chapter_index"])
		var loaded_meters = loaded_run.get("meters", {})
		if typeof(loaded_meters) == TYPE_DICTIONARY:
			for character_id in CHARACTER_IDS:
				if typeof(loaded_meters.get(character_id)) == TYPE_DICTIONARY:
					var source: Dictionary = loaded_meters[character_id]
					if run["meters"][character_id].has("trust") and source.has("trust"):
						run["meters"][character_id]["trust"] = int(clampf(float(source["trust"]), 0.0, 100.0))
					if run["meters"][character_id].has("romance") and source.has("romance"):
						run["meters"][character_id]["romance"] = int(clampf(float(source["romance"]), 0.0, 100.0))
		var loaded_style = loaded_run.get("style_counts", {})
		if typeof(loaded_style) == TYPE_DICTIONARY:
			for style_key in ["sweet", "bold", "mysterious"]:
				run["style_counts"][style_key] = int(loaded_style.get(style_key, 0))
		for outfit_id in out["collection"]["unlocked_outfits"]:
			if not (run["unlocked_outfits"] as Array).has(outfit_id):
				(run["unlocked_outfits"] as Array).append(outfit_id)
		if not (run["unlocked_outfits"] as Array).has(str(run["selected_outfit"])):
			run["selected_outfit"] = "outfit_emerald_gala"
	else:
		for outfit_id in out["collection"]["unlocked_outfits"]:
			(run["unlocked_outfits"] as Array).append(outfit_id)
	return out


# ---------------------------------------------------------------------------
# Effects and state helpers
# ---------------------------------------------------------------------------

func get_meter(character_id: String, stat: String) -> int:
	var meters: Dictionary = s["run"]["meters"]
	if not meters.has(character_id):
		return 0
	return int(meters[character_id].get(stat, 0))


func adjust_meter(character_id: String, stat: String, delta: int) -> int:
	var meters: Dictionary = s["run"]["meters"]
	if not meters.has(character_id) or not (meters[character_id] as Dictionary).has(stat):
		return 0
	var current := int(meters[character_id][stat])
	var next_value := clampi(current + delta, 0, 100)
	meters[character_id][stat] = next_value
	return next_value


func apply_effects(effects: Dictionary) -> Array:
	var events: Array = []
	if effects.is_empty():
		return events
	for change in effects.get("stats", []):
		if typeof(change) != TYPE_DICTIONARY:
			continue
		var character_id := str(change.get("characterId", ""))
		for stat in ["romance", "trust"]:
			if change.has(stat):
				var delta := int(change[stat])
				var before_value := get_meter(character_id, stat)
				var after_value := adjust_meter(character_id, stat, delta)
				if after_value != before_value:
					events.append({
						"type": "stat",
						"characterId": character_id,
						"stat": stat,
						"delta": after_value - before_value,
						"value": after_value,
					})
	for clue_id in effects.get("addClueIds", []):
		if add_clue(str(clue_id)):
			events.append({"type": "clue", "clueId": str(clue_id)})
	for flag in effects.get("setMemoryFlags", []):
		var flag_name := str(flag)
		if not has_flag(flag_name):
			set_flag(flag_name)
			events.append({"type": "flag", "flag": flag_name})
	return events


func has_clue(clue_id: String) -> bool:
	return (s["run"]["clues"] as Array).has(clue_id)


func add_clue(clue_id: String) -> bool:
	if clue_id.is_empty() or has_clue(clue_id):
		return false
	(s["run"]["clues"] as Array).append(clue_id)
	return true


func has_flag(flag: String) -> bool:
	return bool((s["run"]["memory_flags"] as Dictionary).get(flag, false))


func set_flag(flag: String) -> void:
	(s["run"]["memory_flags"] as Dictionary)[flag] = true


func get_style_counts() -> Dictionary:
	return s["run"]["style_counts"]


func add_love_line(choice: Dictionary, node_id: String, chapter_id: String) -> Dictionary:
	var line_type := str(choice.get("lineType", ""))
	if not ["sweet", "bold", "mysterious"].has(line_type):
		return {}
	var counts: Dictionary = s["run"]["style_counts"]
	counts[line_type] = int(counts.get(line_type, 0)) + 1
	var record: Dictionary = {
		"choiceId": str(choice.get("id", "")),
		"nodeId": node_id,
		"chapterId": chapter_id,
		"lineType": line_type,
		"textKey": str(choice.get("textKey", "")),
	}
	(s["run"]["love_lines"] as Array).append(record)
	var gallery: Array = s["collection"]["love_lines"]
	var found := false
	for entry in gallery:
		if str(entry.get("choiceId", "")) == str(record["choiceId"]):
			found = true
			break
	if not found:
		gallery.append(record.duplicate(true))
	return record


func record_deduction(deduction_id: String, flag: String) -> bool:
	var deductions: Array = s["run"]["deductions"]
	if deductions.has(deduction_id):
		return false
	deductions.append(deduction_id)
	if not flag.is_empty():
		set_flag(flag)
	return true


func unlock_outfit(outfit_id: String) -> bool:
	if outfit_id.is_empty():
		return false
	var run_outfits: Array = s["run"]["unlocked_outfits"]
	var collection_outfits: Array = s["collection"]["unlocked_outfits"]
	var was_locked := not run_outfits.has(outfit_id)
	if was_locked:
		run_outfits.append(outfit_id)
	if not collection_outfits.has(outfit_id):
		collection_outfits.append(outfit_id)
	return was_locked


func equip_outfit(outfit_id: String) -> bool:
	if not (s["run"]["unlocked_outfits"] as Array).has(outfit_id):
		return false
	s["run"]["selected_outfit"] = outfit_id
	return true


func unlock_bonus(bonus_id: String, outfit_id: String = "") -> bool:
	var bonus_list: Array = s["collection"]["bonus_unlocked"]
	var is_new := not bonus_list.has(bonus_id)
	if is_new:
		bonus_list.append(bonus_id)
	if not outfit_id.is_empty():
		unlock_outfit(outfit_id)
	return is_new


func has_bonus(bonus_id: String) -> bool:
	return (s["collection"]["bonus_unlocked"] as Array).has(bonus_id)


func record_ending(ending_id: String) -> void:
	if ending_id.is_empty():
		return
	var endings: Array = s["collection"]["endings"]
	if not endings.has(ending_id):
		endings.append(ending_id)
	s["run"]["last_ending_id"] = ending_id


# ---------------------------------------------------------------------------
# Chapter snapshots and replay
# ---------------------------------------------------------------------------

func _snapshot_of_run() -> Dictionary:
	var snap: Dictionary = {}
	for key in s["run"].keys():
		if key in ["chapter_snapshots", "is_replay", "replay_chapter_id", "replay_backup"]:
			continue
		snap[key] = s["run"][key]
	return snap.duplicate(true)


func capture_chapter_snapshot(chapter_id: String) -> void:
	if bool(s["run"].get("is_replay", false)):
		return
	var snapshots: Dictionary = s["run"]["chapter_snapshots"]
	if snapshots.has(chapter_id):
		return
	# Capture with the chapter and entry node already set by the engine.
	snapshots[chapter_id] = _snapshot_of_run()


func begin_chapter_replay(chapter_id: String) -> bool:
	if bool(s["run"].get("is_replay", false)):
		return false
	var snapshots: Dictionary = s["run"]["chapter_snapshots"]
	if not snapshots.has(chapter_id):
		return false
	if not (s["run"]["completed_chapters"] as Array).has(chapter_id):
		return false
	var snapshot: Dictionary = (snapshots[chapter_id] as Dictionary).duplicate(true)
	s["run"]["replay_backup"] = s["run"].duplicate(true)
	s["run"]["is_replay"] = true
	s["run"]["replay_chapter_id"] = chapter_id
	for key in snapshot.keys():
		if key in ["chapter_snapshots", "is_replay", "replay_chapter_id", "replay_backup"]:
			continue
		s["run"][key] = snapshot[key]
	return true


func finish_chapter_replay() -> Dictionary:
	var backup: Dictionary = s["run"].get("replay_backup", {})
	if backup.is_empty() or not bool(s["run"].get("is_replay", false)):
		return {}
	var replay_chapter := str(s["run"].get("replay_chapter_id", ""))
	var replay_ending := str(s["run"].get("last_ending_id", ""))
	s["run"] = backup.duplicate(true)
	s["run"]["is_replay"] = false
	s["run"]["replay_chapter_id"] = ""
	s["run"]["replay_backup"] = {}
	return {"chapterId": replay_chapter, "endingId": replay_ending}


# ---------------------------------------------------------------------------
# Love Style math and result card data
# ---------------------------------------------------------------------------

func compute_love_style(run_override = null) -> Dictionary:
	var run: Dictionary = s["run"] if run_override == null else run_override
	var counts: Dictionary = run.get("style_counts", {"sweet": 0, "bold": 0, "mysterious": 0})
	var sweet := int(counts.get("sweet", 0))
	var bold := int(counts.get("bold", 0))
	var mysterious := int(counts.get("mysterious", 0))
	var total := sweet + bold + mysterious
	var top: int = maxi(sweet, maxi(bold, mysterious))
	var tied := 0
	for value in [sweet, bold, mysterious]:
		if value == top:
			tied += 1
	var slug := "triple_threat"
	if top > 0 and tied == 1:
		if sweet == top:
			slug = "open_heart"
		elif bold == top:
			slug = "fearless_flame"
		else:
			slug = "quiet_observer"
	var dominant_type := ""
	if tied == 1 and top > 0:
		if sweet == top:
			dominant_type = "sweet"
		elif bold == top:
			dominant_type = "bold"
		else:
			dominant_type = "mysterious"
	var signature = null
	var lines: Array = run.get("love_lines", [])
	if lines.size() > 0:
		if dominant_type != "":
			for idx in range(lines.size() - 1, -1, -1):
				if str(lines[idx].get("lineType", "")) == dominant_type:
					signature = lines[idx]
					break
		if signature == null:
			signature = lines[lines.size() - 1]
	var pct := {"sweet": 0, "bold": 0, "mysterious": 0}
	if total > 0:
		pct = {
			"sweet": int(round(float(sweet) / float(total) * 100.0)),
			"bold": int(round(float(bold) / float(total) * 100.0)),
			"mysterious": int(round(float(mysterious) / float(total) * 100.0)),
		}
	var closest_bond := ""
	var best_trust := -1
	var best_romance := -1
	var meters: Dictionary = run.get("meters", {})
	for character_id in CHARACTER_IDS:
		var row: Dictionary = meters.get(character_id, {})
		var trust_value := int(row.get("trust", 0))
		var romance_value := int(row.get("romance", 0)) if ROMANCEABLE_IDS.has(character_id) else 0
		if trust_value > best_trust or (trust_value == best_trust and romance_value > best_romance):
			best_trust = trust_value
			best_romance = romance_value
			closest_bond = character_id
	return {
		"sweet": sweet,
		"bold": bold,
		"mysterious": mysterious,
		"total": total,
		"slug": slug,
		"titleKey": "ui.result.title." + slug,
		"blurbKey": "ui.result.blurb." + slug,
		"percentages": pct,
		"signature": signature,
		"closestBond": closest_bond,
		"closestTrust": max(best_trust, 0),
		"closestRomance": max(best_romance, 0),
	}


func compute_life_summary(ending_id: String = "") -> Dictionary:
	var eid := ending_id if not ending_id.is_empty() else str(s.get("run", {}).get("last_ending_id", ""))
	var love_key := "ui.life.love.e3"
	if eid == "E1":
		love_key = "ui.life.love.e1"
	elif eid == "E2":
		love_key = "ui.life.love.e2"
	elif eid == "E4":
		love_key = "ui.life.love.e4"
	var career_key := "ui.life.career.own"
	if has_flag("flag.career.paris_accepted"):
		career_key = "ui.life.career.paris"
	elif has_flag("flag.career.harbor_gallery"):
		career_key = "ui.life.career.harbor"
	var family_key := "ui.life.family.honest"
	if has_flag("flag.family.saved_home"):
		family_key = "ui.life.family.saved"
	var friendship_key := "ui.life.friendship.strong" if get_meter("chr_elena", "trust") >= 55 else "ui.life.friendship.growing"
	return {
		"loveKey": love_key,
		"careerKey": career_key,
		"familyKey": family_key,
		"friendshipKey": friendship_key,
	}
