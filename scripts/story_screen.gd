extends Control
## Story screen: renders the current StoryEngine node, its choices, and text
## revealed at the text_speed persisted by GameState.

const MAIN_MENU_PATH := "res://scenes/main_menu.tscn"
const START_CHAPTER_ID := "chapter1"
const MIN_TEXT_SPEED := 10.0
const MAX_TEXT_SPEED := 80.0
const DEFAULT_TEXT_SPEED := 35.0
const ENDING_TYPES := ["end", "ending", "finish", "finished", "complete", "completed"]
const NEXT_KEYS := [
	"next", "next_node", "next_node_id", "nextNode", "nextNodeId", "next_id", "nextId",
	"goto", "go_to", "target", "to", "continue",
]

@onready var speaker_label: Label = %SpeakerLabel
@onready var text_label: Label = %TextLabel
@onready var choices_container: VBoxContainer = %ChoicesContainer
@onready var continue_button: Button = %ContinueButton
@onready var menu_button: Button = %MenuButton

var _text_speed: float = DEFAULT_TEXT_SPEED
var _reveal_progress: float = 0.0
var _revealing: bool = false
var _returning_to_menu: bool = false


func _ready() -> void:
	set_process(false)
	_text_speed = clampf(float(GameState.get_setting("text_speed", DEFAULT_TEXT_SPEED)), MIN_TEXT_SPEED, MAX_TEXT_SPEED)
	continue_button.pressed.connect(_on_continue_pressed)
	menu_button.pressed.connect(_on_menu_pressed)
	StoryEngine.node_changed.connect(_on_node_changed)
	StoryEngine.chapter_finished.connect(_on_chapter_finished)
	# MainMenu already called StoryEngine.start_chapter("chapter1") before changing
	# scenes, so pick up the active node. A fresh StoryScreen (or one opened after a
	# finished chapter) starts chapter 1 itself.
	var node: Dictionary = StoryEngine.current_node()
	if node.is_empty() or _is_ending_node(node):
		if not StoryEngine.start_chapter(START_CHAPTER_ID):
			_show_load_error()
		return
	_render_node(node)


func _process(delta: float) -> void:
	if not _revealing:
		return
	var total := text_label.text.length()
	_reveal_progress += delta * _text_speed
	var shown := clampi(int(_reveal_progress), 0, total)
	if shown >= total:
		_finish_text_reveal()
		return
	text_label.visible_characters = shown


func _on_node_changed(node) -> void:
	if typeof(node) == TYPE_DICTIONARY:
		_render_node(node as Dictionary)


func _on_chapter_finished(_chapter_id: String) -> void:
	if _returning_to_menu:
		return
	_returning_to_menu = true
	_revealing = false
	set_process(false)
	call_deferred("_return_to_main_menu")


func _on_continue_pressed() -> void:
	if _returning_to_menu:
		return
	# Non-choice nodes advance through choose(0); failures are logged by StoryEngine.
	StoryEngine.choose(0)


func _on_choice_pressed(index: int) -> void:
	if _returning_to_menu:
		return
	StoryEngine.choose(index)


func _on_menu_pressed() -> void:
	_return_to_main_menu()


func _return_to_main_menu() -> void:
	if not is_inside_tree():
		return
	get_tree().change_scene_to_file(MAIN_MENU_PATH)


func _render_node(node: Dictionary) -> void:
	speaker_label.text = str(node.get("speaker", ""))
	text_label.text = str(node.get("text", ""))
	_clear_choices()
	_start_text_reveal()
	var choices: Array = _node_choices(node)
	if not choices.is_empty():
		continue_button.visible = false
		choices_container.visible = true
		_build_choice_buttons(choices)
		return
	choices_container.visible = false
	if _is_ending_node(node):
		continue_button.visible = false
		menu_button.grab_focus()
		return
	continue_button.visible = true
	continue_button.grab_focus()


func _build_choice_buttons(choices: Array) -> void:
	var first_button: Button = null
	for index in range(choices.size()):
		var choice = choices[index]
		if typeof(choice) != TYPE_DICTIONARY:
			continue
		var button := Button.new()
		button.name = "Choice%d" % (index + 1)
		button.text = str((choice as Dictionary).get("text", ""))
		button.custom_minimum_size = Vector2(0, 96)
		button.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		button.theme_type_variation = &"ChoiceButton"
		button.pressed.connect(_on_choice_pressed.bind(index))
		choices_container.add_child(button)
		if first_button == null:
			first_button = button
	if first_button != null:
		first_button.grab_focus()


func _clear_choices() -> void:
	for child in choices_container.get_children():
		choices_container.remove_child(child)
		child.queue_free()


func _start_text_reveal() -> void:
	_reveal_progress = 0.0
	var total := text_label.text.length()
	if total <= 0 or _text_speed <= 0.0:
		_finish_text_reveal()
		return
	_revealing = true
	text_label.visible_characters = 0
	set_process(true)


func _finish_text_reveal() -> void:
	_revealing = false
	text_label.visible_characters = -1
	set_process(false)


func _node_choices(node: Dictionary) -> Array:
	var raw = node.get("choices", [])
	if typeof(raw) == TYPE_ARRAY:
		return raw as Array
	return []


func _is_ending_node(node: Dictionary) -> bool:
	# Mirrors StoryEngine's end detection for nodes without choices.
	if ENDING_TYPES.has(str(node.get("type", "")).to_lower()):
		return true
	if not str(node.get("ending_id", "")).is_empty():
		return true
	if bool(node.get("end", false)) or bool(node.get("ending", false)):
		return true
	# No choices and no outgoing next reference: StoryEngine finishes the chapter here.
	return not _has_next_ref(node)


func _has_next_ref(node: Dictionary) -> bool:
	for key in NEXT_KEYS:
		if not node.has(key):
			continue
		var value = node[key]
		if typeof(value) == TYPE_STRING and not (value as String).strip_edges().is_empty():
			return true
		if typeof(value) == TYPE_DICTIONARY and not (value as Dictionary).is_empty():
			return true
	return false


func _show_load_error() -> void:
	_clear_choices()
	_finish_text_reveal()
	speaker_label.text = "Story"
	text_label.text = "This chapter could not be loaded. Check the story data and try again."
	choices_container.visible = false
	continue_button.visible = false
	menu_button.grab_focus()
