"""
Gera a leitura da Torá na voz do Rabino Ventura, um arquivo por capítulo, para public/audio/torah/.

Modelo: Qwen3-TTS-12Hz-1.7B-Base (Apache-2.0, Alibaba/Qwen) com o adaptador hebraico
notmax123/QwenTTS-he-1.7B (Apache-2.0, Max Melichov). Fonética: Phonikud (CC BY 4.0).
Voz: a do Rabino Ventura, com autorização dele (29/11/2026). Método aprovado pelo usuário (amostra F3):
clonagem pelo timbre (x-vector) a partir de ~30 s do Rav lendo o Shemá, sem o Nome. Se houver um .txt
com o mesmo nome da referência, usa a clonagem completa (referência + texto).

Uso (ambiente Python com qwen-tts, peft, soundfile e phonikud; macOS, por causa do afconvert):
    python scripts/audio/generate.py <pasta-do-texto> <voz-de-referencia.wav> public/audio/torah [livro] [capítulos, ex.: 1-3]

O texto vem de scripts/audio/export-text.ts (hebraico preparado ou IPA). Capítulos já gerados são pulados,
então o processo pode ser interrompido e retomado; gerar poucos capítulos por vez (a máquina é limitada).
"""
import json, os, re, subprocess, sys, tempfile, time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from peft import PeftModel
from phonikud import phonemize
from qwen_tts import Qwen3TTSModel

HEBREW = re.compile(r"[א-ת]")  # versículo ainda em hebraico (não IPA) passa pelo Phonikud
PAUSE = 0.7  # segundos de silêncio entre versículos
BITRATE = "56000"  # AAC mono; mais encorpado que 40 kbps, ~300 MB para a Torá inteira
# Ordem do Tanach (a mesma de src/content/library.ts): Torá, Neviim, Ketuvim.
TANAKH = ["bereshit", "shemot", "vayikra", "bamidbar", "devarim", "yehoshua", "shoftim", "shmuel-1", "shmuel-2",
          "melachim-1", "melachim-2", "yeshayahu", "yirmeyahu", "yechezkel", "hoshea", "yoel", "amos", "ovadia", "yona",
          "micha", "nachum", "chavakuk", "tsefania", "chagai", "zecharia", "malachi", "tehilim", "mishlei", "iyov",
          "shir-hashirim", "ruth", "eicha", "kohelet", "ester", "daniel", "ezra", "nechemia", "divrei-hayamim-1", "divrei-hayamim-2"]
CREDIT = ("voz do Rabino Ventura (com autorização) recriada pela voz neural Qwen3-TTS (Alibaba/Qwen, Apache-2.0) com adaptador hebraico de Max Melichov "
          "(QwenTTS-he, Apache-2.0) e fonética Phonikud (CC BY 4.0); texto do Sefaria (Miqra according to the Masorah, CC BY-SA)")


def speak(tts, text: str, ref: str, ref_text: str | None):
    """Um versículo, com proteção: se a voz encurtar demais ou disparar, gera de novo (até 4 vezes)."""
    limit = len(text) * 0.11 + 2  # segundos: ~9 caracteres de IPA por segundo, com folga
    for attempt in range(4):
        torch.manual_seed(attempt)
        wavs, sr = tts.generate_voice_clone(
            text=text, language="Auto", ref_audio=ref, ref_text=ref_text, x_vector_only_mode=ref_text is None,
            non_streaming_mode=True, do_sample=attempt > 0, subtalker_dosample=attempt > 0, repetition_penalty=1.0,
            max_new_tokens=int(limit * 12) + 12)
        if 0.35 * limit < len(wavs[0]) / sr < limit:
            break
    return wavs[0], sr


def main(text_dir: str, ref: str, out_dir: str, only: str | None = None, chapters: str | None = None):
    dev = "mps" if torch.backends.mps.is_available() else "cuda:0" if torch.cuda.is_available() else "cpu"
    tts = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map=dev, dtype=torch.bfloat16, attn_implementation="sdpa")
    tts.model.talker = PeftModel.from_pretrained(tts.model.talker, "notmax123/QwenTTS-he-1.7B")
    tts.model.eval()

    ref_txt = Path(ref).with_suffix(".txt")
    ref_text = ref_txt.read_text().strip() if ref_txt.exists() else None
    first, last = (int(n) for n in (chapters or "1-999").split("-"))
    order = {name: i for i, name in enumerate(TANAKH)}
    books = sorted((p for p in Path(text_dir).iterdir() if p.is_dir() and (not only or p.name == only)), key=lambda p: order.get(p.name, 99))
    for book in books:
        for chapter_file in sorted(book.glob("*.json"), key=lambda p: int(p.stem)):
            if not first <= int(chapter_file.stem) <= last:
                continue
            target = Path(out_dir) / book.name / f"{chapter_file.stem}.m4a"
            if target.exists() and target.with_suffix(".json").exists():
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            verses = json.loads(chapter_file.read_text())
            t0, parts, starts, sr, pos = time.time(), [], [], 24000, 0
            for verse in verses:
                wav, sr = speak(tts, verse if not HEBREW.search(verse) else phonemize(verse), ref, ref_text)
                starts.append(round(pos / sr, 2))
                silence = np.zeros(int(sr * PAUSE), dtype=wav.dtype)
                parts += [wav, silence]
                pos += len(wav) + len(silence)
            with tempfile.TemporaryDirectory() as tmp:
                wav_path = os.path.join(tmp, "chapter.wav")
                sf.write(wav_path, np.concatenate(parts), sr)
                subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", BITRATE, wav_path, str(target)], check=True)
            target.with_suffix(".json").write_text(json.dumps({"starts": starts, "credit": CREDIT}, ensure_ascii=False))
            print(f"{book.name} {chapter_file.stem}: {len(verses)} versículos, {pos / sr / 60:.1f} min em {(time.time() - t0) / 60:.1f} min", flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:])
