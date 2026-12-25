extends Control
## Illustrated heroine portrait preview for the profile screen.
## Replaces the earlier code-drawn vector avatar with Maya's semi-realistic illustration.

const DEFAULT_PORTRAIT := "res://assets/characters/maya_neutral.webp"

var profile: Dictionary = {}
var _frame: PanelContainer
var _portrait: TextureRect


func _init() -> void:
	custom_minimum_size = Vector2(380, 480)
	size = Vector2(380, 480)
	size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	_build()


func _build() -> void:
	_frame = PanelContainer.new()
	_frame.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.09, 0.067, 0.11, 0.9)
	style.border_color = Color(0.886, 0.761, 0.565, 0.65)
	style.set_border_width_all(2)
	style.set_corner_radius_all(24)
	style.content_margin_left = 10
	style.content_margin_top = 10
	style.content_margin_right = 10
	style.content_margin_bottom = 0
	_frame.add_theme_stylebox_override("panel", style)
	add_child(_frame)

	_portrait = TextureRect.new()
	_portrait.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_portrait.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if ResourceLoader.exists(DEFAULT_PORTRAIT):
		_portrait.texture = load(DEFAULT_PORTRAIT)
	_frame.add_child(_portrait)


func set_profile(p_profile: Dictionary) -> void:
	profile = p_profile
	if _portrait != null and ResourceLoader.exists(DEFAULT_PORTRAIT):
		_portrait.texture = load(DEFAULT_PORTRAIT)
