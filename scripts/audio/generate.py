"""
Gera a leitura em voz neural da Torá, um arquivo por capítulo, para public/audio/torah/.

Modelo: Qwen3-TTS-12Hz-1.7B-Base (Apache-2.0, Alibaba/Qwen) com o adaptador hebraico
notmax123/QwenTTS-he-1.7B (Apache-2.0, Max Melichov). Fonética: Phonikud (CC BY 4.0).
Voz: a do Rabino Ventura, com autorização dele (29/11/2026), clonada no modo completo: trecho de
referência (.wav) e o texto exato dele em IPA (.txt com o mesmo nome), sem o Nome.

Uso (ambiente Python com qwen-tts, peft, soundfile e phonikud; macOS, por causa do afconvert):
    python scripts/audio/generate.py <pasta-do-texto> <voz-de-referencia.wav> public/audio/torah [livro]

O texto vem de scripts/audio/export-text.ts. Capítulos já gerados são pulados, então o
processo pode ser interrompido e retomado.
"""
import json, os, subprocess, sys, tempfile, time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from peft import PeftModel
from phonikud import phonemize
from qwen_tts import Qwen3TTSModel

PAUSE = 0.7  # segundos de silêncio entre versículos
TORAH = ["bereshit", "shemot", "vayikra", "bamidbar", "devarim"]
CREDIT = ("voz do Rabino Ventura (com autorização) recriada pela voz neural Qwen3-TTS (Alibaba/Qwen, Apache-2.0) com adaptador hebraico de Max Melichov "
          "(QwenTTS-he, Apache-2.0) e fonética Phonikud (CC BY 4.0); texto do Sefaria (Miqra according to the Masorah, CC BY-SA)")


def main(text_dir: str, ref: str, out_dir: str, only: str | None = None):
    dev = "mps" if torch.backends.mps.is_available() else "cuda:0" if torch.cuda.is_available() else "cpu"
    tts = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map=dev, dtype=torch.bfloat16, attn_implementation="sdpa")
    tts.model.talker = PeftModel.from_pretrained(tts.model.talker, "notmax123/QwenTTS-he-1.7B")
    tts.model.eval()

    ref_txt = Path(ref).with_suffix(".txt")
    ref_text = ref_txt.read_text().strip() if ref_txt.exists() else None
    order = {name: i for i, name in enumerate(TORAH)}
    books = sorted((p for p in Path(text_dir).iterdir() if p.is_dir() and (not only or p.name == only)), key=lambda p: order.get(p.name, 99))
    for book in books:
        for chapter_file in sorted(book.glob("*.json"), key=lambda p: int(p.stem)):
            target = Path(out_dir) / book.name / f"{chapter_file.stem}.m4a"
            if target.exists() and target.with_suffix(".json").exists():
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            verses = json.loads(chapter_file.read_text())
            t0, parts, starts, sr, pos = time.time(), [], [], 24000, 0
            for verse in verses:
                wavs, sr = tts.generate_voice_clone(
                    text=phonemize(verse), language="Auto", ref_audio=ref, ref_text=ref_text, x_vector_only_mode=ref_text is None, non_streaming_mode=True,
                    do_sample=False, subtalker_dosample=False, repetition_penalty=1.0, max_new_tokens=2048)
                starts.append(round(pos / sr, 2))
                silence = np.zeros(int(sr * PAUSE), dtype=wavs[0].dtype)
                parts += [wavs[0], silence]
                pos += len(wavs[0]) + len(silence)
            with tempfile.TemporaryDirectory() as tmp:
                wav = os.path.join(tmp, "chapter.wav")
                sf.write(wav, np.concatenate(parts), sr)
                subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "40000", wav, str(target)], check=True)
            target.with_suffix(".json").write_text(json.dumps({"starts": starts, "credit": CREDIT}, ensure_ascii=False))
            print(f"{book.name} {chapter_file.stem}: {len(verses)} versículos, {pos / sr / 60:.1f} min em {(time.time() - t0) / 60:.1f} min", flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:])
