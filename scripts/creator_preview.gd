extends Control
## Original layered vector preview for the protagonist creator.
## Draws a stylish, fully clothed, Teen-rated portrait from the selected profile options.

const SKIN_COLORS := [
	Color("F4D9C4"),
	Color("E6BD9B"),
	Color("C99168"),
	Color("8D5A3C"),
	Color("5B3624"),
]
const HAIR_COLORS := [
	Color("15131A"),
	Color("2A1A14"),
	Color("4B2D1E"),
	Color("7A3520"),
	Color("C79A4B"),
]
const EYE_COLORS := [
	Color("4A2E1F"),
	Color("7A5A2E"),
	Color("3F6B4A"),
	Color("3E5F8A"),
	Color("7B8490"),
]
const GOLD := Color("D4A24C")
const PALE_GOLD := Color("F0D58A")
const BURGUNDY := Color("5A0F1E")
const BURGUNDY_DARK := Color("2B0710")
const LINE_DARK := Color("1A1016")
const LIP_COLOR := Color("9C3B4A")

var profile: Dictionary = {}


func _init() -> void:
	custom_minimum_size = Vector2(360, 480)
	size = Vector2(360, 480)
	size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func set_profile(p_profile: Dictionary) -> void:
	profile = p_profile
	queue_redraw()


func _skin() -> Color:
	return SKIN_COLORS[clampi(int(profile.get("skin", 0)), 0, SKIN_COLORS.size() - 1)]


func _hair() -> Color:
	return HAIR_COLORS[clampi(int(profile.get("hair_color", 0)), 0, HAIR_COLORS.size() - 1)]


func _eye() -> Color:
	return EYE_COLORS[clampi(int(profile.get("eye_color", 0)), 0, EYE_COLORS.size() - 1)]


func _shade(color: Color, factor: float) -> Color:
	return Color(clampf(color.r * factor, 0.0, 1.0), clampf(color.g * factor, 0.0, 1.0), clampf(color.b * factor, 0.0, 1.0), 1.0)


func _ellipse_points(center: Vector2, rx: float, ry: float, segments: int = 32) -> PackedVector2Array:
	var points := PackedVector2Array()
	for i in range(segments):
		var angle := TAU * float(i) / float(segments)
		points.append(Vector2(center.x + cos(angle) * rx, center.y + sin(angle) * ry))
	return points


func _ellipse(center: Vector2, rx: float, ry: float, color: Color, segments: int = 32) -> void:
	draw_colored_polygon(_ellipse_points(center, rx, ry, segments), color)


func _draw() -> void:
	var face := clampi(int(profile.get("face", 0)), 0, 2)
	var eye_shape := clampi(int(profile.get("eye_shape", 0)), 0, 2)
	var hair_style := clampi(int(profile.get("hair_style", 0)), 0, 5)
	var accessory := clampi(int(profile.get("accessory", 0)), 0, 4)
	var skin := _skin()
	var skin_shadow := _shade(skin, 0.86)
	var hair := _hair()
	var hair_dark := _shade(hair, 0.72)
	var hair_light := _shade(hair, 1.25)
	var eye_color := _eye()

	# --- Hair back layer ---
	match hair_style:
		0:
			_ellipse(Vector2(180, 198), 84, 82, hair)
			_ellipse(Vector2(112, 250), 30, 30, hair)
			_ellipse(Vector2(248, 250), 30, 30, hair)
			_ellipse(Vector2(103, 290), 21, 21, hair)
			_ellipse(Vector2(257, 290), 21, 21, hair)
		1:
			_ellipse(Vector2(180, 214), 78, 96, hair)
			_ellipse(Vector2(118, 268), 26, 38, hair)
			_ellipse(Vector2(242, 268), 26, 38, hair)
		2:
			_ellipse(Vector2(180, 204), 68, 72, hair)
			_ellipse(Vector2(180, 112), 35, 34, hair)
			draw_arc(Vector2(180, 112), 26.0, 0.4, 2.7, 18, hair_light, 3.0, true)
		3:
			_ellipse(Vector2(180, 198), 64, 64, hair)
		4:
			_ellipse(Vector2(180, 196), 72, 68, hair)
			for side: float in [-1.0, 1.0]:
				for step in range(5):
					_ellipse(Vector2(180.0 + side * 78.0, 252.0 + float(step) * 28.0), 15.0, 16.0, hair)
				_ellipse(Vector2(180.0 + side * 78.0, 396.0), 9.0, 11.0, hair_dark)
		5:
			_ellipse(Vector2(180, 200), 72, 70, hair)
			_ellipse(Vector2(250, 244), 24, 34, hair)

	# --- Neck ---
	draw_rect(Rect2(160, 280, 40, 88), skin_shadow)
	# Collar highlight
	draw_polyline(PackedVector2Array([Vector2(160, 348), Vector2(180, 366), Vector2(200, 348)]), skin_shadow, 2.0, true)

	# --- Shoulders and gala outfit ---
	var torso := PackedVector2Array([
		Vector2(20, 480), Vector2(42, 400), Vector2(112, 358), Vector2(154, 372),
		Vector2(180, 398), Vector2(206, 372), Vector2(248, 358), Vector2(318, 400), Vector2(340, 480),
	])
	draw_colored_polygon(torso, BURGUNDY)
	var lapel_left := PackedVector2Array([Vector2(112, 358), Vector2(154, 372), Vector2(180, 398), Vector2(164, 480), Vector2(100, 480)])
	var lapel_right := PackedVector2Array([Vector2(248, 358), Vector2(206, 372), Vector2(180, 398), Vector2(196, 480), Vector2(260, 480)])
	draw_colored_polygon(lapel_left, BURGUNDY_DARK)
	draw_colored_polygon(lapel_right, BURGUNDY_DARK)
	draw_polyline(PackedVector2Array([Vector2(42, 400), Vector2(112, 358), Vector2(154, 372), Vector2(180, 398), Vector2(206, 372), Vector2(248, 358), Vector2(318, 400)]), GOLD, 4.0, true)
	draw_polyline(PackedVector2Array([Vector2(180, 398), Vector2(164, 480)]), GOLD, 3.0, true)
	draw_polyline(PackedVector2Array([Vector2(180, 398), Vector2(196, 480)]), GOLD, 3.0, true)
	# Gold buttons on the lapel
	draw_circle(Vector2(132, 418), 5.0, GOLD)
	draw_circle(Vector2(126, 446), 5.0, GOLD)
	draw_circle(Vector2(120, 472), 5.0, GOLD)
	# Outer jacket trim lines
	draw_polyline(PackedVector2Array([Vector2(42, 400), Vector2(34, 462)]), GOLD, 2.0, true)
	draw_polyline(PackedVector2Array([Vector2(318, 400), Vector2(326, 462)]), GOLD, 2.0, true)

	# --- Ears ---
	var ear_x := 70.0
	var ear_y := 212.0
	if face == 2:
		ear_x = 64.0
	_ellipse(Vector2(180 - ear_x, ear_y), 10, 13, skin)
	_ellipse(Vector2(180 + ear_x, ear_y), 10, 13, skin)
	_ellipse(Vector2(180 - ear_x, ear_y), 5, 7, skin_shadow)
	_ellipse(Vector2(180 + ear_x, ear_y), 5, 7, skin_shadow)

	# --- Face ---
	if face == 0:
		_ellipse(Vector2(180, 208), 56, 67, skin)
	elif face == 1:
		draw_colored_polygon(PackedVector2Array([
			Vector2(180, 141), Vector2(228, 158), Vector2(236, 204), Vector2(222, 248),
			Vector2(180, 286), Vector2(138, 248), Vector2(124, 204), Vector2(132, 158),
		]), skin)
	else:
		_ellipse(Vector2(180, 206), 63, 61, skin)
	# Cheek warmth
	_ellipse(Vector2(138, 234), 12, 8, Color(skin.r * 0.96, skin.g * 0.82, skin.b * 0.80, 0.55))
	_ellipse(Vector2(222, 234), 12, 8, Color(skin.r * 0.96, skin.g * 0.82, skin.b * 0.80, 0.55))

	# --- Hair front layer ---
	match hair_style:
		0:
			draw_colored_polygon(PackedVector2Array([Vector2(180, 142), Vector2(128, 156), Vector2(116, 224), Vector2(144, 194), Vector2(164, 162)]), hair)
			draw_colored_polygon(PackedVector2Array([Vector2(180, 142), Vector2(232, 156), Vector2(244, 224), Vector2(216, 194), Vector2(196, 162)]), hair)
			draw_arc(Vector2(180, 172), 46.0, 3.5, 5.5, 14, hair_light, 3.0, true)
		1:
			draw_colored_polygon(PackedVector2Array([
				Vector2(114, 190), Vector2(128, 148), Vector2(180, 136), Vector2(232, 148), Vector2(246, 190),
				Vector2(232, 196), Vector2(180, 170), Vector2(128, 196),
			]), hair)
			draw_polyline(PackedVector2Array([Vector2(136, 160), Vector2(180, 148), Vector2(224, 160)]), hair_light, 3.0, true)
		2:
			draw_colored_polygon(PackedVector2Array([
				Vector2(126, 182), Vector2(142, 146), Vector2(180, 136), Vector2(218, 146), Vector2(234, 182),
				Vector2(214, 166), Vector2(180, 172), Vector2(146, 166),
			]), hair)
		3:
			draw_colored_polygon(PackedVector2Array([
				Vector2(122, 190), Vector2(136, 152), Vector2(180, 138), Vector2(224, 152), Vector2(238, 190),
				Vector2(214, 170), Vector2(180, 162), Vector2(146, 170),
			]), hair)
			draw_polyline(PackedVector2Array([Vector2(146, 156), Vector2(180, 146), Vector2(214, 156)]), hair_light, 3.0, true)
		4:
			draw_colored_polygon(PackedVector2Array([Vector2(180, 138), Vector2(132, 152), Vector2(118, 212), Vector2(138, 226), Vector2(152, 168), Vector2(180, 160)]), hair)
			draw_colored_polygon(PackedVector2Array([Vector2(180, 138), Vector2(228, 152), Vector2(242, 212), Vector2(222, 226), Vector2(208, 168), Vector2(180, 160)]), hair)
			draw_line(Vector2(180, 138), Vector2(180, 162), hair_dark, 3.0, true)
		5:
			draw_colored_polygon(PackedVector2Array([
				Vector2(180, 136), Vector2(234, 148), Vector2(248, 200), Vector2(228, 216),
				Vector2(218, 176), Vector2(158, 168), Vector2(132, 196), Vector2(124, 166),
			]), hair)
			draw_polyline(PackedVector2Array([Vector2(160, 152), Vector2(206, 158), Vector2(232, 182)]), hair_light, 3.0, true)

	# --- Masquerade half-mask sits over the brow before the eyes are drawn ---
	if accessory == 4:
		var mask := PackedVector2Array([
			Vector2(120, 194), Vector2(180, 184), Vector2(240, 194), Vector2(243, 218),
			Vector2(222, 236), Vector2(196, 224), Vector2(180, 218), Vector2(164, 224),
			Vector2(138, 236), Vector2(117, 218),
		])
		draw_colored_polygon(mask, Color("2B1B2F"))
		var mask_outline := mask.duplicate()
		mask_outline.append(mask[0])
		draw_polyline(mask_outline, GOLD, 3.0, true)
		draw_circle(Vector2(180, 194), 5.0, PALE_GOLD)

	# --- Eyes ---
	for side: float in [-1.0, 1.0]:
		var ex := 180.0 + side * 24.0
		var ey := 210.0
		if eye_shape == 0:
			_ellipse(Vector2(ex, ey), 15, 8, Color("FFF8F0"))
		elif eye_shape == 1:
			_ellipse(Vector2(ex, ey), 11, 11, Color("FFF8F0"))
		else:
			var lift := 2.5 if side > 0.0 else 2.5
			var upturned := PackedVector2Array([
				Vector2(ex - 15, ey + 3 - lift * 0.2), Vector2(ex - 9, ey - 7),
				Vector2(ex + 6, ey - 10), Vector2(ex + 17, ey - 6 - lift * 0.2),
				Vector2(ex + 10, ey + 5), Vector2(ex - 5, ey + 7),
			])
			draw_colored_polygon(upturned, Color("FFF8F0"))
		_ellipse(Vector2(ex, ey), 7, 7, eye_color)
		draw_circle(Vector2(ex, ey), 3.2, Color("0E0B10"))
		draw_circle(Vector2(ex - 2.0, ey - 2.5), 1.8, Color("FFFFFF"))
		# Upper lash line
		draw_polyline(PackedVector2Array([Vector2(ex - 15, ey - 3), Vector2(ex, ey - 10), Vector2(ex + 15, ey - 3)]), LINE_DARK, 3.0, true)
		# Brow
		var brow_y := 188.0
		var inner_x := 180.0 + side * 12.0
		var outer_x := 180.0 + side * 38.0
		draw_line(Vector2(inner_x, brow_y + 2), Vector2(outer_x, brow_y - 2), hair_dark, 3.5, true)

	# --- Nose and lips ---
	draw_polyline(PackedVector2Array([Vector2(181, 220), Vector2(174, 238), Vector2(184, 240)]), skin_shadow, 3.0, true)
	draw_colored_polygon(PackedVector2Array([Vector2(164, 256), Vector2(172, 252), Vector2(180, 255), Vector2(188, 252), Vector2(196, 256), Vector2(180, 263)]), LIP_COLOR)
	draw_polyline(PackedVector2Array([Vector2(166, 258), Vector2(180, 262), Vector2(194, 258)]), _shade(LIP_COLOR, 0.72), 2.0, true)

	# --- Accessories (after eyes) ---
	if accessory == 1:
		for side: float in [-1.0, 1.0]:
			var cx := 180.0 + side * 24.0
			draw_arc(Vector2(cx, 210), 21.0, 0.0, TAU, 28, GOLD, 3.0, true)
			draw_line(Vector2(cx + side * 21.0, 208), Vector2(180.0 + side * 66.0, 204), GOLD, 3.0, true)
		draw_line(Vector2(177, 207), Vector2(183, 207), GOLD, 3.0, true)
	elif accessory == 2:
		for side: float in [-1.0, 1.0]:
			var px := 180.0 + side * ear_x
			draw_circle(Vector2(px, ear_y + 15), 6.0, GOLD)
			draw_line(Vector2(px, ear_y + 20), Vector2(px, ear_y + 30), GOLD, 2.5, true)
			draw_circle(Vector2(px, ear_y + 34), 5.0, PALE_GOLD)
	elif accessory == 3:
		var pin := PackedVector2Array([Vector2(240, 160), Vector2(252, 174), Vector2(240, 188), Vector2(228, 174)])
		draw_colored_polygon(pin, GOLD)
		var pin_outline := pin.duplicate()
		pin_outline.append(pin[0])
		draw_polyline(pin_outline, PALE_GOLD, 2.0, true)
		draw_circle(Vector2(240, 174), 4.0, BURGUNDY)
