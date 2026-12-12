'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface RecordedClipResult {
  blob: Blob | null;
  objectUrl: string | null;
  durationSec: number;
  silentPausesCount: number;
}

export function useAudioRecorder() {
  const [recording, setRecording] = useState(false);
  const [micAvailable, setMicAvailable] = useState(true);
  const [micError, setMicError] = useState<string | null>(null);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [silentPausesCount, setSilentPausesCount] = useState(0);
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const [clipBlob, setClipBlob] = useState<Blob | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const silenceMsRef = useRef(0);
  const inSilenceRef = useRef(false);
  const elapsedRef = useRef(0);
  const pausesRef = useRef(0);

  const cleanupStreams = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }, []);

  useEffect(() => cleanupStreams, [cleanupStreams]);

  const startRecording = useCallback(async () => {
    setMicError(null);
    setClipBlob(null);
    if (clipUrl) {
      URL.revokeObjectURL(clipUrl);
      setClipUrl(null);
    }
    setElapsedSec(0);
    setSilentPausesCount(0);
    elapsedRef.current = 0;
    pausesRef.current = 0;
    silenceMsRef.current = 0;
    inSilenceRef.current = false;

    const startElapsedClock = () => {
      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsedSec(elapsedRef.current);
      }, 1000);
    };

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicAvailable(false);
      setMicError('Browser microphone API unavailable — using Demo Pacer timer & transcript mode.');
      setRecording(true);
      startElapsedClock();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
          channelCount: 1,
        },
      });
      streamRef.current = stream;
      setMicAvailable(true);

      const mimeType =
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : undefined;
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType ?? 'audio/webm' });
        setClipBlob(blob);
        setClipUrl(URL.createObjectURL(blob));
      };
      recorderRef.current = recorder;
      recorder.start(250);

      // WebAudio volume meter & >1.5s silence counter
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        let lastFrame = performance.now();

        const tickMeter = (now: number) => {
          const dt = now - lastFrame;
          lastFrame = now;
          analyser.getByteFrequencyData(dataArray);
          const avg =
            dataArray.reduce((sum, val) => sum + val, 0) / Math.max(1, dataArray.length);
          const scaled = Math.min(100, Math.round((avg / 90) * 100));
          setVolumeLevel(scaled);

          if (scaled < 8) {
            silenceMsRef.current += dt;
            if (silenceMsRef.current > 1500 && !inSilenceRef.current) {
              inSilenceRef.current = true;
              pausesRef.current += 1;
              setSilentPausesCount(pausesRef.current);
            }
          } else {
            silenceMsRef.current = 0;
            inSilenceRef.current = false;
          }
          rafRef.current = requestAnimationFrame(tickMeter);
        };
        rafRef.current = requestAnimationFrame(tickMeter);
      }

      setRecording(true);
      startElapsedClock();
    } catch {
      setMicAvailable(false);
      setMicError(
        'Microphone permission denied or no mic connected — continuing with Demo Pacer timer & transcript mode.'
      );
      setRecording(true);
      startElapsedClock();
    }
  }, [clipUrl]);

  const stopRecording = useCallback((): RecordedClipResult => {
    setRecording(false);
    setVolumeLevel(0);
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    cleanupStreams();
    return {
      blob: clipBlob,
      objectUrl: clipUrl,
      durationSec: elapsedRef.current,
      silentPausesCount: pausesRef.current,
    };
  }, [cleanupStreams, clipBlob, clipUrl]);

  const resetClip = useCallback(() => {
    if (clipUrl) URL.revokeObjectURL(clipUrl);
    setClipUrl(null);
    setClipBlob(null);
    setElapsedSec(0);
    setSilentPausesCount(0);
    setVolumeLevel(0);
  }, [clipUrl]);

  return {
    recording,
    micAvailable,
    micError,
    volumeLevel,
    elapsedSec,
    silentPausesCount,
    clipUrl,
    clipBlob,
    startRecording,
    stopRecording,
    resetClip,
  };
}
