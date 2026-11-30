"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { AudioTiming } from "@/content/audio";
import { speakableHebrew, transliterate } from "@/domain/hebrew-reading";

const SPEEDS = [
  { label: "Devagar", factor: 0.75 },
  { label: "Normal", factor: 1 },
  { label: "Rápido", factor: 1.25 },
];
/** Velocidade "normal" da voz do aparelho; a gravação usa 1. */
const DEVICE_RATE = 0.85;

const supported = () => typeof window !== "undefined" && "speechSynthesis" in window;

function subscribeVoices(onChange: () => void) {
  if (!supported()) return () => {};
  speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => speechSynthesis.removeEventListener("voiceschanged", onChange);
}

function hebrewVoice() {
  return supported() ? speechSynthesis.getVoices().find((v) => /^(he|iw)\b/i.test(v.lang)) ?? null : null;
}

/** "none": navegador sem voz; "missing": sem voz hebraica instalada; "ready": pode ler. */
function voiceState() {
  if (!supported()) return "none";
  return hebrewVoice() ? "ready" : "missing";
}

/** Versículo tocando no instante `time` da gravação. */
function verseAt(starts: number[], time: number) {
  let i = 0;
  while (i + 1 < starts.length && (starts[i + 1] ?? Infinity) <= time + 0.05) i++;
  return i;
}

/**
 * Versículos com leitura em voz alta e transliteração opcional. Usa a gravação do capítulo
 * (`audio`.m4a + `audio`.json com os tempos) quando existe; senão, a voz hebraica do aparelho.
 * Destaca o versículo que está sendo lido.
 */
export function HebrewReader({ verses, translation, audio }: { verses: string[]; translation: string[] | null; audio?: string }) {
  const voice = useSyncExternalStore(subscribeVoices, voiceState, () => null);
  const spoken = useMemo(() => verses.map(speakableHebrew), [verses]);
  const latin = useMemo(() => verses.map(transliterate), [verses]);
  const [timing, setTiming] = useState<{ src: string; data: AudioTiming | null }>();
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [factor, setFactor] = useState(1);
  const [showLatin, setShowLatin] = useState(true);
  // Cada leitura pela voz do aparelho recebe um número; respostas de leituras canceladas são ignoradas.
  const session = useRef(0);
  const factorNow = useRef(factor);
  const player = useRef<HTMLAudioElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!audio) return;
    let active = true;
    fetch(`${audio}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<AudioTiming>) : null))
      .catch(() => null)
      .then((data) => active && setTiming({ src: audio, data: data?.starts.length === verses.length ? data : null }));
    return () => {
      active = false;
    };
  }, [audio, verses.length]);

  useEffect(() => () => {
    session.current++;
    if (supported()) speechSynthesis.cancel();
  }, [verses]);

  // Gravação só vale se for deste capítulo e tiver um tempo para cada versículo.
  const recording = timing?.src === audio ? timing?.data ?? null : null;
  const canPlay = !!recording || voice !== "none";

  function highlight(index: number) {
    setCurrent(index);
    items.current[index]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function speak(index: number, id: number) {
    if (id !== session.current) return;
    if (index >= verses.length) {
      setPlaying(false);
      setCurrent(null);
      return;
    }
    const u = new SpeechSynthesisUtterance(spoken[index]);
    u.lang = "he-IL";
    u.rate = DEVICE_RATE * factorNow.current;
    const v = hebrewVoice();
    if (v) u.voice = v;
    u.onend = () => speak(index + 1, id);
    u.onerror = (e) => {
      if (id === session.current && e.error !== "interrupted" && e.error !== "canceled") setPlaying(false);
    };
    highlight(index);
    speechSynthesis.speak(u);
  }

  function play(from: number) {
    const el = player.current;
    if (recording && el) {
      el.currentTime = recording.starts[from] ?? 0;
      el.playbackRate = factorNow.current;
      highlight(from);
      void el.play().catch(() => setPlaying(false));
      return;
    }
    speechSynthesis.cancel();
    const id = ++session.current;
    setPlaying(true);
    speak(from, id);
  }

  function pause() {
    if (recording) return player.current?.pause();
    session.current++;
    speechSynthesis.cancel();
    setPlaying(false);
  }

  function changeSpeed(next: number) {
    factorNow.current = next;
    setFactor(next);
    if (recording && player.current) player.current.playbackRate = next;
    else if (playing && current !== null) play(current);
  }

  function stop() {
    pause();
    if (player.current) player.current.currentTime = 0;
    setCurrent(null);
  }

  function onTime() {
    const el = player.current;
    if (!recording || !el) return;
    const index = verseAt(recording.starts, el.currentTime);
    if (index !== current) highlight(index);
  }

  return (
    <>
      <div className="reader-bar" role="group" aria-label="Leitura em voz alta">
        {canPlay && (
          <>
            {playing
              ? <button className="btn" onClick={pause}>Pausar</button>
              : <button className="btn" onClick={() => play(current ?? 0)}>{current === null ? "Ouvir em hebraico" : "Continuar"}</button>}
            {current !== null && <button className="btn ghost" onClick={stop}>Parar</button>}
            <div className="segmented" aria-label="Velocidade">
              {SPEEDS.map((s) => (
                <button key={s.label} aria-pressed={factor === s.factor} onClick={() => changeSpeed(s.factor)}>{s.label}</button>
              ))}
            </div>
          </>
        )}
        <button className="btn ghost" aria-pressed={showLatin} onClick={() => setShowLatin(!showLatin)}>
          {showLatin ? "Esconder pronúncia" : "Mostrar pronúncia"}
        </button>
      </div>
      {recording && audio && (
        <audio
          ref={player}
          src={`${audio}.m4a`}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setCurrent(null)}
          onTimeUpdate={onTime}
        />
      )}
      {!recording && voice === "missing" && (
        <p className="notice">
          Seu aparelho ainda não tem voz em hebraico. No Android: Configurações › Acessibilidade › Conversão de texto em voz › instalar
          dados de voz › Hebraico. No iPhone e iPad: Ajustes › Acessibilidade › Conteúdo Falado › Vozes › Hebraico. No computador, use o
          Chrome ou o Edge.
        </p>
      )}
      <p className="muted reader-note">
        {recording
          ? "Voz do Rabino Ventura recriada por inteligência artificial, com autorização dele, sem a melodia dos te'amim."
          : "Voz automática do seu aparelho, sem a melodia dos te'amim."}{" "}
        Na voz e na pronúncia escrita, o Nome de Deus aparece como Hashem e Elohim. Pronúncia gerada a partir das vogais; aguarda
        revisão rabínica.
      </p>
      <div className={`verse-head${translation ? " with-pt" : ""}${showLatin ? " with-latin" : ""}`} aria-hidden="true">
        <span>#</span><span>Hebraico</span>{showLatin && <span>Transliteração</span>}{translation && <span>Português</span>}
      </div>
      <ol className={`page-text verse-table${translation ? " with-pt" : ""}${showLatin ? " with-latin" : ""}`} lang="he">{verses.map((v, i) => (
        <li key={i} ref={(el) => { items.current[i] = el; }} data-reading={current === i || undefined}>
          {canPlay
            ? <button className="n" aria-label={`Ouvir o versículo ${i + 1}`} onClick={() => play(i)}>{i + 1}</button>
            : <span className="n">{i + 1}</span>}
          <span className="he">{v}</span>
          {showLatin && <span className="translit" lang="pt-BR" dir="ltr">{latin[i]}</span>}
          {translation && <span className="pt" lang="pt-BR">{translation[i]}</span>}
        </li>
      ))}</ol>
      {recording && <p className="sources">Áudio: {recording.credit}</p>}
    </>
  );
}
