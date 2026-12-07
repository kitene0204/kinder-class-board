import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Plus, Minus } from 'lucide-react';
import { soundEngine } from '../../lib/sound';

const PRESETS = [
  { label: '🧼 손씻기 1분', sec: 60 },
  { label: '💧 물마시기 3분', sec: 180 },
  { label: '🧹 정리정돈 5분', sec: 300 },
  { label: '🎨 자유놀이 10분', sec: 600 },
  { label: '🍎 간식시간 15분', sec: 900 },
];

export function TimerTool() {
  const [totalSec, setTotalSec] = useState(300);
  const [leftSec, setLeftSec] = useState(300);
  const [running, setRunning] = useState(false);
  const [doneBanner, setDoneBanner] = useState(false);
  const [customMin, setCustomMin] = useState('5');
  const endAtRef = useRef(null);

  useEffect(() => {
    if (!running) return undefined;
    endAtRef.current = Date.now() + leftSec * 1000;
    const id = setInterval(() => {
      const rem = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setLeftSec(rem);
      if (rem <= 0) {
        clearInterval(id);
        setRunning(false);
        setDoneBanner(true);
        soundEngine.playTimerDone();
      }
    }, 200);
    return () => clearInterval(id);
  }, [running]);

  const applySeconds = (sec) => {
    const clamped = Math.max(10, Math.min(3600, sec));
    setRunning(false);
    setDoneBanner(false);
    setTotalSec(clamped);
    setLeftSec(clamped);
  };

  const adjustLeft = (delta) => {
    setDoneBanner(false);
    setLeftSec((prev) => {
      const next = Math.max(0, Math.min(3600, prev + delta));
      if (!running && next > totalSec) setTotalSec(next);
      if (running && endAtRef.current) {
        endAtRef.current = Date.now() + next * 1000;
      }
      return next;
    });
  };

  const mm = String(Math.floor(leftSec / 60)).padStart(2, '0');
  const ss = String(leftSec % 60).padStart(2, '0');
  const ratio = totalSec > 0 ? leftSec / totalSec : 0;

  const radius = 122;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const ringColor = ratio > 0.45 ? '#52CBA3' : ratio > 0.2 ? '#FFB570' : '#FF758F';
  const mascotFace = doneBanner
    ? { emoji: '🎉', text: '시간이 다 되었어요! 멋져요!' }
    : ratio > 0.45
      ? { emoji: '🌞', text: running ? '차근차근 잘하고 있어요!' : '준비되면 시작을 눌러주세요!' }
      : ratio > 0.2
        ? { emoji: '🐥', text: '조금만 더 힘내요! 마무리를 준비해요!' }
        : { emoji: '⏰', text: '마무리할 시간이에요~!' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      {/* Presets */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`icon-btn ${totalSec === p.sec && !running ? 'active' : ''}`}
            onClick={() => applySeconds(p.sec)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Circular Gauge */}
      <div style={{ position: 'relative', width: 290, height: 290, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="290" height="290" viewBox="0 0 290 290" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="145" cy="145" r={radius} fill="#FFFDF9" stroke="#F2E4D5" strokeWidth="20" />
          <circle
            cx="145"
            cy="145"
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth="20"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.25s linear, stroke 0.35s ease' }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
          }}
        >
          <span style={{ fontSize: '2.5rem', lineHeight: 1 }}>{mascotFace.emoji}</span>
          <div className="big-clock-digits" style={{ fontSize: '3.8rem', color: ringColor === '#FF758F' ? '#D63D5C' : '#3D312E' }}>
            {mm}:{ss}
          </div>
        </div>
      </div>

      <div
        className="font-hand"
        style={{
          fontSize: '1.4rem',
          padding: '8px 20px',
          borderRadius: 999,
          background: doneBanner ? '#FFEBF0' : '#FFF8E6',
          border: `2px solid ${doneBanner ? '#FF9EB1' : '#FFE08A'}`,
          color: doneBanner ? '#C43250' : '#734F00',
        }}
      >
        {mascotFace.text}
      </div>

      {/* Main Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        <button
          type="button"
          className={`btn-3d ${running ? 'btn-butter' : 'btn-mint'}`}
          style={{ minWidth: 150, minHeight: 54, fontSize: '1.15rem' }}
          onClick={() => {
            if (leftSec === 0) setLeftSec(totalSec);
            setDoneBanner(false);
            setRunning((r) => !r);
          }}
        >
          {running ? <Pause size={20} /> : <Play size={20} />}
          <span>{running ? '잠깐 멈춤' : '시작하기'}</span>
        </button>

        <button
          type="button"
          className="btn-3d btn-soft"
          style={{ minHeight: 54 }}
          onClick={() => applySeconds(totalSec)}
        >
          <RotateCcw size={18} />
          <span>다시 맞추기</span>
        </button>
      </div>

      {/* Quick Adjust & Custom Minutes */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
        <button type="button" className="icon-btn" onClick={() => adjustLeft(-60)}>
          <Minus size={15} /> 1분
        </button>
        <button type="button" className="icon-btn" onClick={() => adjustLeft(-10)}>
          <Minus size={15} /> 10초
        </button>
        <button type="button" className="icon-btn" onClick={() => adjustLeft(10)}>
          <Plus size={15} /> 10초
        </button>
        <button type="button" className="icon-btn" onClick={() => adjustLeft(60)}>
          <Plus size={15} /> 1분
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const m = Number(customMin);
            if (!Number.isNaN(m) && m > 0) applySeconds(Math.round(m * 60));
          }}
          style={{ display: 'inline-flex', gap: 6, alignItems: 'center', marginLeft: 6 }}
        >
          <input
            type="number"
            min="1"
            max="60"
            className="pastel-input"
            style={{ width: 72, textAlign: 'center' }}
            value={customMin}
            onChange={(e) => setCustomMin(e.target.value)}
            aria-label="분 입력"
          />
          <button type="submit" className="btn-3d btn-sky" style={{ minHeight: 40, padding: '6px 14px' }}>
            분 설정
          </button>
        </form>
      </div>
    </div>
  );
}
