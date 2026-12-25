extends Node
## Story data loader and narrative engine: nodes, choices, effects, callbacks, chapters, endings, replay.
## Also exposes the data/chapters/<id>.json autoload API (start_chapter/current_node/choose + signals).

var state

var story: Dictionary = {}
var catalog: Dictionary = {}
var messages: Dictionary = {}
var deductions: Array = []
var deductions_by_id: Dictionary = {}
var outfits: Array = []
var outfits_by_id: Dictionary = {}
var timed_choices: Dictionary = {}
var bonus: Dictionary = {}
var bonus_rewards_by_id: Dictionary = {}
var endings: Array = []
var endings_by_id: Dictionary = {}

var nodes_by_id: Dictionary = {}
var chapters_by_id: Dictionary = {}
var chapter_order: Array = []
var characters_by_id: Dictionary = {}
var clues_by_id: Dictionary = {}

var events: Array = []
var current_ending_id: String = ""
var last_replay_result: Dictionary = {}
## When true (default, mirrors the Node reference simulator), any deduction whose
## required clue pairs are all owned solves automatically. The game UI disables
## this so players solve D1-D4 themselves on the Evidence Board; D4 remains gated.
var auto_solve_deductions := true


func _init(game_state = null) -> void:
	# The autoload instance is created without arguments and resolves the
	# GameState singleton in _ready(); direct callers may pass a state object.
	if game_state != null:
		state = game_state
		_load_all_data()


func _ready() -> void:
	if state == null:
		state = _resolve_game_state()
		# Legacy story-graph data is optional for the data/chapters/ API.
		if state != null and FileAccess.file_exists("res://story/story.json"):
			_load_all_data()


func _resolve_game_state() -> Node:
	var tree := Engine.get_main_loop() as SceneTree
	if tree != null:
		var autoload_state := tree.root.get_node_or_null("GameState")
		if autoload_state != null:
			return autoload_state
	if ResourceLoader.exists("res://scripts/game_state.gd"):
		var fallback_script: Script = load("res://scripts/game_state.gd")
		if fallback_script != null:
			var fallback_state = fallback_script.new()
			if fallback_state is Node:
				return fallback_state as Node
	return null


func _load_json(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		push_error("Missing story data: " + path)
		return {}
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		push_error("Unable to open: " + path)
		return {}
	var text := file.get_as_text()
	file.close()
	var parsed = JSON.parse_string(text)
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("Invalid JSON object: " + path)
		return {}
	return parsed


func _load_all_data() -> void:
	story = _load_json("res://story/story.json")
	catalog = _load_json("res://story/locales/en.json")
	messages = catalog.get("messages", {})
	var deductions_file := _load_json("res://story/deductions.json")
	deductions = deductions_file.get("deductions", [])
	var outfits_file := _load_json("res://story/outfits.json")
	outfits = outfits_file.get("outfits", [])
	var timed_file := _load_json("res://story/timed.json")
	timed_choices = timed_file.get("choices", {})
	bonus = _load_json("res://story/bonus.json")
	var endings_file := _load_json("res://story/endings.json")
	endings = endings_file.get("endings", [])

	for character in story.get("characters", []):
		characters_by_id[str(character["id"])] = character
	for clue in story.get("clues", []):
		clues_by_id[str(clue["id"])] = clue
	for chapter in story.get("chapters", []):
		chapters_by_id[str(chapter["id"])] = chapter
		chapter_order.append(str(chapter["id"]))
		for node in chapter.get("nodes", []):
			nodes_by_id[str(node["id"])] = node
	for deduction in deductions:
		deductions_by_id[str(deduction["id"])] = deduction
	for outfit in outfits:
		outfits_by_id[str(outfit["id"])] = outfit
	for reward in bonus.get("rewards", []):
		bonus_rewards_by_id[str(reward["id"])] = reward
	for ending in endings:
		endings_by_id[str(ending["id"])] = ending


# ---------------------------------------------------------------------------
# Localization helpers
# ---------------------------------------------------------------------------

func t(key: String) -> String:
	var text := str(messages.get(key, key))
	return text.replace("{name}", state.get_profile_name())


func format_key(key: String, replacements: Dictionary) -> String:
	var text := str(messages.get(key, key))
	for placeholder in replacements.keys():
		text = text.replace("{" + str(placeholder) + "}", str(replacements[placeholder]))
	return text


func character_name(character_id: String) -> String:
	if character_id == "protagonist":
		return state.get_profile_name()
	var character = characters_by_id.get(character_id, null)
	if character == null:
		return ""
	return t(str(character.get("nameKey", "")))


func character_role(character_id: String) -> String:
	var character = characters_by_id.get(character_id, null)
	if character == null:
		return ""
	return t(str(character.get("roleKey", "")))


func clue_title(clue_id: String) -> String:
	var clue = clues_by_id.get(clue_id, null)
	return "" if clue == null else t(str(clue.get("titleKey", "")))


func clue_summary(clue_id: String) -> String:
	var clue = clues_by_id.get(clue_id, null)
	return "" if clue == null else t(str(clue.get("summaryKey", "")))


func clue_source(clue_id: String) -> String:
	var clue = clues_by_id.get(clue_id, null)
	if clue == null:
		return ""
	return format_key("ui.clue.source", {"source": t(str(clue.get("sourceKey", "")))})


func chapter_title(chapter_id: String) -> String:
	var chapter = chapters_by_id.get(chapter_id, null)
	return "" if chapter == null else t(str(chapter.get("titleKey", "")))


func chapter_summary(chapter_id: String) -> String:
	var chapter = chapters_by_id.get(chapter_id, null)
	return "" if chapter == null else t(str(chapter.get("summaryKey", "")))


func chapter_index(chapter_id: String) -> int:
	return chapter_order.find(chapter_id) + 1


func get_ending(ending_id: String) -> Dictionary:
	return endings_by_id.get(ending_id, {})


func ending_name(ending_id: String) -> String:
	var ending: Dictionary = endings_by_id.get(ending_id, {})
	if ending.is_empty():
		return ending_id
	return t(str(ending.get("nameKey", "")))


func ending_summary(ending_id: String) -> String:
	var ending: Dictionary = endings_by_id.get(ending_id, {})
	if ending.is_empty():
		return ""
	return t(str(ending.get("summaryKey", "")))


func portrait_path(speaker_id: String, expression_id: String, _selected_outfit: String) -> String:
	var expr := expression_id if not expression_id.is_empty() else "neutral"
	var candidate := ""
	if speaker_id == "protagonist":
		candidate = "res://assets/characters/maya_%s.webp" % expr
		if not FileAccess.file_exists(candidate):
			candidate = "res://assets/characters/maya_neutral.webp"
		return candidate
	if speaker_id.begins_with("chr_"):
		var key := speaker_id.substr(4)
		candidate = "res://assets/characters/%s_%s.webp" % [key, expr]
		if not FileAccess.file_exists(candidate):
			candidate = "res://assets/characters/%s_neutral.webp" % key
		return candidate
	return ""


func background_path(background_id: String) -> String:
	return "res://assets/backgrounds/%s.webp" % background_id


# ---------------------------------------------------------------------------
# Flow control
# ---------------------------------------------------------------------------

func start_new_game(profile: Dictionary) -> void:
	state.new_game(profile)
	events.clear()
	current_ending_id = ""
	last_replay_result = {}
	_enter_chapter(str(story.get("startChapterId", "ch01")))


func _enter_chapter(chapter_id: String) -> void:
	var chapter: Dictionary = chapters_by_id.get(chapter_id, {})
	if chapter.is_empty():
		push_error("Unknown chapter: " + chapter_id)
		return
	state.s["run"]["current_chapter_id"] = chapter_id
	state.s["run"]["current_node_id"] = str(chapter.get("entryNodeId", ""))
	var idx := chapter_index(chapter_id)
	if idx > int(state.s["run"].get("furthest_chapter_index", 0)):
		state.s["run"]["furthest_chapter_index"] = idx
	if not bool(state.s["run"].get("is_replay", false)):
		state.capture_chapter_snapshot(chapter_id)
	_enter_node(str(chapter.get("entryNodeId", "")))


func _enter_node(node_id: String) -> void:
	var node = nodes_by_id.get(node_id, null)
	if node == null:
		push_error("Unknown node: " + node_id)
		return
	state.s["run"]["current_node_id"] = node_id
	if node.has("backgroundId"):
		state.s["run"]["background_id"] = str(node["backgroundId"])
	if node.has("musicId"):
		state.s["run"]["music_id"] = str(node["musicId"])
	var node_type := str(node.get("type", ""))
	if node.has("effects"):
		_log_events(state.apply_effects(node["effects"]))
		if auto_solve_deductions:
			solve_eligible_deductions()
	if node_type == "dialogue":
		_unlock_outfits_for_node(node_id)
		return
	if node_type == "choice":
		return
	if node_type == "branch":
		_enter_node(_pick_branch(node))
		return
	if node_type == "end":
		_handle_end(node)
		return
	push_error("Unsupported node type: " + node_type)


func _log_events(new_events: Array) -> void:
	for event in new_events:
		events.append(event)


func _unlock_outfits_for_node(node_id: String) -> void:
	for outfit in outfits:
		if str(outfit.get("triggerNodeId", "")) != node_id:
			continue
		var outfit_id := str(outfit.get("id", ""))
		if state.unlock_outfit(outfit_id):
			events.append({"type": "outfit", "outfitId": outfit_id})


func _pick_branch(node: Dictionary) -> String:
	for branch in node.get("branches", []):
		if conditions_met(branch.get("when", [])):
			return str(branch["nextNodeId"])
	return str(node.get("defaultNextNodeId", ""))


func conditions_met(conditions: Array) -> bool:
	for condition in conditions:
		if not condition_met(condition):
			return false
	return true


func condition_met(condition: Dictionary) -> bool:
	var condition_type := str(condition.get("type", ""))
	if condition_type == "hasClue":
		return state.has_clue(str(condition.get("clueId", "")))
	if condition_type == "memoryFlag":
		var expected := bool(condition.get("equals", true))
		return state.has_flag(str(condition.get("flag", ""))) == expected
	if condition_type == "stat":
		var current: int = int(state.get_meter(str(condition.get("characterId", "")), str(condition.get("stat", ""))))
		var target := int(condition.get("value", 0))
		match str(condition.get("op", "")):
			"gte": return current >= target
			"lte": return current <= target
			"gt": return current > target
			"lt": return current < target
			"eq": return current == target
	return false


func _complete_chapter(chapter_id: String) -> void:
	var completed: Array = state.s["run"]["completed_chapters"]
	if not completed.has(chapter_id):
		completed.append(chapter_id)


func _handle_end(node: Dictionary) -> void:
	var run: Dictionary = state.s["run"]
	var chapter_id := str(run.get("current_chapter_id", ""))
	_complete_chapter(chapter_id)
	if node.has("endingId"):
		var ending_id := str(node["endingId"])
		state.record_ending(ending_id)
		if bool(run.get("is_replay", false)):
			var style: Dictionary = state.compute_love_style()
			last_replay_result = {
				"replay": true,
				"endingId": ending_id,
				"chapterId": chapter_id,
				"style": style,
			}
			state.finish_chapter_replay()
		else:
			current_ending_id = ending_id
		return
	if node.has("nextChapterId"):
		if bool(run.get("is_replay", false)):
			last_replay_result = {"replay": true, "endingId": "", "chapterId": chapter_id, "style": {}}
			state.finish_chapter_replay()
			return
		_enter_chapter(str(node["nextChapterId"]))
		return
	push_error("End node has no endingId or nextChapterId: " + str(node.get("id", "")))


func resume_from_state() -> void:
	events.clear()
	current_ending_id = ""
	last_replay_result = {}
	var run: Dictionary = state.s["run"]
	var node_id := str(run.get("current_node_id", ""))
	if node_id.is_empty():
		return
	var node = nodes_by_id.get(node_id, null)
	if node == null:
		return
	if str(node.get("type", "")) == "branch":
		_enter_node(node_id)
	elif str(node.get("type", "")) == "end":
		if node.has("endingId"):
			current_ending_id = str(node["endingId"])
		else:
			_handle_end(node)


func advance_dialogue() -> bool:
	var node := get_current_node()
	if str(node.get("type", "")) != "dialogue":
		return false
	_enter_node(str(node.get("nextNodeId", "")))
	return true


func available_choices() -> Array:
	var node := get_current_node()
	if str(node.get("type", "")) != "choice":
		return []
	var out: Array = []
	for choice in node.get("choices", []):
		if conditions_met(choice.get("conditions", [])):
			out.append(choice)
	return out


func select_choice(choice_id: String) -> bool:
	var node := get_current_node()
	if str(node.get("type", "")) != "choice":
		return false
	var chosen: Dictionary = {}
	for choice in available_choices():
		if str(choice.get("id", "")) == choice_id:
			chosen = choice
			break
	if chosen.is_empty():
		return false
	if chosen.has("effects"):
		_log_events(state.apply_effects(chosen["effects"]))
		if auto_solve_deductions:
			solve_eligible_deductions()
	if chosen.has("lineType"):
		var record: Dictionary = state.add_love_line(chosen, str(node.get("id", "")), str(state.s["run"].get("current_chapter_id", "")))
		if not record.is_empty():
			events.append({"type": "love_line", "lineType": str(record.get("lineType", "")), "record": record})
	_enter_node(str(chosen.get("nextNodeId", "")))
	return true


func get_current_node() -> Dictionary:
	return nodes_by_id.get(str(state.s.get("run", {}).get("current_node_id", "")), {})


func is_at_ending() -> bool:
	var node := get_current_node()
	return str(node.get("type", "")) == "end" and node.has("endingId")


func get_current_ending_id() -> String:
	if not current_ending_id.is_empty():
		return current_ending_id
	var node := get_current_node()
	if str(node.get("type", "")) == "end" and node.has("endingId"):
		return str(node["endingId"])
	return ""


func consume_events() -> Array:
	var out: Array = events.duplicate(true)
	events.clear()
	return out


func consume_replay_result() -> Dictionary:
	if last_replay_result.is_empty():
		return {}
	var out: Dictionary = last_replay_result.duplicate(true)
	last_replay_result = {}
	return out


# ---------------------------------------------------------------------------
# Evidence Board and optional rewards
# ---------------------------------------------------------------------------

func is_deduction_solved(deduction_id: String) -> bool:
	return (state.s["run"]["deductions"] as Array).has(deduction_id)


func clues_owned_for_deduction(deduction_id: String) -> bool:
	var deduction: Dictionary = deductions_by_id.get(deduction_id, {})
	if deduction.is_empty():
		return false
	for pair in deduction.get("pairs", []):
		if not (state.has_clue(str(pair[0])) and state.has_clue(str(pair[1]))):
			return false
	return true


func solve_eligible_deductions() -> Array:
	var solved_now: Array = []
	for deduction in deductions:
		var deduction_id := str(deduction.get("id", ""))
		if is_deduction_solved(deduction_id):
			continue
		if clues_owned_for_deduction(deduction_id):
			if solve_deduction(deduction_id):
				solved_now.append(deduction_id)
	return solved_now


func solve_deduction(deduction_id: String) -> bool:
	var deduction: Dictionary = deductions_by_id.get(deduction_id, {})
	if deduction.is_empty():
		return false
	if is_deduction_solved(deduction_id):
		return false
	if not clues_owned_for_deduction(deduction_id):
		return false
	var is_new: bool = state.record_deduction(deduction_id, str(deduction.get("flag", "")))
	if is_new:
		events.append({"type": "deduction", "deductionId": deduction_id})
	return is_new


func get_deduction(deduction_id: String) -> Dictionary:
	return deductions_by_id.get(deduction_id, {})


func get_timed_config(node_id: String) -> Dictionary:
	return timed_choices.get(node_id, {})


func start_chapter_replay(chapter_id: String) -> bool:
	if not state.begin_chapter_replay(chapter_id):
		return false
	events.clear()
	current_ending_id = ""
	last_replay_result = {}
	_enter_node(str(state.s["run"].get("current_node_id", "")))
	return true


func claim_rewarded_bonus(reward_id: String) -> Dictionary:
	var reward: Dictionary = bonus_rewards_by_id.get(reward_id, {})
	if reward.is_empty():
		return {"ok": false}
	var outfit_id := ""
	if str(reward.get("kind", "")) == "outfit":
		outfit_id = str(reward.get("id", ""))
	var is_new: bool = state.unlock_bonus(reward_id, outfit_id)
	if is_new:
		events.append({"type": "bonus", "bonusId": reward_id})
	return {"ok": true, "reward": reward, "isNew": is_new}


# ---------------------------------------------------------------------------
# Autoload chapter API
# Loads data/chapters/<id>.json, walks its node graph, and emits UI signals.
# This section is independent of the story-graph helpers above so existing
# callers keep working while screens can consume start_chapter/choose/signals.
# ---------------------------------------------------------------------------

signal node_changed(node)
signal chapter_finished(chapter_id)

const CHAPTERS_DIR := "res://data/chapters/"
const CHAPTER_END_TYPES := ["end", "ending", "finish", "finished", "complete", "completed"]
const CHAPTER_NEXT_KEYS := [
	"next", "next_node", "next_node_id", "nextNode", "nextNodeId", "next_id", "nextId",
	"goto", "go_to", "target", "to", "continue",
]
const CHAPTER_START_KEYS := [
	"start_node", "start_node_id", "startNode", "startNodeId", "start",
	"entry_node", "entry_node_id", "entryNode", "entryNodeId", "entry",
	"first_node", "firstNode",
]

var _chapter: Dictionary = {}
var _chapter_id: String = ""
var _chapter_nodes: Dictionary = {}
var _current_node_id: String = ""
var _chapter_active: bool = false


func start_chapter(id: String) -> bool:
	## Loads chapter [id] from res://data/chapters/ and enters its start node.
	## Logs an error and returns false when the file or chapter structure is invalid.
	var chapter_key := _chapter_key(id)
	if chapter_key.is_empty():
		push_error("StoryEngine: start_chapter() requires a non-empty chapter id.")
		return false
	var source := _load_chapter_source(chapter_key)
	if source.is_empty():
		return false
	var parsed := _parse_chapter(chapter_key, source)
	if parsed.is_empty():
		return false
	_chapter = parsed
	_chapter_id = chapter_key
	_chapter_nodes = parsed["nodes"]
	_current_node_id = str(parsed["entry_node_id"])
	_chapter_active = true
	return _enter_chapter_node(_current_node_id)


func current_node() -> Dictionary:
	## Returns the node the active chapter is on, or {} when no node is loaded.
	if _current_node_id.is_empty():
		return {}
	var node = _chapter_nodes.get(_current_node_id, {})
	if typeof(node) != TYPE_DICTIONARY:
		return {}
	return node as Dictionary


func choose(index: int = 0) -> bool:
	## On a choice node, selects choices[index]. On a dialogue/other node, moves
	## to its next node (index is ignored). Returns false and logs on bad input.
	if _chapter_id.is_empty() or _current_node_id.is_empty() or not _chapter_nodes.has(_current_node_id):
		push_error("StoryEngine: choose() called with no active chapter; call start_chapter() first.")
		return false
	if not _chapter_active:
		push_error("StoryEngine: chapter '%s' has already finished." % _chapter_id)
		return false
	var node: Dictionary = _chapter_nodes[_current_node_id]
	var choices := _node_choices(node)
	if not choices.is_empty():
		if index < 0 or index >= choices.size():
			push_error("StoryEngine: choice index %d is out of range at node '%s' in chapter '%s' (%d available)." % [index, _current_node_id, _chapter_id, choices.size()])
			return false
		var choice = choices[index]
		if typeof(choice) != TYPE_DICTIONARY:
			push_error("StoryEngine: choice %d at node '%s' in chapter '%s' is not an object." % [index, _current_node_id, _chapter_id])
			return false
		var target := _next_ref(choice)
		if target.is_empty():
			if _has_end_marker(choice):
				return _finish_chapter()
			push_error("StoryEngine: choice %d at node '%s' in chapter '%s' has no next node." % [index, _current_node_id, _chapter_id])
			return false
		return _enter_chapter_node(target)
	var next_id := _next_ref(node)
	if next_id.is_empty():
		return _finish_chapter()
	return _enter_chapter_node(next_id)


func advance() -> bool:
	## Convenience wrapper for non-choice nodes.
	return choose(0)


func _enter_chapter_node(node_id: String) -> bool:
	if not _chapter_nodes.has(node_id):
		push_error("StoryEngine: invalid next node '%s' in chapter '%s' (from '%s')." % [node_id, _chapter_id, _current_node_id])
		return false
	var node = _chapter_nodes[node_id]
	if typeof(node) != TYPE_DICTIONARY:
		push_error("StoryEngine: node '%s' in chapter '%s' is not an object." % [node_id, _chapter_id])
		return false
	_current_node_id = node_id
	_chapter_active = true
	node_changed.emit((node as Dictionary).duplicate(true))
	if _is_chapter_end_node(node):
		_chapter_active = false
		chapter_finished.emit(_chapter_id)
	return true


func _finish_chapter() -> bool:
	_chapter_active = false
	chapter_finished.emit(_chapter_id)
	return true


func _chapter_key(id: String) -> String:
	var key := id.strip_edges()
	if key.begins_with(CHAPTERS_DIR):
		key = key.substr(CHAPTERS_DIR.length())
	if key.ends_with(".json"):
		key = key.substr(0, key.length() - 5)
	return key.strip_edges()


func _load_chapter_source(chapter_key: String) -> Dictionary:
	var path := CHAPTERS_DIR + chapter_key + ".json"
	if not FileAccess.file_exists(path):
		push_error("StoryEngine: chapter file not found: " + path)
		return {}
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		push_error("StoryEngine: unable to open chapter file: " + path)
		return {}
	var text := file.get_as_text()
	file.close()
	var parsed = JSON.parse_string(text)
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("StoryEngine: chapter file must contain a JSON object: " + path)
		return {}
	var source: Dictionary = parsed
	if not source.has("nodes") and typeof(source.get("chapter")) == TYPE_DICTIONARY:
		var wrapped: Dictionary = source["chapter"]
		if wrapped.has("nodes") or wrapped.has("id"):
			source = wrapped
	return source


func _parse_chapter(chapter_key: String, source: Dictionary) -> Dictionary:
	var raw_nodes = source.get("nodes", null)
	if raw_nodes == null:
		push_error("StoryEngine: chapter '%s' has no 'nodes'." % chapter_key)
		return {}
	var nodes: Dictionary = {}
	if typeof(raw_nodes) == TYPE_DICTIONARY:
		var raw_dict: Dictionary = raw_nodes
		for dict_key in raw_dict.keys():
			var key_id := str(dict_key).strip_edges()
			var dict_value = raw_dict[dict_key]
			if key_id.is_empty():
				push_error("StoryEngine: chapter '%s' contains a node with an empty id." % chapter_key)
				return {}
			if typeof(dict_value) != TYPE_DICTIONARY:
				push_error("StoryEngine: node '%s' in chapter '%s' must be an object." % [key_id, chapter_key])
				return {}
			var dict_node: Dictionary = (dict_value as Dictionary).duplicate(true)
			var declared_id := str(dict_node.get("id", "")).strip_edges()
			if declared_id.is_empty():
				dict_node["id"] = key_id
			elif declared_id != key_id:
				push_error("StoryEngine: node key '%s' does not match its id '%s' in chapter '%s'." % [key_id, declared_id, chapter_key])
				return {}
			nodes[key_id] = dict_node
	elif typeof(raw_nodes) == TYPE_ARRAY:
		var raw_list: Array = raw_nodes
		var node_index := 0
		for list_entry in raw_list:
			if typeof(list_entry) != TYPE_DICTIONARY:
				push_error("StoryEngine: node at index %d in chapter '%s' must be an object." % [node_index, chapter_key])
				return {}
			var list_node: Dictionary = (list_entry as Dictionary).duplicate(true)
			var list_id := str(list_node.get("id", "")).strip_edges()
			if list_id.is_empty():
				push_error("StoryEngine: node at index %d in chapter '%s' is missing an id." % [node_index, chapter_key])
				return {}
			if nodes.has(list_id):
				push_error("StoryEngine: duplicate node id '%s' in chapter '%s'." % [list_id, chapter_key])
				return {}
			list_node["id"] = list_id
			nodes[list_id] = list_node
			node_index += 1
	else:
		push_error("StoryEngine: 'nodes' in chapter '%s' must be an object or array." % chapter_key)
		return {}
	if nodes.is_empty():
		push_error("StoryEngine: chapter '%s' has no nodes." % chapter_key)
		return {}
	for checked_id in nodes.keys():
		if not _validate_node_structure(str(checked_id), nodes[checked_id], chapter_key):
			return {}
	var entry := _chapter_entry_ref(source)
	if entry.is_empty():
		entry = str(nodes.keys()[0])
	if not nodes.has(entry):
		push_error("StoryEngine: start node '%s' does not exist in chapter '%s'." % [entry, chapter_key])
		return {}
	return {"id": chapter_key, "entry_node_id": entry, "nodes": nodes}


func _validate_node_structure(node_id: String, node: Dictionary, chapter_key: String) -> bool:
	for key in ["choices", "options"]:
		if not node.has(key):
			continue
		var raw_choices = node[key]
		if typeof(raw_choices) != TYPE_ARRAY:
			push_error("StoryEngine: '%s' on node '%s' in chapter '%s' must be an array." % [key, node_id, chapter_key])
			return false
		var choice_index := 0
		for choice in raw_choices:
			if typeof(choice) != TYPE_DICTIONARY:
				push_error("StoryEngine: choice %d on node '%s' in chapter '%s' must be an object." % [choice_index, node_id, chapter_key])
				return false
			choice_index += 1
		if (raw_choices as Array).is_empty() and _node_type(node) == "choice":
			push_error("StoryEngine: choice node '%s' in chapter '%s' has no choices." % [node_id, chapter_key])
			return false
		return true
	if _node_type(node) == "choice":
		push_error("StoryEngine: choice node '%s' in chapter '%s' is missing 'choices'." % [node_id, chapter_key])
		return false
	return true


func _node_type(node: Dictionary) -> String:
	return str(node.get("type", "")).strip_edges().to_lower()


func _node_choices(node: Dictionary) -> Array:
	for key in ["choices", "options"]:
		if node.has(key) and typeof(node[key]) == TYPE_ARRAY:
			return node[key] as Array
	return []


func _next_ref(data: Dictionary) -> String:
	for key in CHAPTER_NEXT_KEYS:
		if data.has(key):
			var ref := _ref_value(data[key])
			if not ref.is_empty():
				return ref
	return ""


func _chapter_entry_ref(source: Dictionary) -> String:
	for key in CHAPTER_START_KEYS:
		if source.has(key):
			var ref := _ref_value(source[key])
			if not ref.is_empty():
				return ref
	return ""


func _ref_value(value) -> String:
	if typeof(value) == TYPE_STRING or typeof(value) == TYPE_STRING_NAME:
		return str(value).strip_edges()
	if typeof(value) == TYPE_DICTIONARY:
		var dict_value: Dictionary = value
		for key in ["node", "node_id", "nodeId", "next", "next_node", "nextNodeId", "target", "id"]:
			if dict_value.has(key):
				var ref := _ref_value(dict_value[key])
				if not ref.is_empty():
					return ref
	return ""


func _has_end_marker(data: Dictionary) -> bool:
	for key in ["ending", "endingId", "ending_id", "endingKey", "ending_key"]:
		if data.has(key) and not str(data[key]).is_empty():
			return true
	for key in ["end", "is_end", "isEnd", "finish", "finishes_chapter", "finishesChapter"]:
		if bool(data.get(key, false)):
			return true
	return false


func _is_chapter_end_node(node: Dictionary) -> bool:
	if CHAPTER_END_TYPES.has(_node_type(node)):
		return true
	if not _node_choices(node).is_empty():
		return false
	if not _next_ref(node).is_empty():
		return false
	return true
