extends Node
## Audio playback for original project music, ambience beds, and sound effects.
## Streams are loaded from res://assets/audio/*.wav at runtime; missing files fail silently.

const AUDIO_DIR := "res://assets/audio/"
const MUSIC_PREFIX := "mus_"
const AMBIENCE_PREFIX := "amb_"
const SFX_PREFIX := "sfx_"
const SFX_VOICES := 6
const SFX_EFFECT_TAG := "AudioManagerSfx"

var music_player: AudioStreamPlayer
var ambience_player: AudioStreamPlayer
var sfx_players: Array = []
var _next_sfx := 0

var music_volume := 0.6
var sfx_volume := 0.8
var music_id := ""
var ambience_id := ""

var _cache: Dictionary = {}


func _ready() -> void:
	music_player = AudioStreamPlayer.new()
	music_player.name = "MusicPlayer"
	add_child(music_player)
	ambience_player = AudioStreamPlayer.new()
	ambience_player.name = "AmbiencePlayer"
	add_child(ambience_player)
	for i in range(SFX_VOICES):
		var player := AudioStreamPlayer.new()
		player.name = "SfxPlayer%d" % i
		add_child(player)
		sfx_players.append(player)


func apply_settings(settings: Dictionary) -> void:
	music_volume = clampf(float(settings.get("music_volume", 0.6)), 0.0, 1.0)
	sfx_volume = clampf(float(settings.get("sfx_volume", 0.8)), 0.0, 1.0)
	_refresh_volumes()


func _refresh_volumes() -> void:
	if music_player != null:
		music_player.volume_db = _to_db(music_volume)
	if ambience_player != null:
		ambience_player.volume_db = _to_db(music_volume * 0.45)
	for player in sfx_players:
		player.volume_db = _to_db(sfx_volume)


func _to_db(linear: float) -> float:
	if linear <= 0.0001:
		return -80.0
	return linear_to_db(clampf(linear, 0.0001, 1.0))


func _load_stream(path: String, looped: bool) -> AudioStream:
	if not ResourceLoader.exists(path):
		return null
	if _cache.has(path):
		return _cache[path] as AudioStream
	var resource = load(path)
	if not (resource is AudioStream):
		return null
	var stream: AudioStream = resource
	if looped and stream is AudioStreamWAV:
		var wav: AudioStreamWAV = (stream as AudioStreamWAV).duplicate()
		wav.loop_mode = AudioStreamWAV.LOOP_FORWARD
		wav.loop_begin = 0
		wav.loop_end = maxi(1, int(wav.get_length() * float(wav.mix_rate)))
		stream = wav
	_cache[path] = stream
	return stream


func play_music(id: String) -> void:
	if music_player == null:
		return
	if id == music_id and (music_player.playing or id.is_empty()):
		return
	music_id = id
	if id.is_empty():
		music_player.stop()
		music_player.stream = null
		return
	var stream := _load_stream(AUDIO_DIR + id + ".wav", true)
	if stream == null:
		music_player.stop()
		music_player.stream = null
		return
	music_player.stream = stream
	music_player.volume_db = _to_db(music_volume)
	music_player.play()


func play_ambience(id: String) -> void:
	if ambience_player == null:
		return
	if id == ambience_id and (ambience_player.playing or id.is_empty()):
		return
	ambience_id = id
	if id.is_empty():
		ambience_player.stop()
		ambience_player.stream = null
		return
	var stream := _load_stream(AUDIO_DIR + id + ".wav", true)
	if stream == null:
		ambience_player.stop()
		ambience_player.stream = null
		return
	ambience_player.stream = stream
	ambience_player.volume_db = _to_db(music_volume * 0.45)
	ambience_player.play()


func play_sfx(name: String) -> void:
	if sfx_players.is_empty() or sfx_volume <= 0.0001:
		return
	if not name.begins_with(SFX_PREFIX):
		name = SFX_PREFIX + name
	var stream := _load_stream(AUDIO_DIR + name + ".wav", false)
	if stream == null:
		return
	var player: AudioStreamPlayer = sfx_players[_next_sfx % sfx_players.size()]
	_next_sfx += 1
	player.stream = stream
	player.volume_db = _to_db(sfx_volume)
	player.play()


func stop_all() -> void:
	music_id = ""
	ambience_id = ""
	if music_player != null:
		music_player.stop()
	if ambience_player != null:
		ambience_player.stop()
	for player in sfx_players:
		player.stop()
