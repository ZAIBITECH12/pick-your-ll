extends Control
## Main menu screen: title, Start, Settings, and Quit actions.

const STORY_SCREEN_PATH := "res://scenes/story_screen.tscn"
const SETTINGS_SCREEN_PATH := "res://scenes/settings.tscn"
const START_CHAPTER_ID := "chapter1"

@onready var start_button: Button = %StartButton
@onready var settings_button: Button = %SettingsButton
@onready var quit_button: Button = %QuitButton


func _ready() -> void:
	start_button.pressed.connect(_on_start_pressed)
	settings_button.pressed.connect(_on_settings_pressed)
	quit_button.pressed.connect(_on_quit_pressed)
	start_button.grab_focus()


func _on_start_pressed() -> void:
	# Load chapter 1 first so StoryScreen can render StoryEngine.current_node()
	# as soon as its scene becomes active.
	if not StoryEngine.start_chapter(START_CHAPTER_ID):
		return
	get_tree().change_scene_to_file(STORY_SCREEN_PATH)


func _on_settings_pressed() -> void:
	get_tree().change_scene_to_file(SETTINGS_SCREEN_PATH)


func _on_quit_pressed() -> void:
	get_tree().quit()
