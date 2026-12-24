extends Control
## Settings screen: adjusts text speed and persists it through GameState.

const MAIN_MENU_PATH := "res://scenes/main_menu.tscn"
const MIN_TEXT_SPEED := 10.0
const MAX_TEXT_SPEED := 80.0
const DEFAULT_TEXT_SPEED := 35.0

@onready var text_speed_slider: HSlider = %TextSpeedSlider
@onready var text_speed_value: Label = %TextSpeedValue
@onready var back_button: Button = %BackButton


func _ready() -> void:
	var speed := clampf(float(GameState.get_setting("text_speed", DEFAULT_TEXT_SPEED)), MIN_TEXT_SPEED, MAX_TEXT_SPEED)
	text_speed_slider.min_value = MIN_TEXT_SPEED
	text_speed_slider.max_value = MAX_TEXT_SPEED
	text_speed_slider.step = 1.0
	text_speed_slider.value = speed
	_update_value_label(speed)
	text_speed_slider.value_changed.connect(_on_text_speed_changed)
	back_button.pressed.connect(_on_back_pressed)
	back_button.grab_focus()


func _on_text_speed_changed(value: float) -> void:
	var speed := clampf(value, MIN_TEXT_SPEED, MAX_TEXT_SPEED)
	_update_value_label(speed)
	# Persists immediately to user://settings.cfg through GameState.
	GameState.set_setting("text_speed", speed)


func _update_value_label(speed: float) -> void:
	text_speed_value.text = "%d chars/sec" % int(round(speed))


func _on_back_pressed() -> void:
	GameState.save_settings()
	get_tree().change_scene_to_file(MAIN_MENU_PATH)
