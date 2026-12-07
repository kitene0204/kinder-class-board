import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Flag, RotateCcw, Trash2 } from 'lucide-react';
import { soundEngine } from '../../lib/sound';

function formatElapsed(ms) {
  const totalTenths = Math.floor(ms / 100);
  const tenths = totalTenths % 10;
  const totalSec = Math.floor(totalTenths / 10);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60);
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${tenths}`;
}

export function StopwatchTool({ students }) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);
  const [lapLabel, setLapLabel] = useState('');
  const startBaseRef = useRef(0);

  useEffect(() => {
    if (!running) return undefined;
    startBaseRef.current = Date.now() - elapsedMs;
    const id = setInterval(() => {
      setElapsedMs(Date.now() - startBaseRef.current);
    }, 50);
    return () => clearInterval(id);
  }, [running]);

  const handleLap = () => {
    soundEngine.playItemPop();
    const prevTotal = laps.length > 0 ? laps[0].totalMs : 0;
    const diff = elapsedMs - prevTotal;
    const autoName = lapLabel.trim() || `${laps.length + 1}번째 기록`;
    setLaps((prev) => [
      {
        id: `lap-${Date.now()}-${prev.length}`,
        label: autoName,
        totalMs: elapsedMs,
        diffMs: diff,
      },
      ...prev,
    ]);
    setLapLabel('');
  };

  const handleReset = () => {
    setRunning(false);
    setElapsedMs(0);
    setLaps([]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div
        style={{
          background: 'linear-gradient(135deg, #eef8ff 0%, #fffbf4 100%)',
          border: '3px solid #bce2fb',
          borderRadius: 30,
          padding: '28px 44px',
          textAlign: 'center',
          minWidth: 'min(100%, 420px)',
        }}
      >
        <div className="font-heading" style={{ fontSize: '1.05rem', color: '#1b76b8', marginBottom: 6 }}>
          🏁 놀이 · 달리기 · 정리 시간 재기
        </div>
        <div className="big-clock-digits">{formatElapsed(elapsedMs)}</div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        <button
          type="button"
          className={`btn-3d ${running ? 'btn-butter' : 'btn-mint'}`}
          style={{ minWidth: 140, minHeight: 52, fontSize: '1.1rem' }}
          onClick={() => setRunning((r) => !r)}
        >
          {running ? <Pause size={20} /> : <Play size={20} />}
          <span>{running ? '일시정지' : '시작'}</span>
        </button>

        <button
          type="button"
          className="btn-3d btn-sky"
          style={{ minHeight: 52 }}
          onClick={handleLap}
          disabled={elapsedMs === 0}
        >
          <Flag size={18} />
          <span>구간 기록 (랩)</span>
        </button>

        <button type="button" className="btn-3d btn-soft" style={{ minHeight: 52 }} onClick={handleReset}>
          <RotateCcw size={18} />
          <span>초기화</span>
        </button>
      </div>

      {/* Label input for next lap */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', width: '100%', maxWidth: 520 }}>
        <input
          type="text"
          className="pastel-input"
          style={{ flex: 1, minWidth: 180 }}
          placeholder="기록 이름 (예: 사랑모둠, 1번 주자)"
          value={lapLabel}
          onChange={(e) => setLapLabel(e.target.value)}
        />
        <select
          className="pastel-select"
          style={{ width: 150 }}
          value=""
          onChange={(e) => {
            if (e.target.value) setLapLabel(e.target.value);
          }}
        >
          <option value="">원아 이름 넣기</option>
          {students.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Lap list */}
      {laps.length > 0 && (
        <div
          style={{
            width: '100%',
            maxWidth: 540,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            maxHeight: 280,
            overflowY: 'auto',
          }}
        >
          {laps.map((l, idx) => (
            <div
              key={l.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#ffffff',
                border: '2px solid #f0e2d5',
                borderRadius: 16,
                padding: '10px 16px',
                fontWeight: 700,
              }}
            >
              <span>
                🏅 #{laps.length - idx} · {l.label}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ color: '#8a7973', fontSize: '0.88rem' }}>+{formatElapsed(l.diffMs)}</span>
                <span className="font-display tabular-nums" style={{ fontSize: '1.2rem', color: '#1b76b8' }}>
                  {formatElapsed(l.totalMs)}
                </span>
                <button
                  type="button"
                  onClick={() => setLaps((prev) => prev.filter((x) => x.id !== l.id))}
                  style={{ color: '#c45a6d' }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
