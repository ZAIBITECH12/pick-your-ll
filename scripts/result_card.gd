extends Control
## Fixed 1080x1920 shareable Season 1 Keepsake Card for the ending screen.
## Features soft midnight-plum + champagne-gold palette, illustrated backdrop,
## Love Style breakdown, signature line, and the four Life Pillars.

const DISPLAY_FONT = preload("res://assets/fonts/CormorantGaramond.ttf")
const BODY_FONT = preload("res://assets/fonts/Lora.ttf")

const GOLD := Color("E2C290")
const PALE_GOLD := Color("F5E2BC")
const IVORY := Color("F6EFE6")
const MUTED := Color("C9BCC8")
const ROSE := Color("D99AA5")
const LAVENDER := Color("B5A6D4")
const PLUM_DARK := Color("120E16")
const PLUM_FRAME := Color("241828")

var engine
var style_info: Dictionary = {}
var life_info: Dictionary = {}
var ending_id: String = ""


func setup(p_engine, p_style: Dictionary, p_ending_id: String, p_life: Dictionary = {}) -> void:
	engine = p_engine
	style_info = p_style
	ending_id = p_ending_id
	life_info = p_life
	_build()


func _build() -> void:
	custom_minimum_size = Vector2(1080, 1920)
	size = Vector2(1080, 1920)
	mouse_filter = Control.MOUSE_FILTER_IGNORE

	var outer := ColorRect.new()
	outer.color = PLUM_DARK
	outer.position = Vector2(0, 0)
	outer.size = Vector2(1080, 1920)
	outer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(outer)

	var bg_path := "res://assets/backgrounds/bg_balcony_finale.webp"
	if ResourceLoader.exists(bg_path):
		var bg_tex := TextureRect.new()
		bg_tex.texture = load(bg_path)
		bg_tex.position = Vector2(0, 0)
		bg_tex.size = Vector2(1080, 1920)
		bg_tex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		bg_tex.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		bg_tex.modulate = Color(1, 1, 1, 0.30)
		bg_tex.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(bg_tex)

	var tint := ColorRect.new()
	tint.color = Color(0.06, 0.04, 0.08, 0.65)
	tint.position = Vector2(0, 0)
	tint.size = Vector2(1080, 1920)
	tint.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(tint)

	var border := Panel.new()
	border.position = Vector2(36, 36)
	border.size = Vector2(1008, 1848)
	var bstyle := StyleBoxFlat.new()
	bstyle.bg_color = Color(0, 0, 0, 0)
	bstyle.border_color = Color(0.886, 0.761, 0.565, 0.72)
	bstyle.set_border_width_all(3)
	bstyle.set_corner_radius_all(28)
	border.add_theme_stylebox_override("panel", bstyle)
	border.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(border)

	var margin := MarginContainer.new()
	margin.position = Vector2(80, 96)
	margin.size = Vector2(920, 1728)
	margin.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(margin)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 20)
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	margin.add_child(vbox)

	vbox.add_child(_label(engine.t("ui.result.card_title"), 34, GOLD, HORIZONTAL_ALIGNMENT_CENTER, true))
	vbox.add_child(_label(engine.ending_name(ending_id), 84, PALE_GOLD, HORIZONTAL_ALIGNMENT_CENTER, true))
	vbox.add_child(_label(engine.ending_summary(ending_id), 28, IVORY, HORIZONTAL_ALIGNMENT_CENTER, false))

	var div1 := ColorRect.new()
	div1.color = Color(0.886, 0.761, 0.565, 0.55)
	div1.custom_minimum_size = Vector2(920, 2)
	div1.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(div1)

	vbox.add_child(_label(engine.t("ui.life.header"), 34, GOLD, HORIZONTAL_ALIGNMENT_LEFT, true))
	if not life_info.is_empty():
		vbox.add_child(_life_row(engine.t("ui.life.love"), engine.t(str(life_info.get("loveKey", "ui.life.love.e3")))))
		vbox.add_child(_life_row(engine.t("ui.life.career"), engine.t(str(life_info.get("careerKey", "ui.life.career.own")))))
		vbox.add_child(_life_row(engine.t("ui.life.family"), engine.t(str(life_info.get("familyKey", "ui.life.family.honest")))))
		vbox.add_child(_life_row(engine.t("ui.life.friendship"), engine.t(str(life_info.get("friendshipKey", "ui.life.friendship.strong")))))

	var div2 := ColorRect.new()
	div2.color = Color(0.886, 0.761, 0.565, 0.4)
	div2.custom_minimum_size = Vector2(920, 2)
	div2.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(div2)

	vbox.add_child(_label(engine.t("ui.result.breakdown") + " — " + engine.t(str(style_info.get("titleKey", "ui.result.title.triple_threat"))), 34, GOLD, HORIZONTAL_ALIGNMENT_LEFT, true))
	var rows := [
		{"key": "sweet", "labelKey": "ui.style.sweet", "color": ROSE},
		{"key": "bold", "labelKey": "ui.style.bold", "color": GOLD},
		{"key": "mysterious", "labelKey": "ui.style.mysterious", "color": LAVENDER},
	]
	for row in rows:
		vbox.add_child(_style_row(str(row["key"]), engine.t(str(row["labelKey"])), row["color"]))

	vbox.add_child(_label(engine.t("ui.result.signature"), 30, GOLD, HORIZONTAL_ALIGNMENT_LEFT, true))
	var signature = style_info.get("signature", null)
	var signature_text: String = engine.t("ui.result.no_signature")
	if typeof(signature) == TYPE_DICTIONARY and signature.has("textKey"):
		signature_text = "\"" + engine.t(str(signature["textKey"])) + "\""
	vbox.add_child(_label(signature_text, 29, PALE_GOLD, HORIZONTAL_ALIGNMENT_LEFT, false))

	var spacer := Control.new()
	spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(spacer)

	vbox.add_child(_label(engine.t("ui.result.footer.offline"), 26, MUTED, HORIZONTAL_ALIGNMENT_CENTER, false))


func _life_row(label_text: String, value_text: String) -> PanelContainer:
	var panel := PanelContainer.new()
	var st := StyleBoxFlat.new()
	st.bg_color = Color(0.11, 0.08, 0.14, 0.85)
	st.border_color = Color(0.886, 0.761, 0.565, 0.32)
	st.set_border_width_all(1)
	st.set_corner_radius_all(14)
	st.content_margin_left = 20
	st.content_margin_right = 20
	st.content_margin_top = 14
	st.content_margin_bottom = 14
	panel.add_theme_stylebox_override("panel", st)
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 4)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(v)
	v.add_child(_label(label_text.to_upper(), 24, GOLD, HORIZONTAL_ALIGNMENT_LEFT, true))
	v.add_child(_label(value_text, 27, IVORY, HORIZONTAL_ALIGNMENT_LEFT, false))
	return panel


func _label(text: String, font_size: int, color: Color, alignment: int, is_display: bool) -> Label:
	var label := Label.new()
	label.text = text
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	label.horizontal_alignment = alignment
	label.custom_minimum_size = Vector2(880, 0)
	label.add_theme_font_override("font", DISPLAY_FONT if is_display else BODY_FONT)
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return label


func _style_row(key: String, label_text: String, fill_color: Color) -> HBoxContainer:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 16)
	row.mouse_filter = Control.MOUSE_FILTER_IGNORE

	var name_label := Label.new()
	name_label.text = label_text
	name_label.custom_minimum_size = Vector2(180, 0)
	name_label.add_theme_font_override("font", BODY_FONT)
	name_label.add_theme_font_size_override("font_size", 27)
	name_label.add_theme_color_override("font_color", IVORY)
	name_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(name_label)

	var count := int(style_info.get(key, 0))
	var pct := int((style_info.get("percentages", {}) as Dictionary).get(key, 0))
	var bar := Control.new()
	bar.custom_minimum_size = Vector2(500, 30)
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE

	var track := ColorRect.new()
	track.color = Color(0.14, 0.10, 0.17, 0.9)
	track.position = Vector2(0, 6)
	track.size = Vector2(500, 18)
	track.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bar.add_child(track)

	var fill := ColorRect.new()
	fill.color = fill_color
	fill.position = Vector2(0, 6)
	fill.size = Vector2(maxf(8.0, 500.0 * float(pct) / 100.0), 18)
	fill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bar.add_child(fill)
	row.add_child(bar)

	var value_label := Label.new()
	value_label.text = "%d (%d%%)" % [count, pct]
	value_label.custom_minimum_size = Vector2(180, 0)
	value_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	value_label.add_theme_font_override("font", BODY_FONT)
	value_label.add_theme_font_size_override("font_size", 25)
	value_label.add_theme_color_override("font_color", PALE_GOLD)
	value_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(value_label)
	return row
