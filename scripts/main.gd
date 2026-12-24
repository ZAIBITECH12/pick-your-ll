extends Control
## Main entry scene and UI controller for Pick Your Love Lines.
## All player-facing prose comes from story JSON / the localization catalog via StoryEngine.

const GameStateScript = preload("res://scripts/game_state.gd")
const StoryEngineScript = preload("res://scripts/story_engine.gd")
const AudioManagerScript = preload("res://scripts/audio_manager.gd")
const AdsServiceScript = preload("res://scripts/ads_service.gd")
const ResultCardScript = preload("res://scripts/result_card.gd")
const CreatorPreviewScript = preload("res://scripts/creator_preview.gd")

const GOLD := Color("D4A24C")
const PALE_GOLD := Color("F0D58A")
const IVORY := Color("F6EBDD")
const MUTED := Color("CDB9A6")
const BLACK := Color("0B0A0C")
const BURGUNDY := Color("3A0912")
const BURGUNDY_LIGHT := Color("7A1F35")
const SUCCESS := Color("8FD19E")

const NOTIF_WM_CLOSE := 1006
const NOTIF_APP_PAUSED := 2015
const NOTIF_APP_FOCUS_OUT := 2017

const CHARACTER_ORDER := ["chr_wren", "chr_theo", "chr_dahlia", "chr_milo"]
const TEXT_SIZE_VALUES := ["small", "medium", "large"]
const TIMER_OPTIONS := [10, 15, 20]
const GALA_BACKGROUNDS := ["bg_theatre_exterior", "bg_grand_lobby", "bg_rotunda_display", "bg_ballroom_masquerade"]

var state
var engine
var audio
var ads

var screen_root: Control
var _screen := "title"
var _back_targets: Dictionary = {}
var _ending_id := ""

# Story UI references (rebuilt whenever the story screen is opened)
var _bg_rect: TextureRect
var _portrait_rect: TextureRect
var _chapter_label: Label
var _speaker_label: Label
var _text_label: Label
var _continue_label: Label
var _gate_button: Button
var _feedback_label: Label
var _dialogue_panel: PanelContainer
var _choice_panel: PanelContainer
var _prompt_label: Label
var _timer_label: Label
var _choices_box: VBoxContainer

var _active_speaker_id := ""
var _active_expr := "neutral"
var _typing := false
var _full_text := ""
var _visible_chars_float := 0.0
var _auto_timer := 0.0
var _feedback_text := ""
var _last_tap_msec := -1000
var _timer_node_id := ""
var _timer_active := false
var _timer_left := 0.0

# Evidence Board interaction state
var _board_slots: Dictionary = {}
var _board_selected: Dictionary = {}
var _board_hint: Dictionary = {}
var _board_back := "story"

# Character creator state
var _creator_profile: Dictionary = {}
var _creator_editing := false
var _creator_preview: Control
var _creator_name_edit: LineEdit

# Modal overlay state
var _overlay_root: Control
var _overlay_open := false
var _ad_active := false
var _ad_reward_id := ""
var _ad_time_left := 0.0
var _ad_countdown_label: Label
var _ad_claim_button: Button

# Toast state
var _toast_panel: PanelContainer
var _toast_label: Label
var _toast_timer := 0.0
var _toast_queue: Array = []

var _texture_cache: Dictionary = {}


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	state = GameStateScript.new()
	engine = StoryEngineScript.new(state)
	# The game's Evidence Board is player-driven; set true to mirror auto-solve test mode.
	engine.auto_solve_deductions = false
	audio = AudioManagerScript.new()
	audio.name = "AudioManager"
	add_child(audio)
	ads = AdsServiceScript.new()
	if state.has_save():
		state.load_game()
	_build_layers()
	audio.apply_settings(state.get_settings())
	get_tree().auto_accept_quit = false
	_show_title()


func _build_layers() -> void:
	screen_root = Control.new()
	screen_root.name = "ScreenRoot"
	screen_root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	screen_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(screen_root)

	_overlay_root = Control.new()
	_overlay_root.name = "OverlayRoot"
	_overlay_root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_overlay_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_overlay_root.visible = false
	_overlay_root.z_index = 40
	add_child(_overlay_root)

	_toast_panel = PanelContainer.new()
	_toast_panel.name = "Toast"
	_toast_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_toast_panel.add_theme_stylebox_override("panel", _stylebox(Color("1E1217"), GOLD, 2, 16, 14))
	_toast_panel.anchor_left = 0.0
	_toast_panel.anchor_right = 1.0
	_toast_panel.anchor_top = 0.0
	_toast_panel.anchor_bottom = 0.0
	_toast_panel.offset_left = 56
	_toast_panel.offset_right = -56
	_toast_panel.offset_top = 86
	_toast_panel.offset_bottom = 232
	_toast_panel.visible = false
	_toast_panel.z_index = 50
	add_child(_toast_panel)
	_toast_label = _label("", 28, IVORY, true, HORIZONTAL_ALIGNMENT_CENTER)
	_toast_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_toast_panel.add_child(_toast_label)


func _notification(what: int) -> void:
	if state == null:
		return
	if what == NOTIF_WM_CLOSE:
		_autosave()
		get_tree().quit()
	elif what == NOTIF_APP_PAUSED or what == NOTIF_APP_FOCUS_OUT:
		_autosave()


func _process(delta: float) -> void:
	_process_toast(delta)
	if _ad_active:
		_process_ad(delta)
	if _screen == "story" and not _overlay_open:
		_process_story(delta)


# ---------------------------------------------------------------------------
# Small UI helpers
# ---------------------------------------------------------------------------

func _stylebox(bg: Color, border: Color, border_w: int = 2, radius: int = 16, pad: int = 20) -> StyleBoxFlat:
	var box := StyleBoxFlat.new()
	box.bg_color = bg
	box.border_color = border
	box.set_border_width_all(border_w)
	box.set_corner_radius_all(radius)
	box.content_margin_left = pad
	box.content_margin_right = pad
	box.content_margin_top = pad
	box.content_margin_bottom = pad
	return box


func _style_panel(panel: PanelContainer, bg: Color, border: Color, border_w: int = 2, radius: int = 18, pad: int = 22) -> void:
	panel.add_theme_stylebox_override("panel", _stylebox(bg, border, border_w, radius, pad))


func _panel_bg() -> Color:
	if bool(state.get_settings().get("high_contrast", false)):
		return Color(0.0, 0.0, 0.0, 0.97)
	return Color(0.055, 0.043, 0.055, 0.93)


func _body_color() -> Color:
	if bool(state.get_settings().get("high_contrast", false)):
		return Color("FFFFFF")
	return IVORY


func _label(text: String, fsize: int = 30, color: Color = IVORY, wrap: bool = true, align: int = HORIZONTAL_ALIGNMENT_LEFT) -> Label:
	var label := Label.new()
	label.text = text
	if wrap:
		label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	label.horizontal_alignment = align
	label.add_theme_font_size_override("font_size", fsize)
	label.add_theme_color_override("font_color", color)
	label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return label


func _apply_button_style(btn: BaseButton, primary: bool = false) -> void:
	var normal_bg := GOLD if primary else Color("21131A")
	var normal_border := GOLD if primary else Color("8A6A36")
	var fg := BLACK if primary else IVORY
	btn.add_theme_stylebox_override("normal", _stylebox(normal_bg, normal_border, 2, 16, 16))
	btn.add_theme_stylebox_override("hover", _stylebox(PALE_GOLD if primary else Color("3A1C27"), PALE_GOLD, 3, 16, 16))
	btn.add_theme_stylebox_override("pressed", _stylebox(Color("B98A36") if primary else Color("4A1B2A"), PALE_GOLD, 3, 16, 16))
	btn.add_theme_stylebox_override("disabled", _stylebox(Color("161216"), Color("3A3238"), 2, 16, 16))
	btn.add_theme_stylebox_override("focus", _stylebox(Color(0, 0, 0, 0), PALE_GOLD, 3, 16, 16))
	btn.add_theme_color_override("font_color", fg)
	btn.add_theme_color_override("font_hover_color", BLACK if primary else PALE_GOLD)
	btn.add_theme_color_override("font_pressed_color", BLACK if primary else PALE_GOLD)
	btn.add_theme_color_override("font_focus_color", fg)
	btn.add_theme_color_override("font_disabled_color", Color("8A7E82"))
	btn.add_theme_font_size_override("font_size", 30)


func _button(text: String, callable: Callable = Callable(), primary: bool = false, min_height: int = 92) -> Button:
	var btn := Button.new()
	btn.text = text
	btn.custom_minimum_size = Vector2(0, min_height)
	btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	btn.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_apply_button_style(btn, primary)
	if callable.is_valid():
		btn.pressed.connect(callable)
	return btn


func _make_option(items: Array, selected_index: int, on_selected: Callable = Callable()) -> OptionButton:
	var opt := OptionButton.new()
	for item in items:
		opt.add_item(str(item))
	if not items.is_empty():
		opt.selected = clampi(selected_index, 0, items.size() - 1)
	opt.custom_minimum_size = Vector2(0, 84)
	opt.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	opt.add_theme_font_size_override("font_size", 28)
	_apply_button_style(opt, false)
	var popup := opt.get_popup()
	popup.add_theme_color_override("font_color", IVORY)
	popup.add_theme_color_override("font_hover_color", BLACK)
	popup.add_theme_stylebox_override("panel", _stylebox(Color("1A1014"), GOLD, 2, 10, 8))
	popup.add_theme_stylebox_override("hover", _stylebox(GOLD, GOLD, 1, 8, 6))
	if on_selected.is_valid():
		opt.item_selected.connect(on_selected)
	return opt


func _vbox(sep: int = 18) -> VBoxContainer:
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", sep)
	box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return box


func _hbox(sep: int = 14) -> HBoxContainer:
	var box := HBoxContainer.new()
	box.add_theme_constant_override("separation", sep)
	return box


func _spacer(height: float = 20.0) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(0, height)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return c


func _section_header(text: String) -> Label:
	var lbl := _label(text, 38, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT)
	return lbl


func _clear_children(node: Node) -> void:
	if node == null:
		return
	for child in node.get_children():
		node.remove_child(child)
		child.queue_free()


func _clear_screen() -> void:
	_clear_children(screen_root)
	_bg_rect = null
	_portrait_rect = null
	_chapter_label = null
	_speaker_label = null
	_text_label = null
	_continue_label = null
	_gate_button = null
	_feedback_label = null
	_dialogue_panel = null
	_choice_panel = null
	_prompt_label = null
	_timer_label = null
	_choices_box = null


func _build_scaffold(title_text: String, back_callable: Callable = Callable(), back_text: String = "") -> VBoxContainer:
	_clear_screen()
	var bg := ColorRect.new()
	bg.color = BLACK
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen_root.add_child(bg)
	var margin := MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 44)
	margin.add_theme_constant_override("margin_right", 44)
	margin.add_theme_constant_override("margin_top", 72)
	margin.add_theme_constant_override("margin_bottom", 52)
	screen_root.add_child(margin)
	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 18)
	margin.add_child(root)
	if back_callable.is_valid():
		var top := HBoxContainer.new()
		root.add_child(top)
		if back_text.is_empty():
			back_text = engine.t("ui.back")
		var back_btn := _button(back_text, back_callable, false, 76)
		back_btn.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		back_btn.custom_minimum_size = Vector2(250, 76)
		top.add_child(back_btn)
	var title := _label(title_text, 54, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT)
	root.add_child(title)
	var rule := ColorRect.new()
	rule.color = GOLD
	rule.custom_minimum_size = Vector2(0, 3)
	rule.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(rule)
	var scroll := ScrollContainer.new()
	scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	root.add_child(scroll)
	var body := VBoxContainer.new()
	body.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_theme_constant_override("separation", 20)
	scroll.add_child(body)
	return body


func _load_texture(path: String) -> Texture2D:
	if path.is_empty():
		return null
	if _texture_cache.has(path):
		return _texture_cache[path]
	if not ResourceLoader.exists(path):
		return null
	var resource = load(path)
	if resource is Texture2D:
		var texture: Texture2D = resource
		_texture_cache[path] = texture
		return texture
	return null


func _set_texture(rect: TextureRect, path: String) -> void:
	if rect == null:
		return
	rect.texture = _load_texture(path)


func _autosave() -> void:
	if state != null:
		state.save_game()


func _can_continue() -> bool:
	if not state.has_save():
		return false
	var run = state.s.get("run", {})
	if typeof(run) != TYPE_DICTIONARY:
		return false
	return str(run.get("current_node_id", "")) != ""


func _ambience_for_background(bg_id: String) -> String:
	if GALA_BACKGROUNDS.has(bg_id):
		return "amb_gala_crowd"
	return "amb_backstage"


# ---------------------------------------------------------------------------
# Toasts
# ---------------------------------------------------------------------------

func _toast(text: String) -> void:
	if text.strip_edges().is_empty():
		return
	_toast_queue.append(text)
	if not _toast_panel.visible:
		_show_next_toast()


func _show_next_toast() -> void:
	if _toast_queue.is_empty():
		_toast_panel.visible = false
		return
	_toast_label.text = str(_toast_queue.pop_front())
	_toast_panel.visible = true
	_toast_timer = 2.8


func _process_toast(delta: float) -> void:
	if _toast_panel == null or not _toast_panel.visible:
		return
	_toast_timer -= delta
	if _toast_timer <= 0.0:
		if _toast_queue.is_empty():
			_toast_panel.visible = false
		else:
			_show_next_toast()


# ---------------------------------------------------------------------------
# Modal overlays: consent, test rewarded ad, confirmations
# ---------------------------------------------------------------------------

func _start_modal(width: float = 900.0) -> VBoxContainer:
	_clear_children(_overlay_root)
	_overlay_open = true
	_overlay_root.visible = true
	_overlay_root.mouse_filter = Control.MOUSE_FILTER_STOP
	var dim := ColorRect.new()
	dim.color = Color(0.0, 0.0, 0.0, 0.78)
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_overlay_root.add_child(dim)
	var center := CenterContainer.new()
	center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_overlay_root.add_child(center)
	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 32)
	margin.add_theme_constant_override("margin_right", 32)
	margin.add_theme_constant_override("margin_top", 32)
	margin.add_theme_constant_override("margin_bottom", 32)
	center.add_child(margin)
	var panel := PanelContainer.new()
	panel.custom_minimum_size = Vector2(width, 0)
	_style_panel(panel, Color("140C12"), GOLD, 3, 22, 28)
	margin.add_child(panel)
	var v := _vbox(18)
	panel.add_child(v)
	return v


func _close_overlay() -> void:
	_ad_active = false
	_ad_countdown_label = null
	_ad_claim_button = null
	_overlay_open = false
	if _overlay_root != null:
		_clear_children(_overlay_root)
		_overlay_root.visible = false
		_overlay_root.mouse_filter = Control.MOUSE_FILTER_IGNORE


func _confirm_then(callable: Callable) -> void:
	_close_overlay()
	if callable.is_valid():
		callable.call()


func _show_confirm_modal(body_text: String, confirm_callable: Callable, title_text: String = "") -> void:
	var v := _start_modal(880.0)
	var heading: String = title_text if not title_text.is_empty() else engine.t("ui.confirm")
	v.add_child(_label(heading, 42, GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
	v.add_child(_label(body_text, 30, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	var row := _hbox(16)
	v.add_child(row)
	row.add_child(_button(engine.t("ui.cancel"), _close_overlay, false, 84))
	row.add_child(_button(engine.t("ui.confirm"), _confirm_then.bind(confirm_callable), true, 84))


func _consent_status_text() -> String:
	var consent := str(state.s.get("ads_consent", "unknown"))
	return engine.format_key("ui.bonus.consent_status", {"status": engine.t(ads.consent_status_key(consent))})


func _show_consent_modal(notice_key: String = "") -> void:
	var v := _start_modal(920.0)
	v.add_child(_label(engine.t("ui.consent.title"), 44, GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
	if not notice_key.is_empty():
		v.add_child(_label(engine.t(notice_key), 28, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
	v.add_child(_label(engine.t("ui.consent.body"), 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	v.add_child(_label(engine.format_key("ui.bonus.consent_status", {"status": engine.t(ads.consent_status_key(str(state.s.get("ads_consent", "unknown"))))}), 26, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))
	v.add_child(_button(engine.t("ui.consent.personalized"), _on_consent_chosen.bind(ads.CONSENT_PERSONALIZED), false, 84))
	v.add_child(_button(engine.t("ui.consent.non_personalized"), _on_consent_chosen.bind(ads.CONSENT_NON_PERSONALIZED), false, 84))
	v.add_child(_button(engine.t("ui.consent.none"), _on_consent_chosen.bind(ads.CONSENT_NONE), false, 84))
	v.add_child(_button(engine.t("ui.cancel"), _on_consent_cancel, false, 80))


func _on_consent_chosen(consent: String) -> void:
	if not ads.is_valid_consent(consent):
		return
	state.s["ads_consent"] = consent
	state.save_game()
	_close_overlay()
	_toast(engine.t("ui.toast.ad_consent_saved"))
	audio.play_sfx("sfx_ui_confirm")
	_refresh_after_overlay()


func _on_consent_cancel() -> void:
	_close_overlay()
	audio.play_sfx("sfx_ui_back")
	_refresh_after_overlay()


func _refresh_after_overlay() -> void:
	if _screen == "bonus":
		_show_bonus(str(_back_targets.get("bonus", "menu")))
	elif _screen == "settings":
		_show_settings(str(_back_targets.get("settings", "title")))


func _show_ad_modal(reward_id: String) -> void:
	_ad_reward_id = reward_id
	_ad_time_left = float(ads.TEST_REWARDED_DURATION)
	var v := _start_modal(920.0)
	v.add_child(_label(engine.t("ui.ad.title"), 44, GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
	v.add_child(_label(engine.t("ui.ad.body"), 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	v.add_child(_label(engine.format_key("ui.ad.id_label", {"unit": ads.static_rewarded_unit_id()}), 24, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))
	_ad_countdown_label = _label(engine.format_key("ui.ad.countdown", {"seconds": int(ceil(_ad_time_left))}), 34, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_CENTER)
	v.add_child(_ad_countdown_label)
	_ad_claim_button = _button(engine.t("ui.ad.claim"), _on_ad_claim, true, 88)
	_ad_claim_button.disabled = true
	v.add_child(_ad_claim_button)
	v.add_child(_button(engine.t("ui.ad.cancel"), _on_ad_cancel, false, 82))
	_ad_active = true


func _process_ad(delta: float) -> void:
	if not _ad_active:
		return
	if _ad_countdown_label == null or not is_instance_valid(_ad_countdown_label):
		_ad_active = false
		return
	_ad_time_left = maxf(0.0, _ad_time_left - delta)
	if _ad_time_left <= 0.0:
		_ad_active = false
		_ad_countdown_label.text = engine.t("ui.ad.ready")
		if _ad_claim_button != null and is_instance_valid(_ad_claim_button):
			_ad_claim_button.disabled = false
		audio.play_sfx("sfx_ui_confirm")
	else:
		_ad_countdown_label.text = engine.format_key("ui.ad.countdown", {"seconds": int(ceil(_ad_time_left))})


func _on_ad_claim() -> void:
	if _ad_active or _ad_reward_id.is_empty():
		return
	var reward_id := _ad_reward_id
	_ad_reward_id = ""
	_close_overlay()
	var result = engine.claim_rewarded_bonus(reward_id)
	if bool(result.get("ok", false)):
		_handle_engine_events(engine.consume_events())
		state.save_game()
		_toast(engine.t("ui.ad.reward_claimed"))
		if _screen == "bonus":
			_show_bonus(str(_back_targets.get("bonus", "menu")))


func _on_ad_cancel() -> void:
	_ad_reward_id = ""
	_close_overlay()
	audio.play_sfx("sfx_ui_back")
	if _screen == "bonus":
		_show_bonus(str(_back_targets.get("bonus", "menu")))


# ---------------------------------------------------------------------------
# Title and global navigation
# ---------------------------------------------------------------------------

func _back_from(screen_name: String) -> void:
	var target := str(_back_targets.get(screen_name, "menu"))
	if target == "title":
		_show_title()
	elif target == "ending":
		_on_back_to_story()
	elif target == "story":
		_show_story()
	else:
		_show_menu()


func _show_title() -> void:
	_screen = "title"
	_clear_screen()
	_close_overlay()
	audio.play_music("mus_title")
	audio.play_ambience("")
	var bg := ColorRect.new()
	bg.color = BLACK
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen_root.add_child(bg)
	var bg_tex := TextureRect.new()
	bg_tex.texture = _load_texture("res://assets/backgrounds/bg_theatre_exterior.svg")
	bg_tex.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	bg_tex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg_tex.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	bg_tex.modulate = Color(1, 1, 1, 0.55)
	bg_tex.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen_root.add_child(bg_tex)
	var shade := ColorRect.new()
	shade.color = Color(0, 0, 0, 0.28)
	shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen_root.add_child(shade)
	var margin := MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 56)
	margin.add_theme_constant_override("margin_right", 56)
	margin.add_theme_constant_override("margin_top", 104)
	margin.add_theme_constant_override("margin_bottom", 64)
	screen_root.add_child(margin)
	var root := _vbox(22)
	margin.add_child(root)
	var top_spacer := Control.new()
	top_spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root.add_child(top_spacer)
	root.add_child(_label(engine.t("ui.title"), 82, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
	root.add_child(_label(engine.t("ui.tagline"), 36, GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
	var rule := ColorRect.new()
	rule.color = GOLD
	rule.custom_minimum_size = Vector2(360, 4)
	rule.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	rule.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(rule)
	root.add_child(_label(engine.t("ui.title_footer"), 26, _body_color(), true, HORIZONTAL_ALIGNMENT_CENTER))
	var mid := Control.new()
	mid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root.add_child(mid)
	var center := CenterContainer.new()
	root.add_child(center)
	var buttons := VBoxContainer.new()
	buttons.custom_minimum_size = Vector2(780, 0)
	buttons.add_theme_constant_override("separation", 16)
	center.add_child(buttons)
	var can_continue := _can_continue()
	var cont_btn := _button(engine.t("ui.continue"), _on_title_continue, can_continue, 96)
	cont_btn.disabled = not can_continue
	buttons.add_child(cont_btn)
	buttons.add_child(_button(engine.t("ui.new_game"), _on_title_new, not can_continue, 96))
	buttons.add_child(_button(engine.t("ui.bonus.title"), _show_bonus.bind("title"), false, 86))
	buttons.add_child(_button(engine.t("ui.settings"), _show_settings.bind("title"), false, 86))
	buttons.add_child(_button(engine.t("ui.credits"), _show_credits, false, 86))
	buttons.add_child(_button(engine.t("ui.quit"), _on_quit, false, 86))
	var bottom_spacer := Control.new()
	bottom_spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root.add_child(bottom_spacer)


func _on_title_continue() -> void:
	if not state.load_game():
		_show_title()
		return
	audio.apply_settings(state.get_settings())
	engine.auto_solve_deductions = false
	engine.resume_from_state()
	_handle_engine_events(engine.consume_events())
	if engine.is_at_ending() and not engine.get_current_ending_id().is_empty():
		_show_ending(engine.get_current_ending_id())
		return
	_show_story(true)


func _on_title_new() -> void:
	if _can_continue():
		_show_confirm_modal(engine.t("ui.confirm_new_game"), _show_creator.bind(false), engine.t("ui.new_game"))
	else:
		_show_creator(false)


func _on_quit() -> void:
	_autosave()
	get_tree().quit()


func _show_menu() -> void:
	_screen = "menu"
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.menu.title"), _on_back_to_story, engine.t("ui.menu.resume"))
	body.add_child(_button(engine.t("ui.menu.case_file"), _show_case_file.bind("menu"), false, 84))
	body.add_child(_button(engine.t("ui.menu.board"), _show_board.bind("menu"), false, 84))
	body.add_child(_button(engine.t("ui.menu.bonds"), _show_bonds.bind("menu"), false, 84))
	body.add_child(_button(engine.t("ui.menu.wardrobe"), _show_wardrobe.bind("menu"), false, 84))
	body.add_child(_button(engine.t("ui.menu.chapter_map"), _show_chapters.bind("menu"), false, 84))
	body.add_child(_button(engine.t("ui.menu.love_lines"), _show_love_lines.bind("menu"), false, 84))
	body.add_child(_button(engine.t("ui.menu.endings"), _show_endings.bind("menu"), false, 84))
	body.add_child(_button(engine.t("ui.menu.bonus"), _show_bonus.bind("menu"), false, 84))
	body.add_child(_button(engine.t("ui.menu.settings"), _show_settings.bind("menu"), false, 84))
	body.add_child(_button(engine.t("ui.menu.save_title"), _save_and_title, false, 84))


func _save_and_title() -> void:
	_autosave()
	_show_title()


# ---------------------------------------------------------------------------
# Story screen
# ---------------------------------------------------------------------------

func _reset_story_visuals() -> void:
	_active_speaker_id = ""
	_active_expr = "neutral"
	_typing = false
	_full_text = ""
	_visible_chars_float = 0.0
	_auto_timer = 0.0
	_feedback_text = ""
	_timer_node_id = ""
	_timer_active = false
	_timer_left = 0.0
	_ending_id = ""


func _on_back_to_story() -> void:
	if engine.is_at_ending() and not engine.get_current_ending_id().is_empty():
		_show_ending(engine.get_current_ending_id())
	else:
		_show_story()


func _show_story(reset_visuals: bool = false) -> void:
	if reset_visuals:
		_reset_story_visuals()
	if engine.is_at_ending() and not engine.get_current_ending_id().is_empty():
		_show_ending(engine.get_current_ending_id())
		return
	var replay_result: Dictionary = engine.consume_replay_result()
	if not replay_result.is_empty():
		_show_replay_result(replay_result)
		return
	_screen = "story"
	_clear_screen()
	_close_overlay()
	_build_story_layout()
	_render_story_node()


func _build_story_layout() -> void:
	_bg_rect = TextureRect.new()
	_bg_rect.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_bg_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_bg_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_bg_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen_root.add_child(_bg_rect)
	var dim := ColorRect.new()
	dim.color = Color(0, 0, 0, 0.16)
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	dim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	screen_root.add_child(dim)

	var margin := MarginContainer.new()
	margin.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 36)
	margin.add_theme_constant_override("margin_right", 36)
	margin.add_theme_constant_override("margin_top", 62)
	margin.add_theme_constant_override("margin_bottom", 44)
	screen_root.add_child(margin)
	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 12)
	margin.add_child(root)

	var top := HBoxContainer.new()
	top.add_theme_constant_override("separation", 10)
	root.add_child(top)
	top.add_child(_toolbar_button(engine.t("ui.menu_button"), _show_menu))
	top.add_child(_toolbar_button(engine.t("ui.toolbar.case_file"), _show_case_file.bind("story")))
	top.add_child(_toolbar_button(engine.t("ui.toolbar.board"), _show_board.bind("story")))
	top.add_child(_toolbar_button(engine.t("ui.toolbar.bonds"), _show_bonds.bind("story")))

	_chapter_label = _label("", 26, MUTED, false, HORIZONTAL_ALIGNMENT_CENTER)
	root.add_child(_chapter_label)

	var art := Control.new()
	art.size_flags_vertical = Control.SIZE_EXPAND_FILL
	art.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	art.mouse_filter = Control.MOUSE_FILTER_IGNORE
	art.clip_contents = true
	root.add_child(art)
	_portrait_rect = TextureRect.new()
	_portrait_rect.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_portrait_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_portrait_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_portrait_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	art.add_child(_portrait_rect)

	_feedback_label = _label("", 26, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_LEFT)
	_feedback_label.visible = false
	root.add_child(_feedback_label)

	_dialogue_panel = PanelContainer.new()
	_dialogue_panel.mouse_filter = Control.MOUSE_FILTER_STOP
	_style_panel(_dialogue_panel, _panel_bg(), GOLD, 2, 20, 24)
	_dialogue_panel.gui_input.connect(_on_dialogue_gui_input)
	root.add_child(_dialogue_panel)
	var dv := VBoxContainer.new()
	dv.add_theme_constant_override("separation", 8)
	_dialogue_panel.add_child(dv)
	_speaker_label = _label("", 32, GOLD, false, HORIZONTAL_ALIGNMENT_LEFT)
	dv.add_child(_speaker_label)
	_text_label = _label("", 33, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT)
	_text_label.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_text_label.custom_minimum_size = Vector2(0, 250)
	dv.add_child(_text_label)
	var drow := HBoxContainer.new()
	drow.add_theme_constant_override("separation", 14)
	dv.add_child(drow)
	_gate_button = _button(engine.t("ui.open_board"), _show_board.bind("story"), true, 76)
	_gate_button.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	_gate_button.custom_minimum_size = Vector2(420, 76)
	_gate_button.visible = false
	drow.add_child(_gate_button)
	var grow := Control.new()
	grow.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grow.mouse_filter = Control.MOUSE_FILTER_IGNORE
	drow.add_child(grow)
	_continue_label = _label("▼", 30, GOLD, false, HORIZONTAL_ALIGNMENT_RIGHT)
	_continue_label.size_flags_horizontal = Control.SIZE_SHRINK_END
	drow.add_child(_continue_label)

	_choice_panel = PanelContainer.new()
	_style_panel(_choice_panel, _panel_bg(), GOLD, 2, 20, 24)
	root.add_child(_choice_panel)
	var cv := VBoxContainer.new()
	cv.add_theme_constant_override("separation", 12)
	_choice_panel.add_child(cv)
	var prompt_row := HBoxContainer.new()
	prompt_row.add_theme_constant_override("separation", 12)
	cv.add_child(prompt_row)
	_prompt_label = _label("", 31, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_LEFT)
	prompt_row.add_child(_prompt_label)
	_timer_label = _label("", 27, GOLD, false, HORIZONTAL_ALIGNMENT_RIGHT)
	_timer_label.size_flags_horizontal = Control.SIZE_SHRINK_END
	prompt_row.add_child(_timer_label)
	_choices_box = VBoxContainer.new()
	_choices_box.add_theme_constant_override("separation", 10)
	cv.add_child(_choices_box)


func _toolbar_button(text: String, callable: Callable) -> Button:
	var btn := _button(text, callable, false, 72)
	btn.add_theme_font_size_override("font_size", 25)
	return btn


func _dialogue_font_size() -> int:
	match str(state.get_settings().get("text_size", "medium")):
		"small":
			return 28
		"large":
			return 40
		_:
			return 33


func _choice_font_size() -> int:
	match str(state.get_settings().get("text_size", "medium")):
		"small":
			return 26
		"large":
			return 36
		_:
			return 30


func _render_story_node() -> void:
	if _screen != "story" or _text_label == null:
		return
	var node: Dictionary = engine.get_current_node()
	if node.is_empty():
		_show_title()
		return
	var node_type := str(node.get("type", ""))
	if node_type == "end":
		_after_story_change()
		return
	var run: Dictionary = state.s["run"]
	_chapter_label.text = engine.chapter_title(str(run.get("current_chapter_id", "")))
	var bg_id := str(run.get("background_id", "bg_theatre_exterior"))
	_set_texture(_bg_rect, engine.background_path(bg_id))
	if node.has("speakerId"):
		_active_speaker_id = str(node["speakerId"])
		_active_expr = str(node.get("expressionId", "neutral"))
	_speaker_label.add_theme_font_size_override("font_size", _dialogue_font_size() - 1)
	_text_label.add_theme_font_size_override("font_size", _dialogue_font_size())
	_text_label.add_theme_color_override("font_color", _body_color())
	_style_panel(_dialogue_panel, _panel_bg(), GOLD, 2, 20, 24)
	_style_panel(_choice_panel, _panel_bg(), GOLD, 2, 20, 24)
	if _active_speaker_id.is_empty():
		if _portrait_rect != null:
			_portrait_rect.texture = null
	else:
		var outfit := str(run.get("selected_outfit", "outfit_debut"))
		_set_texture(_portrait_rect, engine.portrait_path(_active_speaker_id, _active_expr, outfit))
	audio.play_music(str(run.get("music_id", "mus_title")))
	audio.play_ambience(_ambience_for_background(bg_id))
	if node_type == "choice":
		_dialogue_panel.visible = false
		_choice_panel.visible = true
		_feedback_label.visible = false
		_render_choices(node)
	else:
		_choice_panel.visible = false
		_dialogue_panel.visible = true
		_render_dialogue(node)


func _render_dialogue(node: Dictionary) -> void:
	_timer_active = false
	_timer_node_id = ""
	_typing = true
	_auto_timer = 0.0
	_visible_chars_float = 0.0
	_feedback_label.text = _feedback_text
	_feedback_label.visible = not _feedback_text.is_empty() and bool(state.get_settings().get("show_feedback", true))
	_feedback_text = ""
	var speaker_id := str(node.get("speakerId", ""))
	var speaker_name: String = "" if speaker_id.is_empty() else str(engine.character_name(speaker_id))
	_speaker_label.text = speaker_name
	_speaker_label.visible = not speaker_name.is_empty()
	_full_text = engine.t(str(node.get("textKey", "")))
	_text_label.text = _full_text
	_text_label.visible_characters = 0
	_continue_label.visible = false
	var show_gate: bool = str(node.get("id", "")) == "ch07_board_reminder" and not bool(state.has_flag("flag.ch07.d4_solved"))
	_gate_button.visible = show_gate
	if _full_text.is_empty():
		_finish_typing()


func _finish_typing() -> void:
	_typing = false
	if _text_label != null:
		_text_label.visible_characters = -1
	if _continue_label != null:
		_continue_label.visible = true
	_auto_timer = 0.0


func _process_story(delta: float) -> void:
	var node: Dictionary = engine.get_current_node()
	if node.is_empty():
		return
	var node_type := str(node.get("type", ""))
	if node_type == "dialogue":
		if _typing and _text_label != null:
			var speed := maxf(float(state.get_settings().get("text_speed", 35.0)), 1.0)
			_visible_chars_float += speed * delta
			if _visible_chars_float >= float(_full_text.length()):
				_finish_typing()
			else:
				_text_label.visible_characters = int(_visible_chars_float)
		elif bool(state.get_settings().get("auto_advance", false)) and _continue_label != null and _continue_label.visible and str(node.get("id", "")) != "ch07_board_reminder":
			_auto_timer += delta
			if _auto_timer >= 2.0:
				_auto_timer = 0.0
				_advance_dialogue()
	elif node_type == "choice":
		if _timer_active and bool(state.get_settings().get("timed_choices", false)):
			_timer_left = maxf(0.0, _timer_left - delta)
			_update_timer_label()
			if _timer_left <= 0.0:
				_timer_active = false
				_on_timer_expired()


func _on_dialogue_gui_input(event: InputEvent) -> void:
	var is_tap := false
	if event is InputEventScreenTouch:
		var touch := event as InputEventScreenTouch
		if touch.pressed:
			is_tap = true
	elif event is InputEventMouseButton:
		var mouse := event as InputEventMouseButton
		if mouse.pressed and mouse.button_index == MOUSE_BUTTON_LEFT:
			is_tap = true
	if not is_tap:
		return
	var now := Time.get_ticks_msec()
	if now - _last_tap_msec < 120:
		return
	_last_tap_msec = now
	accept_event()
	if _screen != "story":
		return
	var node: Dictionary = engine.get_current_node()
	if str(node.get("type", "")) != "dialogue":
		return
	if _typing:
		_finish_typing()
	else:
		_advance_dialogue()


func _advance_dialogue() -> void:
	if _screen != "story":
		return
	var node: Dictionary = engine.get_current_node()
	if str(node.get("type", "")) != "dialogue":
		return
	_feedback_text = ""
	audio.play_sfx("sfx_text_advance")
	if not engine.advance_dialogue():
		return
	_handle_engine_events(engine.consume_events())
	_after_story_change()


func _after_story_change() -> void:
	var replay_result: Dictionary = engine.consume_replay_result()
	if not replay_result.is_empty():
		_autosave()
		_show_replay_result(replay_result)
		return
	_autosave()
	if engine.is_at_ending() and not engine.get_current_ending_id().is_empty():
		_show_ending(engine.get_current_ending_id())
		return
	_render_story_node()


func _render_choices(node: Dictionary) -> void:
	_timer_active = false
	_timer_label.visible = false
	_prompt_label.text = engine.t(str(node.get("promptKey", "")))
	_clear_children(_choices_box)
	var choices: Array = engine.available_choices()
	for choice in choices:
		var choice_id := str(choice.get("id", ""))
		var line_type := str(choice.get("lineType", ""))
		var text: String = engine.t(str(choice.get("textKey", "")))
		if not line_type.is_empty():
			text = "[" + engine.t("ui.style." + line_type) + "]  " + text
		var btn := _button(text, _on_choice_pressed.bind(choice_id), false, 84)
		btn.add_theme_font_size_override("font_size", _choice_font_size())
		_choices_box.add_child(btn)
	var cfg: Dictionary = engine.get_timed_config(str(node.get("id", "")))
	if bool(state.get_settings().get("timed_choices", false)) and not cfg.is_empty():
		var node_id := str(node.get("id", ""))
		if _timer_node_id != node_id:
			_timer_node_id = node_id
			_timer_left = float(int(state.get_settings().get("timer_seconds", 15)))
		if _timer_left > 0.0:
			_timer_active = true
			_timer_label.visible = true
			_update_timer_label()
	else:
		_timer_node_id = ""
		_timer_active = false


func _update_timer_label() -> void:
	if _timer_label != null:
		_timer_label.text = engine.format_key("ui.timer_remaining", {"seconds": int(ceil(_timer_left))})


func _on_timer_expired() -> void:
	if _screen != "story":
		return
	var node: Dictionary = engine.get_current_node()
	var cfg: Dictionary = engine.get_timed_config(str(node.get("id", "")))
	var default_id := str(cfg.get("defaultChoiceId", ""))
	if default_id.is_empty():
		var options: Array = engine.available_choices()
		if options.is_empty():
			return
		default_id = str(options[0].get("id", ""))
	_toast(engine.t("ui.timed_expired"))
	_on_choice_pressed(default_id)


func _on_choice_pressed(choice_id: String) -> void:
	if _screen != "story":
		return
	var node: Dictionary = engine.get_current_node()
	if str(node.get("type", "")) != "choice":
		return
	_timer_active = false
	if _timer_label != null:
		_timer_label.visible = false
	if not engine.select_choice(choice_id):
		return
	_handle_engine_events(engine.consume_events())
	_after_story_change()


func _handle_engine_events(events: Array) -> void:
	var feedback_parts: Array = []
	for event in events:
		if typeof(event) != TYPE_DICTIONARY:
			continue
		var event_type := str(event.get("type", ""))
		if event_type == "clue":
			var clue_id := str(event.get("clueId", ""))
			_toast(engine.format_key("ui.toast.clue", {"clue": engine.clue_title(clue_id)}))
			audio.play_sfx("sfx_clue_found")
		elif event_type == "outfit":
			var outfit_id := str(event.get("outfitId", ""))
			var outfit: Dictionary = engine.outfits_by_id.get(outfit_id, {})
			_toast(engine.format_key("ui.toast.outfit", {"outfit": engine.t(str(outfit.get("nameKey", "")))}))
			audio.play_sfx("sfx_outfit_unlock")
		elif event_type == "deduction":
			var deduction_id := str(event.get("deductionId", ""))
			var deduction: Dictionary = engine.deductions_by_id.get(deduction_id, {})
			_toast(engine.format_key("ui.toast.board_solved", {"deduction": engine.t(str(deduction.get("titleKey", "")))}))
			audio.play_sfx("sfx_deduction_solved")
		elif event_type == "bonus":
			var bonus_id := str(event.get("bonusId", ""))
			var reward: Dictionary = engine.bonus_rewards_by_id.get(bonus_id, {})
			_toast(engine.format_key("ui.toast.bonus", {"bonus": engine.t(str(reward.get("nameKey", "")))}))
			audio.play_sfx("sfx_bonus_unlock")
		elif event_type == "love_line":
			var line_type := str(event.get("lineType", ""))
			_toast(engine.format_key("ui.toast.love_line", {"style": engine.t("ui.style." + line_type)}))
			audio.play_sfx("sfx_love_line_collected")
		elif event_type == "stat":
			if bool(state.get_settings().get("show_feedback", true)):
				feedback_parts.append(_stat_feedback(event))
	if not feedback_parts.is_empty():
		var joined := "   ".join(feedback_parts)
		if _feedback_text.is_empty():
			_feedback_text = joined
		else:
			_feedback_text = _feedback_text + "   " + joined


func _stat_feedback(event: Dictionary) -> String:
	var cid := str(event.get("characterId", ""))
	var stat := str(event.get("stat", ""))
	var delta := int(event.get("delta", 0))
	var value := int(event.get("value", 0))
	var label_key := "ui.meter.romance" if stat == "romance" else "ui.meter.trust"
	var sign_text := ("+" if delta > 0 else "") + str(delta)
	return engine.character_name(cid) + " " + engine.t(label_key) + " " + sign_text + " (" + str(value) + ")"


# ---------------------------------------------------------------------------
# Ending, replay result, and shareable Love Style card
# ---------------------------------------------------------------------------

func _show_ending(ending_id: String) -> void:
	_ending_id = ending_id
	_screen = "ending"
	_clear_screen()
	_close_overlay()
	audio.play_music("mus_ending")
	audio.play_ambience("")
	var style: Dictionary = state.compute_love_style()
	var body := _build_scaffold(engine.t("ui.ending.title"), Callable())
	body.add_child(_label(engine.t("ui.ending.reached"), 28, GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
	body.add_child(_label(engine.ending_name(ending_id), 54, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
	body.add_child(_label(engine.ending_summary(ending_id), 30, _body_color(), true, HORIZONTAL_ALIGNMENT_CENTER))
	var rule := ColorRect.new()
	rule.color = GOLD
	rule.custom_minimum_size = Vector2(0, 3)
	rule.mouse_filter = Control.MOUSE_FILTER_IGNORE
	body.add_child(rule)
	body.add_child(_label(engine.t("ui.result.card_caption"), 26, MUTED, true, HORIZONTAL_ALIGNMENT_CENTER))
	var center := CenterContainer.new()
	body.add_child(center)
	var holder := Control.new()
	holder.custom_minimum_size = Vector2(540, 960)
	holder.clip_contents = true
	holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
	holder.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	center.add_child(holder)
	var card = ResultCardScript.new()
	holder.add_child(card)
	card.setup(engine, style, ending_id)
	card.scale = Vector2(0.5, 0.5)
	card.position = Vector2.ZERO
	body.add_child(_button(engine.t("ui.result.share"), _share_result_card, true, 92))
	body.add_child(_button(engine.t("ui.result.gallery"), _show_love_lines.bind("ending"), false, 86))
	body.add_child(_button(engine.t("ui.result.chapters"), _show_chapters.bind("ending"), false, 86))
	body.add_child(_button(engine.t("ui.result.title_button"), _show_title, false, 86))


func _build_share_summary(style: Dictionary) -> String:
	var signature_text: String = engine.t("ui.result.no_signature")
	var signature = style.get("signature", null)
	if typeof(signature) == TYPE_DICTIONARY and signature.has("textKey"):
		signature_text = engine.t(str(signature["textKey"]))
	return engine.format_key("ui.result.share_summary", {
		"style": engine.t(str(style.get("titleKey", "ui.result.title.triple_threat"))),
		"sweet": int(style.get("sweet", 0)),
		"bold": int(style.get("bold", 0)),
		"mysterious": int(style.get("mysterious", 0)),
		"ending": engine.ending_name(_ending_id),
		"signature": signature_text,
	})


func _share_result_card() -> void:
	if _ending_id.is_empty():
		return
	var style: Dictionary = state.compute_love_style()
	var viewport := SubViewport.new()
	viewport.size = Vector2i(1080, 1920)
	viewport.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	viewport.transparent_bg = false
	add_child(viewport)
	var card = ResultCardScript.new()
	viewport.add_child(card)
	card.setup(engine, style, _ending_id)
	await get_tree().process_frame
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var image: Image = viewport.get_texture().get_image()
	var save_path := "user://result_card.png"
	var err: int = ERR_UNAVAILABLE
	if image != null:
		err = image.save_png(save_path)
	viewport.queue_free()
	if err != OK:
		_toast(engine.t("ui.result.share_failed"))
		audio.play_sfx("sfx_ui_unavailable")
		return
	DisplayServer.clipboard_set(_build_share_summary(style))
	var shown_path := ProjectSettings.globalize_path(save_path)
	if shown_path.is_empty():
		shown_path = save_path
	_toast(engine.format_key("ui.result.saved", {"path": shown_path}))
	audio.play_sfx("sfx_camera_shutter")


func _show_replay_result(result: Dictionary) -> void:
	_screen = "replay_result"
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.chapters.replay_complete_title"), Callable())
	body.add_child(_label(engine.t("ui.chapters.replay_complete"), 32, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	var style = result.get("style", {})
	if typeof(style) == TYPE_DICTIONARY and style.has("titleKey"):
		body.add_child(_label(engine.t(str(style["titleKey"])), 46, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
		var counts_text: String = engine.t("ui.style.sweet") + " " + str(int(style.get("sweet", 0))) + "   " + engine.t("ui.style.bold") + " " + str(int(style.get("bold", 0))) + "   " + engine.t("ui.style.mysterious") + " " + str(int(style.get("mysterious", 0)))
		body.add_child(_label(counts_text, 30, GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
		var signature = style.get("signature", null)
		if typeof(signature) == TYPE_DICTIONARY and signature.has("textKey"):
			body.add_child(_label("\"" + engine.t(str(signature["textKey"])) + "\"", 30, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	var ending_id := str(result.get("endingId", ""))
	if not ending_id.is_empty():
		body.add_child(_label(engine.t("ui.result.ending") + ": " + engine.ending_name(ending_id), 30, IVORY, true, HORIZONTAL_ALIGNMENT_LEFT))
	body.add_child(_button(engine.t("ui.resume"), _resume_after_replay, true, 90))
	body.add_child(_button(engine.t("ui.chapters.title"), _show_chapters.bind("menu"), false, 84))
	body.add_child(_button(engine.t("ui.result.title_button"), _show_title, false, 84))


func _resume_after_replay() -> void:
	engine.resume_from_state()
	_reset_story_visuals()
	_on_back_to_story()


# ---------------------------------------------------------------------------
# Evidence Board (list-based slot selection; wrong links are always free to retry)
# ---------------------------------------------------------------------------

func _show_board(from: String = "story") -> void:
	_board_slots.clear()
	_board_selected.clear()
	_board_hint.clear()
	_board_back = from
	_show_board_impl()


func _refresh_board() -> void:
	_show_board_impl()


func _show_board_impl() -> void:
	_screen = "board"
	_back_targets["board"] = _board_back
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var back_text: String = engine.t("ui.board.back_story") if _board_back == "story" else engine.t("ui.back")
	var body := _build_scaffold(engine.t("ui.board.title"), _back_from.bind("board"), back_text)
	body.add_child(_label(engine.t("ui.board.intro"), 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	body.add_child(_label(engine.t("ui.board.required_note"), 28, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
	for deduction in engine.deductions:
		if typeof(deduction) == TYPE_DICTIONARY:
			_build_deduction_card(body, deduction)
	body.add_child(_section_header(engine.t("ui.board.owned_clues")))
	body.add_child(_label(engine.t("ui.board.pick_clue"), 26, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))
	var grid := GridContainer.new()
	grid.columns = 2
	grid.add_theme_constant_override("h_separation", 12)
	grid.add_theme_constant_override("v_separation", 10)
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_child(grid)
	var owned_any := false
	for clue_def in engine.story.get("clues", []):
		var clue_id := str(clue_def.get("id", ""))
		if not state.has_clue(clue_id):
			continue
		owned_any = true
		var clue_btn := _button(engine.clue_title(clue_id), _on_board_clue_pressed.bind(clue_id), false, 74)
		clue_btn.add_theme_font_size_override("font_size", 25)
		grid.add_child(clue_btn)
	if not owned_any:
		body.add_child(_label(engine.t("ui.case_file.empty"), 28, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))


func _build_deduction_card(body: VBoxContainer, deduction: Dictionary) -> void:
	var did := str(deduction.get("id", ""))
	var solved: bool = engine.is_deduction_solved(did)
	var card := PanelContainer.new()
	_style_panel(card, _panel_bg(), GOLD if solved else Color("6B4E26"), 2, 18, 22)
	body.add_child(card)
	var v := _vbox(12)
	card.add_child(v)
	var head := _hbox(12)
	v.add_child(head)
	var title_lbl := _label(engine.t(str(deduction.get("titleKey", ""))), 36, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT)
	head.add_child(title_lbl)
	var status_lbl := _label(engine.t("ui.board.solved") if solved else engine.t("ui.board.unsolved"), 26, PALE_GOLD if solved else MUTED, false, HORIZONTAL_ALIGNMENT_RIGHT)
	status_lbl.size_flags_horizontal = Control.SIZE_SHRINK_END
	head.add_child(status_lbl)
	v.add_child(_label(engine.t(str(deduction.get("questionKey", ""))), 29, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	if solved:
		v.add_child(_label(engine.t(str(deduction.get("conclusionKey", ""))), 30, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
		v.add_child(_label(engine.t("ui.board.read_only"), 25, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))
		return
	var pairs: Array = deduction.get("pairs", [])
	for pi in range(pairs.size()):
		var pair_row := _hbox(12)
		v.add_child(pair_row)
		for side in range(2):
			var slot_key := "%s:%d:%d" % [did, pi, side]
			var clue_id := str(_board_slots.get(slot_key, ""))
			var slot_n := pi * 2 + side + 1
			var slot_text: String = engine.format_key("ui.board.slot_label", {"n": slot_n}) + ": "
			if clue_id.is_empty():
				slot_text += engine.t("ui.board.slot_empty")
			else:
				slot_text += engine.clue_title(clue_id)
			var is_sel := not _board_selected.is_empty() and str(_board_selected.get("deductionId", "")) == did and int(_board_selected.get("pair", -1)) == pi and int(_board_selected.get("side", -1)) == side
			var slot_btn := _button(slot_text, _on_board_slot_pressed.bind(did, pi, side), is_sel, 82)
			slot_btn.add_theme_font_size_override("font_size", 26)
			pair_row.add_child(slot_btn)
	var actions := _hbox(12)
	v.add_child(actions)
	var check_btn := _button(engine.t("ui.board.check"), _on_board_check.bind(did), true, 80)
	check_btn.add_theme_font_size_override("font_size", 27)
	actions.add_child(check_btn)
	var clear_btn := _button(engine.t("ui.board.clear"), _on_board_clear.bind(did), false, 80)
	clear_btn.add_theme_font_size_override("font_size", 27)
	actions.add_child(clear_btn)
	var hint_btn := _button(engine.t("ui.board.hint"), _on_board_hint.bind(did), false, 80)
	hint_btn.add_theme_font_size_override("font_size", 27)
	actions.add_child(hint_btn)
	if _board_hint.has(did):
		v.add_child(_label(str(_board_hint[did]), 27, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))


func _on_board_slot_pressed(deduction_id: String, pair_index: int, side: int) -> void:
	if engine.is_deduction_solved(deduction_id):
		_toast(engine.t("ui.board.read_only"))
		audio.play_sfx("sfx_ui_unavailable")
		return
	_board_selected = {"deductionId": deduction_id, "pair": pair_index, "side": side}
	audio.play_sfx("sfx_ui_tap")
	_refresh_board()


func _on_board_clue_pressed(clue_id: String) -> void:
	if _board_selected.is_empty():
		_toast(engine.t("ui.board.select_first"))
		audio.play_sfx("sfx_ui_unavailable")
		return
	var deduction_id := str(_board_selected.get("deductionId", ""))
	if engine.is_deduction_solved(deduction_id):
		_toast(engine.t("ui.board.read_only"))
		audio.play_sfx("sfx_ui_unavailable")
		return
	var pair_index := int(_board_selected.get("pair", 0))
	var side := int(_board_selected.get("side", 0))
	_board_slots["%s:%d:%d" % [deduction_id, pair_index, side]] = clue_id
	_board_selected.clear()
	audio.play_sfx("sfx_pin_place")
	_refresh_board()


func _on_board_clear(deduction_id: String) -> void:
	if engine.is_deduction_solved(deduction_id):
		return
	for pi in range(3):
		for side in range(2):
			_board_slots.erase("%s:%d:%d" % [deduction_id, pi, side])
	_board_selected.clear()
	audio.play_sfx("sfx_ui_back")
	_refresh_board()


func _on_board_hint(deduction_id: String) -> void:
	var deduction: Dictionary = engine.get_deduction(deduction_id)
	if deduction.is_empty():
		return
	var chapter_id := str(deduction.get("chapterId", ""))
	var pairs: Array = deduction.get("pairs", [])
	if pairs.size() > 0 and (pairs[0] as Array).size() > 0:
		var clue_id := str((pairs[0] as Array)[0])
		var clue = engine.clues_by_id.get(clue_id, {})
		if typeof(clue) == TYPE_DICTIONARY and not (clue as Dictionary).is_empty():
			chapter_id = str(clue.get("chapterId", chapter_id))
	_board_hint[deduction_id] = engine.format_key("ui.board.hint_text", {"chapter": engine.chapter_index(chapter_id)})
	audio.play_sfx("sfx_hint")
	_refresh_board()


func _on_board_check(deduction_id: String) -> void:
	var deduction: Dictionary = engine.get_deduction(deduction_id)
	if deduction.is_empty() or engine.is_deduction_solved(deduction_id):
		return
	var pairs: Array = deduction.get("pairs", [])
	var all_filled := true
	var all_ok := true
	for pi in range(pairs.size()):
		var a := str(_board_slots.get("%s:%d:%d" % [deduction_id, pi, 0], ""))
		var b := str(_board_slots.get("%s:%d:%d" % [deduction_id, pi, 1], ""))
		if a.is_empty() or b.is_empty():
			all_filled = false
			break
		var pair: Array = pairs[pi]
		var direct := a == str(pair[0]) and b == str(pair[1])
		var swapped := a == str(pair[1]) and b == str(pair[0])
		if not direct and not swapped:
			all_ok = false
	if not all_filled:
		_toast(engine.t("ui.board.pick_clue"))
		audio.play_sfx("sfx_ui_unavailable")
		return
	if all_ok:
		if engine.solve_deduction(deduction_id):
			_board_hint.erase(deduction_id)
			_board_selected.clear()
			_handle_engine_events(engine.consume_events())
			_autosave()
			_refresh_board()
		return
	_toast(engine.t("ui.board.wrong"))
	audio.play_sfx("sfx_link_wrong")


# ---------------------------------------------------------------------------
# Case File and Relationships
# ---------------------------------------------------------------------------

func _show_case_file(from: String = "story") -> void:
	_screen = "case_file"
	_back_targets["case_file"] = from
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.case_file.title"), _back_from.bind("case_file"), engine.t("ui.back"))
	var all_clues: Array = engine.story.get("clues", [])
	var owned_count := (state.s["run"]["clues"] as Array).size()
	body.add_child(_label(engine.format_key("ui.case_file.progress", {"owned": owned_count, "total": all_clues.size()}), 30, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
	if owned_count == 0:
		body.add_child(_label(engine.t("ui.case_file.empty"), 30, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
		return
	var last_chapter := ""
	for clue_def in all_clues:
		var clue_id := str(clue_def.get("id", ""))
		if not state.has_clue(clue_id):
			continue
		var chapter_id := str(clue_def.get("chapterId", ""))
		if chapter_id != last_chapter:
			last_chapter = chapter_id
			body.add_child(_section_header(engine.chapter_title(chapter_id)))
		var card := PanelContainer.new()
		_style_panel(card, _panel_bg(), Color("6B4E26"), 2, 16, 20)
		body.add_child(card)
		var v := _vbox(8)
		card.add_child(v)
		var head := _hbox(12)
		v.add_child(head)
		var title_lbl := _label(engine.clue_title(clue_id), 34, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT)
		head.add_child(title_lbl)
		var kind_key := "ui.clue.critical" if str(clue_def.get("kind", "critical")) == "critical" else "ui.clue.optional"
		var kind_lbl := _label(engine.t(kind_key), 25, PALE_GOLD if kind_key == "ui.clue.critical" else MUTED, false, HORIZONTAL_ALIGNMENT_RIGHT)
		kind_lbl.size_flags_horizontal = Control.SIZE_SHRINK_END
		head.add_child(kind_lbl)
		v.add_child(_label(engine.clue_summary(clue_id), 29, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
		v.add_child(_label(engine.clue_source(clue_id), 25, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))


func _show_bonds(from: String = "story") -> void:
	_screen = "bonds"
	_back_targets["bonds"] = from
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.bonds.title"), _back_from.bind("bonds"), engine.t("ui.back"))
	body.add_child(_label(engine.t("ui.bonds.note"), 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	for cid in CHARACTER_ORDER:
		var card := PanelContainer.new()
		_style_panel(card, _panel_bg(), Color("6B4E26"), 2, 18, 22)
		body.add_child(card)
		var v := _vbox(10)
		card.add_child(v)
		v.add_child(_label(engine.character_name(cid), 38, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
		v.add_child(_label(engine.character_role(cid), 26, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))
		if cid != "chr_milo":
			v.add_child(_meter_row(engine.t("ui.meter.romance"), state.get_meter(cid, "romance"), BURGUNDY_LIGHT))
		v.add_child(_meter_row(engine.t("ui.meter.trust"), state.get_meter(cid, "trust"), GOLD))
		if cid == "chr_milo":
			v.add_child(_label(engine.t("ui.meter.platonic"), 26, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))


func _meter_row(label_text: String, value: int, fill_color: Color) -> HBoxContainer:
	var row := _hbox(14)
	var name_lbl := _label(label_text, 28, _body_color(), false, HORIZONTAL_ALIGNMENT_LEFT)
	name_lbl.custom_minimum_size = Vector2(190, 0)
	name_lbl.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	row.add_child(name_lbl)
	var bar := ProgressBar.new()
	bar.min_value = 0
	bar.max_value = 100
	bar.value = clampi(value, 0, 100)
	bar.show_percentage = false
	bar.custom_minimum_size = Vector2(0, 34)
	bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	bar.add_theme_stylebox_override("background", _stylebox(Color("1C1218"), Color("3A2A1C"), 1, 12, 0))
	bar.add_theme_stylebox_override("fill", _stylebox(fill_color, fill_color, 0, 12, 0))
	row.add_child(bar)
	var value_lbl := _label(str(clampi(value, 0, 100)) + " / 100", 26, PALE_GOLD, false, HORIZONTAL_ALIGNMENT_RIGHT)
	value_lbl.custom_minimum_size = Vector2(130, 0)
	value_lbl.size_flags_horizontal = Control.SIZE_SHRINK_END
	row.add_child(value_lbl)
	return row


# ---------------------------------------------------------------------------
# Wardrobe, Chapter Map, Love Lines Gallery, Ending Gallery
# ---------------------------------------------------------------------------

func _show_wardrobe(from: String = "menu") -> void:
	_screen = "wardrobe"
	_back_targets["wardrobe"] = from
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.wardrobe.title"), _back_from.bind("wardrobe"), engine.t("ui.back"))
	body.add_child(_label(engine.t("ui.wardrobe.note"), 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	var run: Dictionary = state.s["run"]
	var unlocked: Array = run.get("unlocked_outfits", [])
	var selected := str(run.get("selected_outfit", "outfit_debut"))
	for outfit in engine.outfits:
		var outfit_id := str(outfit.get("id", ""))
		var is_unlocked := unlocked.has(outfit_id)
		var card := PanelContainer.new()
		_style_panel(card, _panel_bg(), GOLD if selected == outfit_id else Color("6B4E26"), 2, 18, 20)
		body.add_child(card)
		var row := _hbox(18)
		card.add_child(row)
		var portrait := TextureRect.new()
		portrait.custom_minimum_size = Vector2(210, 290)
		portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		portrait.mouse_filter = Control.MOUSE_FILTER_IGNORE
		if is_unlocked:
			portrait.texture = _load_texture("res://assets/characters/%s.svg" % str(outfit.get("assetId", "")))
		else:
			portrait.modulate = Color(0.25, 0.22, 0.25, 1.0)
			portrait.texture = _load_texture("res://assets/characters/%s.svg" % str(outfit.get("assetId", "")))
		row.add_child(portrait)
		var info := _vbox(10)
		info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(info)
		info.add_child(_label(engine.t(str(outfit.get("nameKey", ""))), 34, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
		info.add_child(_label(engine.t(str(outfit.get("descriptionKey", ""))), 26, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
		if not is_unlocked:
			var locked_btn := _button(engine.t("ui.wardrobe.locked"), Callable(), false, 76)
			locked_btn.disabled = true
			info.add_child(locked_btn)
		elif selected == outfit_id:
			var worn_btn := _button(engine.t("ui.wardrobe.equipped"), Callable(), true, 76)
			worn_btn.disabled = true
			info.add_child(worn_btn)
		else:
			info.add_child(_button(engine.t("ui.wardrobe.equip"), _on_equip_outfit.bind(outfit_id), false, 76))


func _on_equip_outfit(outfit_id: String) -> void:
	if state.equip_outfit(outfit_id):
		state.save_game()
		audio.play_sfx("sfx_ui_confirm")
		_show_wardrobe(str(_back_targets.get("wardrobe", "menu")))


func _show_chapters(from: String = "menu") -> void:
	_screen = "chapters"
	_back_targets["chapters"] = from
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.chapters.title"), _back_from.bind("chapters"), engine.t("ui.back"))
	var run: Dictionary = state.s["run"]
	var completed: Array = run.get("completed_chapters", [])
	var current_ch := str(run.get("current_chapter_id", ""))
	var is_replay := bool(run.get("is_replay", false))
	var snapshots: Dictionary = run.get("chapter_snapshots", {})
	for chapter_id in engine.chapter_order:
		var is_completed: bool = completed.has(chapter_id)
		var is_current: bool = str(chapter_id) == current_ch
		var card := PanelContainer.new()
		_style_panel(card, _panel_bg(), GOLD if is_current else Color("6B4E26"), 2, 18, 20)
		body.add_child(card)
		var v := _vbox(10)
		card.add_child(v)
		var row := _hbox(12)
		v.add_child(row)
		var title_lbl := _label(engine.chapter_title(chapter_id), 36, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT)
		row.add_child(title_lbl)
		var status_text: String = engine.t("ui.chapters.locked")
		if is_completed:
			status_text = engine.t("ui.chapters.completed")
		elif is_current:
			status_text = engine.t("ui.chapters.current")
		var status_lbl := _label(status_text, 26, PALE_GOLD if (is_completed or is_current) else MUTED, false, HORIZONTAL_ALIGNMENT_RIGHT)
		status_lbl.size_flags_horizontal = Control.SIZE_SHRINK_END
		row.add_child(status_lbl)
		v.add_child(_label(engine.chapter_summary(chapter_id), 27, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
		if is_completed and snapshots.has(chapter_id) and not is_replay:
			var replay_btn := _button(engine.t("ui.chapters.replay"), _start_replay.bind(chapter_id), false, 80)
			v.add_child(replay_btn)
		elif is_current and not is_replay:
			v.add_child(_button(engine.t("ui.chapters.resume"), _on_back_to_story, true, 80))
		else:
			var disabled_btn := _button(engine.t("ui.chapters.locked"), Callable(), false, 80)
			disabled_btn.disabled = true
			v.add_child(disabled_btn)
			if is_completed and not snapshots.has(chapter_id):
				v.add_child(_label(engine.t("ui.chapters.no_snapshot"), 24, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))


func _start_replay(chapter_id: String) -> void:
	if not engine.start_chapter_replay(chapter_id):
		_toast(engine.t("ui.chapters.no_snapshot"))
		audio.play_sfx("sfx_ui_unavailable")
		return
	_reset_story_visuals()
	_handle_engine_events(engine.consume_events())
	_autosave()
	audio.play_sfx("sfx_chapter_sting")
	_show_story()


func _show_love_lines(from: String = "menu") -> void:
	_screen = "love_lines"
	_back_targets["love_lines"] = from
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.love_lines.title"), _back_from.bind("love_lines"), engine.t("ui.back"))
	var style: Dictionary = state.compute_love_style()
	body.add_child(_label(engine.t(str(style.get("titleKey", "ui.result.title.triple_threat"))), 44, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
	var counts_text: String = engine.t("ui.style.sweet") + " " + str(int(style.get("sweet", 0))) + "   " + engine.t("ui.style.bold") + " " + str(int(style.get("bold", 0))) + "   " + engine.t("ui.style.mysterious") + " " + str(int(style.get("mysterious", 0)))
	body.add_child(_label(counts_text, 30, GOLD, true, HORIZONTAL_ALIGNMENT_CENTER))
	var gallery: Array = state.s["collection"].get("love_lines", [])
	if gallery.is_empty():
		body.add_child(_label(engine.t("ui.love_lines.empty"), 30, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
		return
	for entry in gallery:
		if typeof(entry) != TYPE_DICTIONARY:
			continue
		var line_type := str(entry.get("lineType", ""))
		var card := PanelContainer.new()
		_style_panel(card, _panel_bg(), BURGUNDY_LIGHT if line_type == "bold" else (Color("7A6A9A") if line_type == "mysterious" else GOLD), 2, 18, 20)
		body.add_child(card)
		var v := _vbox(8)
		card.add_child(v)
		var head := _hbox(12)
		v.add_child(head)
		var chapter_lbl := _label(engine.chapter_title(str(entry.get("chapterId", ""))), 26, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT)
		head.add_child(chapter_lbl)
		var style_lbl := _label(engine.t("ui.style." + line_type), 26, PALE_GOLD, false, HORIZONTAL_ALIGNMENT_RIGHT)
		style_lbl.size_flags_horizontal = Control.SIZE_SHRINK_END
		head.add_child(style_lbl)
		v.add_child(_label("\"" + engine.t(str(entry.get("textKey", ""))) + "\"", 30, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))


func _show_endings(from: String = "menu") -> void:
	_screen = "endings"
	_back_targets["endings"] = from
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.endings.title"), _back_from.bind("endings"), engine.t("ui.back"))
	var unlocked: Array = state.s["collection"].get("endings", [])
	body.add_child(_label(engine.format_key("ui.endings.progress", {"found": unlocked.size(), "total": engine.endings.size()}), 30, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
	for ending in engine.endings:
		var ending_id := str(ending.get("id", ""))
		var found := unlocked.has(ending_id)
		var card := PanelContainer.new()
		_style_panel(card, _panel_bg(), GOLD if found else Color("4A3A2A"), 2, 18, 20)
		body.add_child(card)
		var v := _vbox(8)
		card.add_child(v)
		if found:
			v.add_child(_label(engine.ending_name(ending_id), 38, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
			v.add_child(_label(engine.ending_summary(ending_id), 29, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
		else:
			v.add_child(_label(engine.t("ui.endings.locked"), 34, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))
			v.add_child(_label(engine.t("ui.endings.locked_desc"), 28, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))


# ---------------------------------------------------------------------------
# Bonus & Extras, consent, simulated AdMob test rewarded ads, bonus scene
# ---------------------------------------------------------------------------

func _show_bonus(from: String = "menu") -> void:
	_screen = "bonus"
	_back_targets["bonus"] = from
	_clear_screen()
	_close_overlay()
	audio.play_music("mus_title")
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.bonus.title"), _back_from.bind("bonus"), engine.t("ui.back"))
	body.add_child(_label(engine.t("ui.bonus.note"), 29, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	body.add_child(_label(engine.t("ui.bonus.test_mode_note"), 25, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))
	body.add_child(_label(_consent_status_text(), 28, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
	body.add_child(_button(engine.t("ui.bonus.consent"), _show_consent_modal, false, 80))
	var selected := str(state.s["run"].get("selected_outfit", "outfit_debut"))
	for reward in engine.bonus.get("rewards", []):
		if typeof(reward) != TYPE_DICTIONARY:
			continue
		var reward_id := str(reward.get("id", ""))
		var kind := str(reward.get("kind", ""))
		var unlocked: bool = state.has_bonus(reward_id)
		var card := PanelContainer.new()
		_style_panel(card, _panel_bg(), GOLD if unlocked else Color("6B4E26"), 2, 18, 20)
		body.add_child(card)
		var v := _vbox(10)
		card.add_child(v)
		var head := _hbox(12)
		v.add_child(head)
		var name_lbl := _label(engine.t(str(reward.get("nameKey", ""))), 36, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT)
		head.add_child(name_lbl)
		var status_lbl := _label(engine.t("ui.bonus.unlocked") if unlocked else engine.t("ui.bonus.locked"), 26, PALE_GOLD if unlocked else MUTED, false, HORIZONTAL_ALIGNMENT_RIGHT)
		status_lbl.size_flags_horizontal = Control.SIZE_SHRINK_END
		head.add_child(status_lbl)
		v.add_child(_label(engine.t(str(reward.get("descriptionKey", ""))), 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
		if unlocked:
			if kind == "scene":
				v.add_child(_button(engine.t("ui.bonus.read_scene"), _show_bonus_scene.bind(from), false, 82))
			else:
				v.add_child(_label(engine.t("ui.bonus.equip_hint"), 25, MUTED, true, HORIZONTAL_ALIGNMENT_LEFT))
				if selected == reward_id:
					var worn_btn := _button(engine.t("ui.wardrobe.equipped"), Callable(), true, 78)
					worn_btn.disabled = true
					v.add_child(worn_btn)
				else:
					v.add_child(_button(engine.t("ui.wardrobe.equip"), _on_bonus_equip.bind(reward_id), false, 78))
		else:
			v.add_child(_button(engine.t("ui.bonus.watch_test_ad"), _on_watch_test_ad_pressed.bind(reward_id), false, 82))


func _on_bonus_equip(outfit_id: String) -> void:
	if state.equip_outfit(outfit_id):
		state.save_game()
		audio.play_sfx("sfx_ui_confirm")
		_show_bonus(str(_back_targets.get("bonus", "menu")))


func _on_watch_test_ad_pressed(reward_id: String) -> void:
	var consent := str(state.s.get("ads_consent", "unknown"))
	if consent == ads.CONSENT_UNKNOWN:
		_show_consent_modal("ui.bonus.consent_needed")
		return
	if not ads.can_request_rewarded_ad(consent):
		_toast(engine.t("ui.bonus.ads_disabled"))
		audio.play_sfx("sfx_ui_unavailable")
		return
	_show_ad_modal(reward_id)


func _show_bonus_scene(from: String = "menu") -> void:
	_screen = "bonus_scene"
	_clear_screen()
	_close_overlay()
	audio.play_music("mus_romance")
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("bonus.scene.name"), _show_bonus.bind(from), engine.t("ui.bonus.scene_back"))
	body.add_child(_label(engine.t("bonus.scene.description"), 28, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
	var scene: Dictionary = engine.bonus.get("scene", {})
	for key in scene.get("bodyKeys", []):
		body.add_child(_label(engine.t(str(key)), 31, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))
	body.add_child(_button(engine.t("ui.bonus.scene_back"), _show_bonus.bind(from), false, 84))


# ---------------------------------------------------------------------------
# Settings
# ---------------------------------------------------------------------------

func _show_settings(from: String = "title") -> void:
	_screen = "settings"
	_back_targets["settings"] = from
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.settings.title"), _back_from.bind("settings"), engine.t("ui.back"))
	var s: Dictionary = state.get_settings()

	body.add_child(_section_header(engine.t("ui.settings.audio")))
	body.add_child(_slider_row(engine.t("ui.settings.music"), float(s.get("music_volume", 0.6)), 0.0, 1.0, 0.05, _on_music_changed, true))
	body.add_child(_slider_row(engine.t("ui.settings.sfx"), float(s.get("sfx_volume", 0.8)), 0.0, 1.0, 0.05, _on_sfx_changed, true))

	body.add_child(_section_header(engine.t("ui.settings.reading")))
	body.add_child(_slider_row(engine.t("ui.settings.text_speed"), float(s.get("text_speed", 35.0)), 10.0, 80.0, 1.0, _on_text_speed_changed, false))
	var text_size_row := _hbox(14)
	body.add_child(text_size_row)
	var ts_lbl := _label(engine.t("ui.settings.text_size"), 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT)
	ts_lbl.custom_minimum_size = Vector2(340, 0)
	text_size_row.add_child(ts_lbl)
	var ts_items := [engine.t("ui.text_size.small"), engine.t("ui.text_size.medium"), engine.t("ui.text_size.large")]
	var ts_selected := maxi(0, TEXT_SIZE_VALUES.find(str(s.get("text_size", "medium"))))
	text_size_row.add_child(_make_option(ts_items, ts_selected, _on_text_size_selected))
	body.add_child(_check_row(engine.t("ui.settings.auto_advance"), "auto_advance", s))

	body.add_child(_section_header(engine.t("ui.settings.gameplay")))
	body.add_child(_check_row(engine.t("ui.settings.timed_choices"), "timed_choices", s))
	var timer_row := _hbox(14)
	body.add_child(timer_row)
	var timer_lbl := _label(engine.t("ui.settings.timer_seconds"), 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT)
	timer_lbl.custom_minimum_size = Vector2(340, 0)
	timer_row.add_child(timer_lbl)
	var timer_items: Array = []
	for seconds in TIMER_OPTIONS:
		timer_items.append(engine.format_key("ui.timer_option", {"seconds": seconds}))
	var timer_selected := maxi(0, TIMER_OPTIONS.find(int(s.get("timer_seconds", 15))))
	timer_row.add_child(_make_option(timer_items, timer_selected, _on_timer_seconds_selected))
	body.add_child(_check_row(engine.t("ui.settings.show_feedback"), "show_feedback", s))

	body.add_child(_section_header(engine.t("ui.settings.accessibility")))
	body.add_child(_check_row(engine.t("ui.settings.reduce_motion"), "reduce_motion", s))
	body.add_child(_check_row(engine.t("ui.settings.high_contrast"), "high_contrast", s))
	body.add_child(_check_row(engine.t("ui.settings.haptics"), "haptics", s))

	body.add_child(_section_header(engine.t("ui.settings.language")))
	var lang_row := _hbox(14)
	body.add_child(lang_row)
	var lang_lbl := _label(engine.t("ui.settings.language"), 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT)
	lang_lbl.custom_minimum_size = Vector2(340, 0)
	lang_row.add_child(lang_lbl)
	lang_row.add_child(_make_option([engine.t("ui.language.en")], 0, _on_language_selected))

	body.add_child(_section_header(engine.t("ui.bonus.consent")))
	body.add_child(_label(_consent_status_text(), 27, PALE_GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
	body.add_child(_button(engine.t("ui.settings.ad_consent"), _show_consent_modal, false, 80))

	body.add_child(_section_header(engine.t("ui.creator.edit_title")))
	body.add_child(_button(engine.t("ui.settings.edit_profile"), _show_creator.bind(true), false, 82))


func _slider_row(text: String, value: float, min_value: float, max_value: float, step: float, on_change: Callable, as_percent: bool) -> HBoxContainer:
	var row := _hbox(14)
	var name_lbl := _label(text, 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT)
	name_lbl.custom_minimum_size = Vector2(340, 0)
	name_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(name_lbl)
	var slider := HSlider.new()
	slider.min_value = min_value
	slider.max_value = max_value
	slider.step = step
	slider.value = clampf(value, min_value, max_value)
	slider.custom_minimum_size = Vector2(0, 64)
	slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	row.add_child(slider)
	var value_lbl := _label("", 26, PALE_GOLD, false, HORIZONTAL_ALIGNMENT_RIGHT)
	value_lbl.custom_minimum_size = Vector2(104, 0)
	value_lbl.size_flags_horizontal = Control.SIZE_SHRINK_END
	if as_percent:
		value_lbl.text = "%d%%" % int(round(slider.value * 100.0))
	else:
		value_lbl.text = "%d" % int(round(slider.value))
	row.add_child(value_lbl)
	slider.value_changed.connect(on_change.bind(value_lbl, as_percent))
	return row


func _on_music_changed(value: float, value_label: Label, as_percent: bool) -> void:
	state.get_settings()["music_volume"] = clampf(value, 0.0, 1.0)
	value_label.text = "%d%%" % int(round(value * 100.0))
	audio.apply_settings(state.get_settings())
	state.save_game()


func _on_sfx_changed(value: float, value_label: Label, as_percent: bool) -> void:
	state.get_settings()["sfx_volume"] = clampf(value, 0.0, 1.0)
	value_label.text = "%d%%" % int(round(value * 100.0))
	audio.apply_settings(state.get_settings())
	state.save_game()


func _on_text_speed_changed(value: float, value_label: Label, as_percent: bool) -> void:
	state.get_settings()["text_speed"] = clampf(round(value), 10.0, 80.0)
	value_label.text = "%d" % int(round(value))
	state.save_game()


func _on_text_size_selected(index: int) -> void:
	state.get_settings()["text_size"] = TEXT_SIZE_VALUES[clampi(index, 0, TEXT_SIZE_VALUES.size() - 1)]
	state.save_game()


func _on_timer_seconds_selected(index: int) -> void:
	state.get_settings()["timer_seconds"] = int(TIMER_OPTIONS[clampi(index, 0, TIMER_OPTIONS.size() - 1)])
	state.save_game()


func _on_language_selected(_index: int) -> void:
	state.get_settings()["language"] = "en"
	state.save_game()


func _check_row(text: String, key: String, settings: Dictionary) -> CheckButton:
	var cb := CheckButton.new()
	cb.text = text
	cb.button_pressed = bool(settings.get(key, false))
	cb.custom_minimum_size = Vector2(0, 74)
	cb.add_theme_font_size_override("font_size", 28)
	cb.add_theme_color_override("font_color", _body_color())
	cb.add_theme_color_override("font_pressed_color", PALE_GOLD)
	cb.add_theme_color_override("font_hover_color", PALE_GOLD)
	cb.add_theme_color_override("font_hover_pressed_color", PALE_GOLD)
	cb.toggled.connect(_on_setting_toggled.bind(key))
	return cb


func _on_setting_toggled(pressed: bool, key: String) -> void:
	state.get_settings()[key] = pressed
	audio.play_sfx("sfx_ui_toggle")
	state.save_game()


# ---------------------------------------------------------------------------
# Credits
# ---------------------------------------------------------------------------

func _show_credits() -> void:
	_screen = "credits"
	_clear_screen()
	_close_overlay()
	audio.play_ambience("")
	var body := _build_scaffold(engine.t("ui.credits.title"), _show_title, engine.t("ui.back"))
	body.add_child(_label(engine.t("ui.credits.body"), 29, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT))


# ---------------------------------------------------------------------------
# Character creator / profile editor
# ---------------------------------------------------------------------------

func _show_creator(is_edit: bool = false) -> void:
	_screen = "creator"
	_creator_editing = is_edit
	_clear_screen()
	_close_overlay()
	audio.play_music("mus_title")
	audio.play_ambience("")
	var profile: Dictionary = (state.s.get("profile", {}) as Dictionary).duplicate(true)
	_creator_profile = profile.duplicate(true)
	for numeric_key in ["skin", "face", "eye_shape", "eye_color", "hair_style", "hair_color", "accessory"]:
		_creator_profile[numeric_key] = int(profile.get(numeric_key, 0))
	if not _creator_profile.has("pronouns"):
		_creator_profile["pronouns"] = "they"
	var title_key := "ui.creator.edit_title" if is_edit else "ui.creator.title"
	var body := _build_scaffold(engine.t(title_key), _on_creator_back, engine.t("ui.back"))
	var center := CenterContainer.new()
	body.add_child(center)
	_creator_preview = CreatorPreviewScript.new()
	center.add_child(_creator_preview)
	_creator_preview.set_profile(_creator_profile)

	body.add_child(_label(engine.t("ui.creator.name"), 28, GOLD, true, HORIZONTAL_ALIGNMENT_LEFT))
	_creator_name_edit = LineEdit.new()
	_creator_name_edit.text = str(_creator_profile.get("name", ""))
	_creator_name_edit.placeholder_text = engine.t("ui.creator.name_placeholder")
	_creator_name_edit.max_length = 24
	_creator_name_edit.custom_minimum_size = Vector2(0, 86)
	_creator_name_edit.add_theme_stylebox_override("normal", _stylebox(Color("160D12"), GOLD, 2, 12, 14))
	_creator_name_edit.add_theme_stylebox_override("focus", _stylebox(Color("1E1218"), PALE_GOLD, 3, 12, 14))
	_creator_name_edit.add_theme_color_override("font_color", IVORY)
	_creator_name_edit.add_theme_color_override("font_placeholder_color", MUTED)
	_creator_name_edit.add_theme_color_override("caret_color", GOLD)
	_creator_name_edit.add_theme_font_size_override("font_size", 30)
	_creator_name_edit.text_changed.connect(_on_creator_name_changed)
	body.add_child(_creator_name_edit)

	_creator_option_row(body, "ui.creator.pronouns", "pronouns", ["she", "he", "they"], ["ui.pronoun.she", "ui.pronoun.he", "ui.pronoun.they"])
	_creator_option_row(body, "ui.creator.skin", "skin", [0, 1, 2, 3, 4], _numbered_keys("ui.skin", 5))
	_creator_option_row(body, "ui.creator.face", "face", [0, 1, 2], _numbered_keys("ui.face", 3))
	_creator_option_row(body, "ui.creator.eye_shape", "eye_shape", [0, 1, 2], _numbered_keys("ui.eye_shape", 3))
	_creator_option_row(body, "ui.creator.eye_color", "eye_color", [0, 1, 2, 3, 4], _numbered_keys("ui.eye_color", 5))
	_creator_option_row(body, "ui.creator.hair_style", "hair_style", [0, 1, 2, 3, 4, 5], _numbered_keys("ui.hair_style", 6))
	_creator_option_row(body, "ui.creator.hair_color", "hair_color", [0, 1, 2, 3, 4], _numbered_keys("ui.hair_color", 5))
	_creator_option_row(body, "ui.creator.accessory", "accessory", [0, 1, 2, 3, 4], _numbered_keys("ui.accessory", 5))

	if is_edit:
		body.add_child(_button(engine.t("ui.save_profile"), _save_creator_edit, true, 92))
	else:
		body.add_child(_button(engine.t("ui.start"), _begin_new_game, true, 92))


func _numbered_keys(prefix: String, count: int) -> Array:
	var out: Array = []
	for i in range(count):
		out.append("%s.%d" % [prefix, i])
	return out


func _creator_option_row(body: VBoxContainer, label_key: String, field: String, values: Array, label_keys: Array) -> void:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 14)
	body.add_child(row)
	var lbl := _label(engine.t(label_key), 28, _body_color(), true, HORIZONTAL_ALIGNMENT_LEFT)
	lbl.custom_minimum_size = Vector2(320, 0)
	row.add_child(lbl)
	var items: Array = []
	for lk in label_keys:
		items.append(engine.t(str(lk)))
	var current_value = _creator_profile.get(field, values[0])
	var selected_index := 0
	for i in range(values.size()):
		if values[i] == current_value:
			selected_index = i
			break
	row.add_child(_make_option(items, selected_index, _on_creator_option_selected.bind(field, values)))


func _on_creator_option_selected(index: int, field: String, values: Array) -> void:
	if index < 0 or index >= values.size():
		return
	_creator_profile[field] = values[index]
	audio.play_sfx("sfx_ui_tap")
	if _creator_preview != null and is_instance_valid(_creator_preview):
		_creator_preview.set_profile(_creator_profile)


func _on_creator_name_changed(text: String) -> void:
	_creator_profile["name"] = text


func _collect_creator_profile() -> Dictionary:
	var profile: Dictionary = _creator_profile.duplicate(true)
	if _creator_name_edit != null and is_instance_valid(_creator_name_edit):
		profile["name"] = _creator_name_edit.text.strip_edges()
	return profile


func _on_creator_back() -> void:
	if _creator_editing:
		_show_settings(str(_back_targets.get("settings", "title")))
	else:
		_show_title()


func _save_creator_edit() -> void:
	state.set_profile(_collect_creator_profile())
	state.save_game()
	audio.play_sfx("sfx_ui_confirm")
	_show_settings(str(_back_targets.get("settings", "title")))


func _begin_new_game() -> void:
	var profile := _collect_creator_profile()
	state.set_profile(profile)
	engine.auto_solve_deductions = false
	engine.start_new_game(profile)
	_reset_story_visuals()
	_handle_engine_events(engine.consume_events())
	_autosave()
	audio.play_sfx("sfx_chapter_sting")
	_show_story()





