import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { soundEngine } from '../../lib/sound';

export function NoiseMeterTool() {
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState('');
  const [level, setLevel] = useState(18); // 0 ~ 100
  const [sensitivity, setSensitivity] = useState(1.2);
  const [stars, setStars] = useState(0);
  const [alertBeep, setAlertBeep] = useState(true);

  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);
  const smoothRef = useRef(18);
  const lastBeepRef = useRef(0);
  const quietTicksRef = useRef(0);

  const stopMic = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicActive(false);
  };

  useEffect(() => {
    return () => stopMic();
  }, []);

  const startMic = async () => {
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = ctx;
      setMicActive(true);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i += 1) {
          sum += dataArray[i] * dataArray[i];
        }
        const rms = Math.sqrt(sum / dataArray.length);
        const scaled = Math.min(100, Math.round((rms / 95) * 100 * sensitivity));
        smoothRef.current = smoothRef.current * 0.82 + scaled * 0.18;
        const val = Math.round(smoothRef.current);
        setLevel(val);

        if (val < 42) {
          quietTicksRef.current += 1;
          if (quietTicksRef.current >= 180) {
            quietTicksRef.current = 0;
            setStars((s) => s + 1);
          }
        } else {
          quietTicksRef.current = 0;
        }

        if (val >= 78 && alertBeep && Date.now() - lastBeepRef.current > 3500) {
          lastBeepRef.current = Date.now();
          soundEngine.playGentleBell();
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch {
      setMicError('마이크 권한을 허용하거나 마이크가 연결되어 있는지 확인해 주세요. 아래 체험 슬라이더로도 테스트할 수 있어요!');
      setMicActive(false);
    }
  };

  const stage =
    level < 35
      ? {
          bg: '#EBFBF5',
          border: '#7CE0BE',
          color: '#148460',
          title: '😴 소곤소곤, 잠자는 토끼가 코 자고 있어요 (Zzz)',
          rabbitEyes: 'closed',
          barColor: '#52CBA3',
        }
      : level < 60
        ? {
            bg: '#EEF8FF',
            border: '#8FD0FA',
            color: '#1A73B2',
            title: '😊 딱 좋은 대화 목소리예요!',
            rabbitEyes: 'happy',
            barColor: '#6BC2F5',
          }
        : level < 78
          ? {
              bg: '#FFF9E2',
              border: '#FFD966',
              color: '#8F5C00',
              title: '👂 어머, 목소리가 조금씩 커지고 있어요!',
              rabbitEyes: 'alert',
              barColor: '#FFB570',
            }
          : {
              bg: '#FFEFF3',
              border: '#FF8FA3',
              color: '#C22F4E',
              title: '🤫 쉬~! 토끼가 깜짝 놀랐어요! 조용한 목소리로 말해요',
              rabbitEyes: 'shock',
              barColor: '#FF6B86',
            };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div
        style={{
          width: '100%',
          maxWidth: 680,
          background: stage.bg,
          border: `3px solid ${stage.border}`,
          borderRadius: 30,
          padding: 24,
          textAlign: 'center',
          transition: 'background-color 0.25s, border-color 0.25s',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span
            style={{
              background: '#ffffff',
              border: `2px solid ${stage.border}`,
              padding: '5px 14px',
              borderRadius: 999,
              fontWeight: 700,
              color: stage.color,
            }}
          >
            ⭐ 조용한 시간 별: {stars}개
          </span>
          <span className="font-display" style={{ fontSize: '1.5rem', color: stage.color }}>
            소음 지수 {level}
          </span>
        </div>

        {/* Cute Bunny SVG reacting to sound */}
        <svg width="150" height="140" viewBox="0 0 150 140" aria-label="소음 반응 토끼">
          {/* Ears */}
          <ellipse cx="52" cy="34" rx="13" ry="30" fill="#FFFFFF" stroke="#FFB5C5" strokeWidth="4" />
          <ellipse cx="52" cy="36" rx="6" ry="20" fill="#FFD4DF" />
          <ellipse cx="98" cy="34" rx="13" ry="30" fill="#FFFFFF" stroke="#FFB5C5" strokeWidth="4" />
          <ellipse cx="98" cy="36" rx="6" ry="20" fill="#FFD4DF" />
          {/* Head */}
          <circle cx="75" cy="86" r="44" fill="#FFFFFF" stroke="#FFB5C5" strokeWidth="4" />
          {/* Cheeks */}
          <ellipse cx="48" cy="95" rx="8" ry="5" fill="#FFA4B8" opacity="0.7" />
          <ellipse cx="102" cy="95" rx="8" ry="5" fill="#FFA4B8" opacity="0.7" />
          {/* Eyes */}
          {stage.rabbitEyes === 'closed' && (
            <>
              <path d="M52 82 Q58 88 64 82" stroke="#3D312E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M86 82 Q92 88 98 82" stroke="#3D312E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            </>
          )}
          {stage.rabbitEyes === 'happy' && (
            <>
              <circle cx="58" cy="82" r="4.5" fill="#3D312E" />
              <circle cx="92" cy="82" r="4.5" fill="#3D312E" />
            </>
          )}
          {stage.rabbitEyes === 'alert' && (
            <>
              <circle cx="58" cy="81" r="5.5" fill="#3D312E" />
              <circle cx="92" cy="81" r="5.5" fill="#3D312E" />
            </>
          )}
          {stage.rabbitEyes === 'shock' && (
            <>
              <circle cx="58" cy="81" r="7" fill="#3D312E" />
              <circle cx="56" cy="79" r="2.2" fill="#FFFFFF" />
              <circle cx="92" cy="81" r="7" fill="#3D312E" />
              <circle cx="90" cy="79" r="2.2" fill="#FFFFFF" />
            </>
          )}
          {/* Nose & Mouth */}
          <polygon points="75,90 71,86 79,86" fill="#FF8FA3" />
          {stage.rabbitEyes === 'shock' ? (
            <circle cx="75" cy="100" r="6" fill="#FF758F" />
          ) : (
            <path d="M68 96 Q75 102 82 96" stroke="#3D312E" strokeWidth="3" strokeLinecap="round" fill="none" />
          )}
        </svg>

        <div className="font-display" style={{ fontSize: '1.35rem', color: stage.color, marginBottom: 14 }}>
          {stage.title}
        </div>

        {/* Progress Meter */}
        <div
          style={{
            width: '100%',
            height: 26,
            background: '#FFFFFF',
            border: '2px solid #EBDCD0',
            borderRadius: 999,
            overflow: 'hidden',
            padding: 3,
          }}
        >
          <div
            style={{
              width: `${level}%`,
              height: '100%',
              borderRadius: 999,
              background: stage.barColor,
              transition: 'width 0.08s linear, background-color 0.2s ease',
            }}
          />
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', alignItems: 'center' }}>
        <button
          type="button"
          className={`btn-3d ${micActive ? 'btn-peach' : 'btn-mint'}`}
          style={{ minHeight: 50 }}
          onClick={micActive ? stopMic : startMic}
        >
          {micActive ? <MicOff size={18} /> : <Mic size={18} />}
          <span>{micActive ? '마이크 측정 멈추기' : '실시간 마이크 측정 시작'}</span>
        </button>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, cursor: 'pointer' }}>
          <input type="checkbox" checked={alertBeep} onChange={(e) => setAlertBeep(e.target.checked)} />
          <Volume2 size={16} />
          <span>커지면 종소리 알림</span>
        </label>
      </div>

      {micError && (
        <div style={{ color: '#c43b59', fontWeight: 700, fontSize: '0.92rem', textAlign: 'center' }}>
          {micError}
        </div>
      )}

      {/* Sensitivity & Simulation Slider */}
      <div
        className="pastel-panel"
        style={{
          width: '100%',
          maxWidth: 680,
          padding: 16,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: 14,
        }}
      >
        <div>
          <label style={{ display: 'block', fontWeight: 700, fontSize: '0.9rem', marginBottom: 4 }}>
            🎛️ 마이크 민감도 ({sensitivity.toFixed(1)}x)
          </label>
          <input
            type="range"
            min="0.5"
            max="2.5"
            step="0.1"
            value={sensitivity}
            onChange={(e) => setSensitivity(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontWeight: 700, fontSize: '0.9rem', marginBottom: 4 }}>
            🧪 체험용 소음 시뮬레이션 ({level})
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={level}
            disabled={micActive}
            onChange={(e) => setLevel(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>
      </div>
    </div>
  );
}
