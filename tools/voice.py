#!/usr/bin/env python3
"""Records missing sentences with ElevenLabs and adds them to audio/jessica.js.

    ELEVENLABS_API_KEY=... python3 tools/voice.py            record what is missing
    ELEVENLABS_API_KEY=... python3 tools/voice.py --redo "…"  record one sentence again
    python3 tools/voice.py --list                            only show what is missing

Needs node, curl and ffmpeg. Never save the key in this repository.
"""
import base64, json, os, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'audio/jessica.js'
JESSICA = 'cgSgspJ2msm6clMCkdW9'
HEAD = '// The voice "Jessica" (made with ElevenLabs): sentence -> MP3 in base64\nwindow.VOICE = '
# Words that are misread without vowel signs: batzal, arye, katom, and the feminine sheva, shmone, tesha, eser
SPOKEN = {'שמונה': 'שְׁמוֹנֶה', 'תשע': 'תֵּשַׁע', 'עשר': 'עֶשֶׂר', 'שבע': 'שֶׁבַע', 'כתום': 'כָּתוֹם', 'בצל': 'בָּצָל', 'לאריה': 'לְאַרְיֵה', 'אריה': 'אַרְיֵה',
          'תודה, זואי!': '[happily] תודה, זואי!'}  # said after every right answer; sounds sleepy without the direction
# Loudness evened out, silence trimmed at both ends
CLEAN = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,'
         'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-17:TP=-1.5')


def record(text):
    spoken = text if text[-1] in '!?.' else text + '.'
    for word, vowels in SPOKEN.items():
        spoken = spoken.replace(word, vowels)
    body = json.dumps({'text': spoken, 'model_id': 'eleven_v4', 'language_code': 'he'})
    with tempfile.TemporaryDirectory() as d:
        raw, mp3, head = Path(d, 'raw'), Path(d, 'out.mp3'), Path(d, 'headers')
        head.write_text(f"content-type: application/json\nxi-api-key: {os.environ.get('ELEVENLABS_API_KEY', '')}\n")
        code = subprocess.run(['curl', '-s', '-m', '60', '-w', '%{http_code}', '-o', raw, '-H', f'@{head}', '--data-binary', body,
                               f'https://api.elevenlabs.io/v1/text-to-speech/{JESSICA}?output_format=mp3_44100_128'],
                              capture_output=True, text=True).stdout
        if code != '200':
            sys.exit(f'ElevenLabs answered {code}: {raw.read_text(errors="replace")[:300] if raw.exists() else ""}')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', CLEAN, '-ac', '1', '-ar', '44100', '-b:a', '64k', mp3], check=True)
        return base64.b64encode(mp3.read_bytes()).decode()


def save(voice):
    OUT.write_text(HEAD + '{\n' + ',\n'.join(f'{json.dumps(t, ensure_ascii=False)}: "{v}"' for t, v in voice.items()) + '};\n')


text = OUT.read_text()
voice = json.loads(text[text.index('window.VOICE = ') + len('window.VOICE = '):].rstrip().rstrip(';'))
needed = json.loads(subprocess.run(['node', ROOT / 'tools/sentences.js'], capture_output=True, text=True, check=True).stdout)
todo = [sys.argv[2]] if sys.argv[1:2] == ['--redo'] else [t for t in needed if t not in voice]
print(f'{len(needed)} sentences, {len(todo)} to record')
for t in todo:
    print(' ', t)
    if '--list' not in sys.argv:
        voice[t] = record(t)
        save(voice)  # after each one, so nothing is lost if it stops
