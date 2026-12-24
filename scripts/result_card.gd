extends Control
## Fixed 1080x1920 shareable "Your Love Style" result card for the ending screen.

const GOLD := Color("#D4A24C")
const PALE_GOLD := Color("#F0D58A")
const IVORY := Color("#F6EBDD")
const BURGUNDY := Color("#3A0912")
const BURGUNDY_LIGHT := Color("#7A1F35")
const BLACK := Color("#0B0A0C")

var engine
var style_info: Dictionary = {}
var ending_id: String = ""


func setup(p_engine, p_style: Dictionary, p_ending_id: String) -> void:
	engine = p_engine
	style_info = p_style
	ending_id = p_ending_id
	_build()


func _build() -> void:
	custom_minimum_size = Vector2(1080, 1920)
	size = Vector2(1080, 1920)
	mouse_filter = Control.MOUSE_FILTER_IGNORE

	var outer := ColorRect.new()
	outer.color = GOLD
	outer.position = Vector2(0, 0)
	outer.size = Vector2(1080, 1920)
	outer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(outer)

	var frame := ColorRect.new()
	frame.color = BURGUNDY
	frame.position = Vector2(20, 20)
	frame.size = Vector2(1040, 1880)
	frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(frame)

	var inner := ColorRect.new()
	inner.color = BLACK
	inner.position = Vector2(34, 34)
	inner.size = Vector2(1012, 1852)
	inner.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(inner)

	# Decorative art-deco corner lines.
	for corner: Vector2 in [Vector2(60, 60), Vector2(1020, 60), Vector2(60, 1860), Vector2(1020, 1860)]:
		var dot := ColorRect.new()
		dot.color = GOLD
		dot.position = corner - Vector2(8, 8)
		dot.size = Vector2(16, 16)
		dot.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(dot)

	var margin := MarginContainer.new()
	margin.position = Vector2(80, 92)
	margin.size = Vector2(920, 1736)
	margin.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(margin)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 22)
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	margin.add_child(vbox)

	vbox.add_child(_label(engine.t("ui.result.card_title"), 38, GOLD, HORIZONTAL_ALIGNMENT_CENTER))
	vbox.add_child(_label(engine.t(str(style_info.get("titleKey", "ui.result.title.triple_threat"))), 86, PALE_GOLD, HORIZONTAL_ALIGNMENT_CENTER))
	vbox.add_child(_label(engine.t(str(style_info.get("blurbKey", "ui.result.blurb.triple_threat"))), 31, IVORY, HORIZONTAL_ALIGNMENT_CENTER))

	var divider := ColorRect.new()
	divider.color = GOLD
	divider.custom_minimum_size = Vector2(920, 4)
	divider.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(divider)

	vbox.add_child(_label(engine.t("ui.result.breakdown"), 32, GOLD, HORIZONTAL_ALIGNMENT_LEFT))
	var rows := [
		{"key": "sweet", "labelKey": "ui.style.sweet", "color": GOLD},
		{"key": "bold", "labelKey": "ui.style.bold", "color": BURGUNDY_LIGHT},
		{"key": "mysterious", "labelKey": "ui.style.mysterious", "color": Color("#B79AD6")},
	]
	for row in rows:
		vbox.add_child(_style_row(str(row["key"]), engine.t(str(row["labelKey"])), row["color"]))

	vbox.add_child(_label(engine.t("ui.result.signature"), 32, GOLD, HORIZONTAL_ALIGNMENT_LEFT))
	var signature = style_info.get("signature", null)
	var signature_text: String = engine.t("ui.result.no_signature")
	if typeof(signature) == TYPE_DICTIONARY and signature.has("textKey"):
		signature_text = "\"" + engine.t(str(signature["textKey"])) + "\""
	vbox.add_child(_label(signature_text, 33, PALE_GOLD, HORIZONTAL_ALIGNMENT_LEFT))

	vbox.add_child(_label(engine.t("ui.result.closest_bond"), 32, GOLD, HORIZONTAL_ALIGNMENT_LEFT))
	var bond_id := str(style_info.get("closestBond", ""))
	var bond_name: String = engine.character_name(bond_id)
	if bond_name.is_empty():
		bond_name = "-"
	vbox.add_child(_label(bond_name, 42, IVORY, HORIZONTAL_ALIGNMENT_LEFT))
	var bond_role: String = engine.character_role(bond_id)
	if not bond_role.is_empty():
		vbox.add_child(_label(bond_role, 27, Color("#CDB9A6"), HORIZONTAL_ALIGNMENT_LEFT))
	var bond_line: String = engine.t("ui.meter.trust") + " " + str(int(style_info.get("closestTrust", 0)))
	if ["chr_wren", "chr_theo", "chr_dahlia"].has(bond_id):
		bond_line += "   " + engine.t("ui.meter.romance") + " " + str(int(style_info.get("closestRomance", 0)))
	vbox.add_child(_label(bond_line, 30, PALE_GOLD, HORIZONTAL_ALIGNMENT_LEFT))

	var spacer := Control.new()
	spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(spacer)

	if not ending_id.is_empty():
		vbox.add_child(_label(engine.t("ui.result.ending"), 30, GOLD, HORIZONTAL_ALIGNMENT_LEFT))
		vbox.add_child(_label(engine.ending_name(ending_id), 46, PALE_GOLD, HORIZONTAL_ALIGNMENT_LEFT))
	vbox.add_child(_label(engine.t("ui.result.footer.offline"), 26, Color("#CDB9A6"), HORIZONTAL_ALIGNMENT_CENTER))


func _label(text: String, font_size: int, color: Color, alignment: int) -> Label:
	var label := Label.new()
	label.text = text
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	label.horizontal_alignment = alignment
	label.custom_minimum_size = Vector2(920, 0)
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
	name_label.custom_minimum_size = Vector2(190, 0)
	name_label.add_theme_font_size_override("font_size", 30)
	name_label.add_theme_color_override("font_color", IVORY)
	name_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(name_label)

	var count := int(style_info.get(key, 0))
	var pct := int((style_info.get("percentages", {}) as Dictionary).get(key, 0))
	var bar := Control.new()
	bar.custom_minimum_size = Vector2(480, 34)
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE

	var track := ColorRect.new()
	track.color = Color("#1C1218")
	track.position = Vector2(0, 4)
	track.size = Vector2(480, 26)
	track.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bar.add_child(track)

	var fill := ColorRect.new()
	fill.color = fill_color
	fill.position = Vector2(0, 4)
	fill.size = Vector2(maxf(8.0, 480.0 * float(pct) / 100.0), 26)
	fill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bar.add_child(fill)
	row.add_child(bar)

	var value_label := Label.new()
	value_label.text = "%d  (%d%%)" % [count, pct]
	value_label.custom_minimum_size = Vector2(190, 0)
	value_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	value_label.add_theme_font_size_override("font_size", 28)
	value_label.add_theme_color_override("font_color", PALE_GOLD)
	value_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(value_label)
	return row
