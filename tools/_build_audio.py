import math
import os
import random
import struct
import wave
from array import array

SR = 22050
OUT = "assets/audio"
os.makedirs(OUT, exist_ok=True)


def midi(n):
    return 440.0 * (2.0 ** ((n - 69) / 12.0))


def write_wav(name, buf, peak=0.92):
    m = max(1e-9, max(abs(x) for x in buf))
    scale = peak / m if m > peak else 1.0
    arr = array('h', (int(max(-1.0, min(1.0, x * scale)) * 32767) for x in buf))
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(arr.tobytes())
    return len(buf) / SR


def add_tone(buf, start, dur, freq, amp, kind="sine", attack=0.01, release=0.08, decay=0.0, pan=0.0):
    i0 = int(start * SR)
    n = int(dur * SR)
    total = len(buf)
    w = 2.0 * math.pi * freq / SR
    for i in range(n):
        idx = i0 + i
        if idx < 0 or idx >= total:
            continue
        t = i / SR
        if t < attack:
            env = t / attack
        elif t > dur - release:
            env = max(0.0, (dur - t) / release)
        else:
            env = 1.0
        if decay > 0:
            env *= math.exp(-decay * t)
        if kind == "sine":
            v = math.sin(w * i)
        elif kind == "tri":
            p = (freq * t) % 1.0
            v = 4.0 * abs(p - 0.5) - 1.0
        elif kind == "pluck":
            v = math.sin(w * i) + 0.35 * math.sin(2.0 * w * i) * math.exp(-6.0 * t)
        elif kind == "bell":
            v = math.sin(w * i) + 0.4 * math.sin(2.01 * w * i) + 0.2 * math.sin(3.0 * w * i)
        elif kind == "warm":
            v = math.sin(w * i) + 0.22 * math.sin(2.0 * w * i) + 0.1 * math.sin(0.5 * w * i)
        else:
            v = math.sin(w * i)
        buf[idx] += amp * env * v


def add_noise(buf, start, dur, amp, seed=1, lowpass=0.15, decay=0.0, attack=0.005, release=0.03):
    rng = random.Random(seed)
    i0 = int(start * SR)
    n = int(dur * SR)
    state = 0.0
    total = len(buf)
    for i in range(n):
        idx = i0 + i
        if idx < 0 or idx >= total:
            continue
        t = i / SR
        env = 1.0
        if t < attack:
            env = t / attack
        elif t > dur - release:
            env = max(0.0, (dur - t) / release)
        if decay > 0:
            env *= math.exp(-decay * t)
        state += lowpass * ((rng.random() * 2.0 - 1.0) - state)
        buf[idx] += amp * env * state


def make_music(progression, beat, beats_per_bar, repeats, pattern, timbre="warm", pad_amp=0.06, bass_amp=0.09, arp_amp=0.065, pad_kind="warm", arp_kind="pluck", lead=None):
    total_beats = len(progression) * beats_per_bar * repeats
    buf = [0.0] * int(total_beats * beat * SR)
    for r in range(repeats):
        for ci, chord in enumerate(progression):
            start = (r * len(progression) + ci) * beats_per_bar * beat
            dur_bar = beats_per_bar * beat
            # warm pad
            for idx, note in enumerate(chord):
                add_tone(buf, start, dur_bar * 1.02, midi(note), pad_amp * (0.85 if idx else 1.0), pad_kind, 0.12, 0.35)
            # bass
            add_tone(buf, start, dur_bar * 0.92, midi(chord[0] - 12), bass_amp, "sine", 0.02, 0.2, 0.4)
            # arpeggio
            steps = beats_per_bar * 2
            for s in range(steps):
                if not pattern[s % len(pattern)]:
                    continue
                note = chord[(s % (len(chord) - 1)) + 1] + 12
                add_tone(buf, start + s * beat / 2.0, beat * 1.35, midi(note), arp_amp, arp_kind, 0.006, beat * 0.5, 2.2)
            if lead:
                for (b, note, dur) in lead.get((r, ci), []):
                    add_tone(buf, start + b * beat, dur * beat, midi(note), 0.085, "bell", 0.01, 0.18, 1.1)
    # soften loop edges
    edge = int(0.04 * SR)
    for i in range(min(edge, len(buf))):
        f = i / edge
        buf[i] *= f
        buf[-1 - i] *= f
    return buf


def make_pad_ambience(dur, seed, voices):
    buf = [0.0] * int(dur * SR)
    for (freq, amp, phase) in voices:
        for i in range(len(buf)):
            t = i / SR
            buf[i] += amp * math.sin(2 * math.pi * freq * t + phase)
    add_noise(buf, 0.0, dur, 0.05, seed=seed, lowpass=0.08, attack=0.3, release=0.5)
    edge = int(0.25 * SR)
    for i in range(edge):
        f = i / edge
        buf[i] *= f
        buf[-1 - i] *= f
    return buf


# ---------- Music cues ----------
Dm = [50, 53, 57, 62]
Bb = [46, 50, 53, 58]
F = [41, 45, 48, 53]
C = [36, 40, 43, 48]
Gm = [43, 46, 50, 55]
Am = [45, 48, 52, 57]
D = [38, 42, 45, 50]
A = [45, 49, 52, 57]
Em = [40, 43, 47, 52]
G = [43, 47, 50, 55]

# Title: elegant, mysterious gala theme
t = make_music([Dm, Bb, F, C], 0.75, 4, 2, [1, 0, 1, 1, 0, 1, 0, 1], pad_amp=0.075, bass_amp=0.085, arp_amp=0.06, pad_kind="warm", arp_kind="bell",
               lead={(0, 0): [(0, 74, 1.5), (2, 72, 1.2)], (0, 1): [(0, 70, 1.5), (2, 69, 1.2)], (0, 2): [(0, 69, 1.5), (2, 72, 1.0)], (0, 3): [(0, 67, 2.0), (3, 64, 1.0)],
                     (1, 0): [(0, 74, 1.0), (1, 77, 1.0), (2, 74, 1.2)], (1, 1): [(0, 72, 1.5), (2, 70, 1.2)], (1, 2): [(0, 69, 1.0), (1, 72, 1.0), (2, 77, 1.2)], (1, 3): [(0, 76, 1.6), (2, 72, 1.2)]})
print("mus_title", round(len(t) / SR, 2))
write_wav("mus_title", t)

# Gala: warm waltz
t = make_music([F, Bb, F, C, Dm, Bb, F, C], 0.5, 3, 2, [1, 1, 1], pad_amp=0.05, bass_amp=0.085, arp_amp=0.075, pad_kind="warm", arp_kind="tri")
print("mus_gala", round(len(t) / SR, 2))
write_wav("mus_gala", t)

# Masquerade: sweeping waltz in D minor
t = make_music([Dm, Gm, Bb, A, Dm, Gm, C, A], 0.46, 3, 2, [1, 1, 1], pad_amp=0.065, bass_amp=0.09, arp_amp=0.08, pad_kind="warm", arp_kind="tri",
               lead={(0, 0): [(0, 74, 2.0), (2, 69, 1.0)], (0, 1): [(0, 70, 1.5), (2, 74, 1.0)], (0, 2): [(0, 77, 1.5), (2, 74, 1.0)], (0, 3): [(0, 73, 2.0), (2, 69, 1.0)],
                     (1, 0): [(0, 74, 1.0), (1, 77, 1.0), (2, 81, 1.0)], (1, 1): [(0, 79, 1.5), (2, 74, 1.1)], (1, 2): [(0, 76, 1.5), (2, 72, 1.1)], (1, 3): [(0, 73, 2.0), (2, 76, 1.0)]})
print("mus_masquerade", round(len(t) / SR, 2))
write_wav("mus_masquerade", t)

# Investigation: light plucked jazz
t = make_music([Am, F, C, G, Am, Dm, G, C], 0.58, 4, 1, [1, 0, 1, 1, 0, 1, 1, 0], pad_amp=0.035, bass_amp=0.075, arp_amp=0.07, pad_kind="sine", arp_kind="pluck")
print("mus_investigation", round(len(t) / SR, 2))
write_wav("mus_investigation", t)

# Suspense: low pulse and minor strings
t = make_music([Dm, Dm, Bb, A, Dm, Dm, Gm, A], 0.85, 4, 1, [1, 0, 0, 1, 0, 0, 1, 0], pad_amp=0.075, bass_amp=0.11, arp_amp=0.055, pad_kind="warm", arp_kind="pluck")
buf = [x * 0.9 for x in t]
# add soft heartbeat pulse
for beat in range(32):
    add_tone(buf, beat * 0.85, 0.18, 55.0, 0.07 if beat % 4 == 0 else 0.035, "sine", 0.01, 0.12, 6.0)
t = buf
print("mus_suspense", round(len(t) / SR, 2))
write_wav("mus_suspense", t)

# Romance: warm piano and strings
t = make_music([F, Dm, Bb, C, F, Am, Bb, C], 0.82, 4, 1, [1, 0, 0, 1, 0, 1, 1, 0], pad_amp=0.07, bass_amp=0.075, arp_amp=0.06, pad_kind="warm", arp_kind="bell",
               lead={(0, 0): [(0, 77, 2.0), (2, 76, 1.0), (3, 72, 1.0)], (0, 1): [(0, 74, 2.0), (2, 77, 1.2)], (0, 2): [(0, 74, 1.4), (2, 70, 1.2)], (0, 3): [(0, 72, 2.0)],
                     (0, 4): [(0, 69, 1.2), (1, 72, 1.0), (2, 77, 1.8)], (0, 5): [(0, 76, 1.5), (2, 72, 1.2)], (0, 6): [(0, 74, 1.5), (2, 70, 1.0)], (0, 7): [(0, 72, 1.5), (2, 67, 1.2)]})
print("mus_romance", round(len(t) / SR, 2))
write_wav("mus_romance", t)

# Ending: hopeful curtain-call theme
t = make_music([C, G, Am, F, C, G, F, C], 0.62, 4, 1, [1, 1, 0, 1, 1, 0, 1, 1], pad_amp=0.065, bass_amp=0.085, arp_amp=0.075, pad_kind="warm", arp_kind="bell",
               lead={(0, 0): [(0, 76, 1.5), (2, 79, 1.2)], (0, 1): [(0, 74, 1.5), (2, 71, 1.2)], (0, 2): [(0, 72, 1.5), (2, 76, 1.2)], (0, 3): [(0, 77, 1.6), (2, 72, 1.0)],
                     (0, 4): [(0, 76, 1.0), (1, 79, 1.0), (2, 84, 1.6)], (0, 5): [(0, 83, 1.4), (2, 79, 1.2)], (0, 6): [(0, 77, 1.2), (1, 81, 1.0), (2, 84, 1.6)], (0, 7): [(0, 84, 2.4)]})
print("mus_ending", round(len(t) / SR, 2))
write_wav("mus_ending", t)

# ---------- Ambience ----------
gala = make_pad_ambience(8.0, 11, [(196.0, 0.018, 0.2), (293.66, 0.015, 1.1), (392.0, 0.012, 2.0), (146.83, 0.02, 0.5)])
for k in range(9):
    add_tone(gala, 0.5 + k * 0.82, 0.35, 1900 + (k % 3) * 350, 0.02, "bell", 0.002, 0.25, 8.0)
write_wav("amb_gala_crowd", gala, peak=0.55)
backstage = make_pad_ambience(8.0, 23, [(110.0, 0.04, 0.0), (164.8, 0.022, 0.7), (55.0, 0.035, 1.4)])
write_wav("amb_backstage", backstage, peak=0.5)
print("ambience done")

# ---------- SFX (28 cues) ----------
def sfx(name, builder, dur, peak=0.85):
    buf = [0.0] * int(dur * SR)
    builder(buf)
    write_wav(name, buf, peak=peak)
    return dur


def tone(buf, t0, dur, freq, amp, kind="sine", attack=0.004, release=0.05, decay=0.0):
    add_tone(buf, t0, dur, freq, amp, kind, attack, release, decay)


def ui_tap(b):
    tone(b, 0.0, 0.06, 880, 0.6, "sine", 0.002, 0.04, 30)
def ui_back(b):
    tone(b, 0.0, 0.08, 660, 0.5, "sine", 0.003, 0.05, 18)
    tone(b, 0.05, 0.09, 440, 0.5, "sine", 0.003, 0.06, 14)
def ui_toggle(b):
    tone(b, 0.0, 0.05, 520, 0.5, "tri", 0.002, 0.04, 20)
def ui_confirm(b):
    tone(b, 0.0, 0.16, 587.33, 0.45, "bell", 0.004, 0.12, 8)
    tone(b, 0.08, 0.2, 880, 0.4, "bell", 0.004, 0.14, 7)
def ui_unavailable(b):
    tone(b, 0.0, 0.1, 220, 0.55, "tri", 0.004, 0.08, 12)
    tone(b, 0.11, 0.12, 185, 0.5, "tri", 0.004, 0.09, 10)
def ui_page(b):
    add_noise(b, 0.0, 0.12, 0.5, seed=3, lowpass=0.35, decay=12, attack=0.01, release=0.04)
def text_advance(b):
    tone(b, 0.0, 0.035, 1100, 0.3, "sine", 0.001, 0.03, 60)
def choice_sweet(b):
    tone(b, 0.0, 0.25, 659.25, 0.35, "bell", 0.004, 0.2, 7)
    tone(b, 0.06, 0.28, 783.99, 0.32, "bell", 0.004, 0.22, 6)
def choice_bold(b):
    tone(b, 0.0, 0.2, 440, 0.38, "tri", 0.004, 0.16, 6)
    tone(b, 0.07, 0.26, 659.25, 0.4, "tri", 0.004, 0.2, 5)
def choice_mysterious(b):
    tone(b, 0.0, 0.28, 523.25, 0.3, "bell", 0.006, 0.22, 5)
    tone(b, 0.1, 0.3, 698.46, 0.26, "bell", 0.006, 0.24, 4)
def clue_found(b):
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
        tone(b, i * 0.07, 0.32, f, 0.32, "bell", 0.003, 0.25, 6)
def love_line_collected(b):
    for i, f in enumerate([587.33, 739.99, 880.0]):
        tone(b, i * 0.08, 0.36, f, 0.3, "bell", 0.005, 0.28, 5)
def outfit_unlock(b):
    tone(b, 0.0, 0.35, 493.88, 0.3, "warm", 0.01, 0.28, 4)
    tone(b, 0.09, 0.38, 739.99, 0.3, "bell", 0.008, 0.3, 4)
def chapter_sting(b):
    tone(b, 0.0, 0.6, 146.83, 0.45, "warm", 0.02, 0.5, 2.5)
    tone(b, 0.08, 0.55, 220.0, 0.32, "warm", 0.02, 0.5, 2.5)
    tone(b, 0.16, 0.5, 349.23, 0.25, "bell", 0.02, 0.45, 3.0)
def pin_place(b):
    tone(b, 0.0, 0.05, 1200, 0.4, "sine", 0.001, 0.04, 40)
    add_noise(b, 0.0, 0.04, 0.25, seed=5, lowpass=0.5, decay=40, attack=0.001, release=0.02)
def link_correct(b):
    tone(b, 0.0, 0.18, 587.33, 0.35, "bell", 0.004, 0.14, 8)
    tone(b, 0.08, 0.24, 880, 0.32, "bell", 0.004, 0.18, 6)
def link_wrong(b):
    tone(b, 0.0, 0.14, 233.08, 0.4, "tri", 0.006, 0.12, 10)
    tone(b, 0.1, 0.16, 196.0, 0.35, "tri", 0.006, 0.14, 9)
def deduction_solved(b):
    for i, f in enumerate([392.0, 523.25, 659.25, 783.99]):
        tone(b, i * 0.09, 0.5, f, 0.3, "bell", 0.006, 0.42, 4)
def hint(b):
    tone(b, 0.0, 0.2, 880, 0.28, "bell", 0.006, 0.16, 8)
    tone(b, 0.1, 0.25, 1174.66, 0.24, "bell", 0.006, 0.2, 7)
def lights_out(b):
    tone(b, 0.0, 0.7, 110.0, 0.5, "warm", 0.02, 0.6, 2.0)
    add_noise(b, 0.0, 0.5, 0.35, seed=7, lowpass=0.05, decay=4, attack=0.05, release=0.2)
def latch_click(b):
    add_noise(b, 0.0, 0.035, 0.8, seed=9, lowpass=0.8, decay=60, attack=0.001, release=0.01)
    tone(b, 0.0, 0.07, 1500, 0.4, "pluck", 0.001, 0.05, 40)
def footstep(b):
    tone(b, 0.0, 0.1, 90, 0.6, "sine", 0.005, 0.08, 25)
    add_noise(b, 0.0, 0.07, 0.3, seed=13, lowpass=0.2, decay=30, attack=0.002, release=0.03)
    tone(b, 0.22, 0.1, 80, 0.45, "sine", 0.005, 0.08, 25)
def phone_buzz(b):
    for t0 in [0.0, 0.22, 0.44]:
        tone(b, t0, 0.15, 170, 0.35, "tri", 0.01, 0.03, 0)
        tone(b, t0, 0.15, 173, 0.25, "tri", 0.01, 0.03, 0)
def camera_shutter(b):
    add_noise(b, 0.0, 0.04, 0.7, seed=17, lowpass=0.9, decay=50, attack=0.001, release=0.01)
    add_noise(b, 0.09, 0.05, 0.6, seed=18, lowpass=0.9, decay=45, attack=0.001, release=0.015)
    tone(b, 0.01, 0.06, 1800, 0.25, "pluck", 0.001, 0.04, 45)
def curtain(b):
    add_noise(b, 0.0, 0.8, 0.55, seed=21, lowpass=0.04, decay=2.5, attack=0.15, release=0.3)
    for k in range(4):
        add_noise(b, 0.1 + k * 0.14, 0.2, 0.18, seed=30 + k, lowpass=0.15, decay=10, attack=0.03, release=0.05)
def bell(b):
    base = 392.0
    for mult, amp in [(1.0, 0.5), (2.0, 0.25), (2.4, 0.18), (3.0, 0.12)]:
        tone(b, 0.0, 1.1, base * mult, amp, "sine", 0.004, 0.9, 3.0)
def applause(b):
    rng = random.Random(41)
    for k in range(70):
        t0 = 0.05 + rng.random() * 1.25
        d = 0.025 + rng.random() * 0.035
        i0 = int(t0 * SR); n = int(d * SR)
        for i in range(n):
            if i0 + i >= len(b): break
            env = math.sin(math.pi * i / n)
            b[i0 + i] += (rng.random() * 2 - 1) * 0.12 * env
def bonus_unlock(b):
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
        tone(b, i * 0.08, 0.42, f, 0.3, "bell", 0.004, 0.32, 5)

sfx("sfx_ui_tap", ui_tap, 0.12)
sfx("sfx_ui_back", ui_back, 0.2)
sfx("sfx_ui_toggle", ui_toggle, 0.1)
sfx("sfx_ui_confirm", ui_confirm, 0.34)
sfx("sfx_ui_unavailable", ui_unavailable, 0.3)
sfx("sfx_ui_page", ui_page, 0.16)
sfx("sfx_text_advance", text_advance, 0.06, peak=0.45)
sfx("sfx_choice_sweet", choice_sweet, 0.42)
sfx("sfx_choice_bold", choice_bold, 0.4)
sfx("sfx_choice_mysterious", choice_mysterious, 0.46)
sfx("sfx_clue_found", clue_found, 0.75)
sfx("sfx_love_line_collected", love_line_collected, 0.7)
sfx("sfx_outfit_unlock", outfit_unlock, 0.6)
sfx("sfx_chapter_sting", chapter_sting, 0.8)
sfx("sfx_pin_place", pin_place, 0.1)
sfx("sfx_link_correct", link_correct, 0.4)
sfx("sfx_link_wrong", link_wrong, 0.32)
sfx("sfx_deduction_solved", deduction_solved, 0.9)
sfx("sfx_hint", hint, 0.42)
sfx("sfx_lights_out", lights_out, 0.8)
sfx("sfx_latch_click", latch_click, 0.12)
sfx("sfx_footstep", footstep, 0.4)
sfx("sfx_phone_buzz", phone_buzz, 0.65)
sfx("sfx_camera_shutter", camera_shutter, 0.18)
sfx("sfx_curtain", curtain, 0.9)
sfx("sfx_bell", bell, 1.2)
sfx("sfx_applause", applause, 1.6, peak=0.7)
sfx("sfx_bonus_unlock", bonus_unlock, 0.85)
print("sfx files", len([f for f in os.listdir(OUT) if f.startswith('sfx_')]))
