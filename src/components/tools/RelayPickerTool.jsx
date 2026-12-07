import React, { useEffect, useRef, useState } from 'react';
import { Shuffle, RotateCcw, Users, Sparkles } from 'lucide-react';
import { AnimalAvatar } from '../Avatars';
import { soundEngine } from '../../lib/sound';

export function RelayPickerTool({ students, dayRecord }) {
  const [mode, setMode] = useState('relay'); // 'relay' | 'multi' | 'groups'
  const [onlyPresent, setOnlyPresent] = useState(false);
  const [pickedIds, setPickedIds] = useState([]);
  const [multiCount, setMultiCount] = useState(2);
  const [groupCount, setGroupCount] = useState(3);

  const [rolling, setRolling] = useState(false);
  const [previewStudent, setPreviewStudent] = useState(null);
  const [winners, setWinners] = useState([]);
  const [groups, setGroups] = useState([]);
  const timerRef = useRef(null);

  const poolAll = onlyPresent
    ? students.filter((s) => dayRecord[s.id]?.present)
    : students;
  const remainingPool = poolAll.filter((s) => !pickedIds.includes(s.id));

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const pickRandomStudents = (count) => {
    if (rolling) return;
    const source = mode === 'relay' ? remainingPool : poolAll;
    if (source.length === 0) return;

    setRolling(true);
    setGroups([]);
    let step = 0;
    const totalSteps = 16;

    timerRef.current = setInterval(() => {
      step += 1;
      const rnd = source[Math.floor(Math.random() * source.length)];
      setPreviewStudent(rnd);
      soundEngine.playTick(step);

      if (step >= totalSteps) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        const shuffled = [...source].sort(() => Math.random() - 0.5);
        const chosen = shuffled.slice(0, Math.min(count, shuffled.length));
        setPreviewStudent(chosen[0]);
        setWinners(chosen);
        if (mode === 'relay') {
          setPickedIds((prev) => [...prev, ...chosen.map((c) => c.id)]);
        }
        setRolling(false);
        soundEngine.playFanfare();
      }
    }, 75);
  };

  const makeGroups = () => {
    if (poolAll.length === 0) return;
    const shuffled = [...poolAll].sort(() => Math.random() - 0.5);
    const k = Math.max(2, Math.min(groupCount, shuffled.length));
    const result = Array.from({ length: k }, (_, i) => ({
      name: `${i + 1}모둠`,
      members: [],
    }));
    shuffled.forEach((st, idx) => {
      result[idx % k].members.push(st);
    });
    setWinners([]);
    setGroups(result);
    soundEngine.playFanfare();
  };

  const resetRelay = () => {
    setPickedIds([]);
    setWinners([]);
    setPreviewStudent(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Mode & Options */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className={`icon-btn ${mode === 'relay' ? 'active' : ''}`}
            onClick={() => {
              setMode('relay');
              setGroups([]);
            }}
          >
            🎈 릴레이 순서 뽑기 (중복 X)
          </button>
          <button
            type="button"
            className={`icon-btn ${mode === 'multi' ? 'active' : ''}`}
            onClick={() => {
              setMode('multi');
              setGroups([]);
            }}
          >
            🌟 오늘의 도우미 뽑기
          </button>
          <button
            type="button"
            className={`icon-btn ${mode === 'groups' ? 'active' : ''}`}
            onClick={() => setMode('groups')}
          >
            <Users size={16} />
            <span>모둠 자동 나누기</span>
          </button>
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={onlyPresent}
            onChange={(e) => {
              setOnlyPresent(e.target.checked);
              resetRelay();
            }}
          />
          <span>오늘 등원한 친구만 ({students.filter((s) => dayRecord[s.id]?.present).length}명)</span>
        </label>
      </div>

      {/* Center Stage */}
      {mode !== 'groups' ? (
        <div
          style={{
            background: 'linear-gradient(135deg, #fff3f6 0%, #fffbe8 50%, #eef9ff 100%)',
            border: '3px solid #ffd5df',
            borderRadius: 28,
            padding: '28px 20px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          {rolling && previewStudent ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <AnimalAvatar avatarId={previewStudent.avatarId} size={96} />
              <div className="font-display" style={{ fontSize: '2.5rem', color: '#e25c79' }}>
                {previewStudent.name}
              </div>
              <div className="font-fun" style={{ color: '#8a6f67' }}>
                두근두근 누가 뽑힐까요~? 🥁
              </div>
            </div>
          ) : winners.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <div className="font-fun" style={{ fontSize: '1.2rem', color: '#e25c79' }}>
                🎉 당첨을 축하해요! 🎉
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}>
                {winners.map((w) => (
                  <div
                    key={w.id}
                    style={{
                      background: '#ffffff',
                      border: '3px solid #ffb570',
                      borderRadius: 24,
                      padding: '16px 26px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 8,
                      boxShadow: '0 8px 0 #ffd8b3',
                    }}
                  >
                    <AnimalAvatar avatarId={w.avatarId} size={88} showCheck />
                    <div className="font-display" style={{ fontSize: '2.1rem' }}>
                      {w.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ padding: 14 }}>
              <Sparkles size={40} color="#ff8fa3" />
              <div className="font-display" style={{ fontSize: '1.7rem', marginTop: 8 }}>
                {mode === 'relay'
                  ? `남은 친구 ${remainingPool.length}명 중에서 다음 차례 뽑기!`
                  : '우리 반 반짝반짝 도우미를 뽑아보아요!'}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'center' }}>
            {mode === 'multi' && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#fff', padding: '6px 12px', borderRadius: 14, border: '2px solid #eedfce' }}>
                <span style={{ fontWeight: 700 }}>인원:</span>
                {[2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`chip-toggle ${multiCount === n ? 'on' : ''}`}
                    onClick={() => setMultiCount(n)}
                  >
                    {n}명
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              className="btn-3d btn-peach"
              style={{ minHeight: 54, minWidth: 200, fontSize: '1.18rem' }}
              disabled={rolling || (mode === 'relay' ? remainingPool.length === 0 : poolAll.length === 0)}
              onClick={() => pickRandomStudents(mode === 'relay' ? 1 : multiCount)}
            >
              <Shuffle size={20} />
              <span>
                {mode === 'relay'
                  ? remainingPool.length === 0
                    ? '모두 뽑았어요!'
                    : '다음 친구 뽑기!'
                  : `${multiCount}명 뽑기!`}
              </span>
            </button>

            {mode === 'relay' && (
              <button type="button" className="btn-3d btn-soft" style={{ minHeight: 54 }} onClick={resetRelay}>
                <RotateCcw size={18} />
                <span>순서 처음부터</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          style={{
            background: '#faf7ff',
            border: '3px solid #dfd3fb',
            borderRadius: 28,
            padding: 22,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="font-heading" style={{ fontSize: '1.1rem' }}>모둠 수:</span>
              {[2, 3, 4, 5].map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`chip-toggle ${groupCount === k ? 'on' : ''}`}
                  onClick={() => setGroupCount(k)}
                >
                  {k}모둠
                </button>
              ))}
            </div>
            <button type="button" className="btn-3d btn-lavender" onClick={makeGroups}>
              <Shuffle size={18} />
              <span>모둠 섞어서 나누기</span>
            </button>
          </div>

          {groups.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
              {groups.map((g, idx) => (
                <div
                  key={g.name}
                  style={{
                    background: '#ffffff',
                    border: '2.5px solid #d8c7fc',
                    borderRadius: 22,
                    padding: 14,
                  }}
                >
                  <div className="font-display" style={{ fontSize: '1.25rem', color: '#5b37b5', marginBottom: 8 }}>
                    {['🍓', '🍋', '🫐', '🍈', '🍑'][idx % 5]} {g.name} ({g.members.length}명)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {g.members.map((m) => (
                      <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                        <AnimalAvatar avatarId={m.avatarId} size={28} />
                        <span>{m.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Relay History */}
      {mode === 'relay' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
          <div style={{ background: '#f4fdf9', border: '2px solid #b6ead7', borderRadius: 20, padding: 14 }}>
            <div className="font-heading" style={{ marginBottom: 8, color: '#14825f' }}>
              ✅ 뽑힌 순서 ({pickedIds.length}명)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {pickedIds.map((id, idx) => {
                const st = students.find((s) => s.id === id);
                if (!st) return null;
                return (
                  <span
                    key={id}
                    style={{
                      background: '#ffffff',
                      border: '1.5px solid #8de0c4',
                      borderRadius: 999,
                      padding: '4px 11px',
                      fontWeight: 700,
                      fontSize: '0.88rem',
                    }}
                  >
                    {idx + 1}. {st.name}
                  </span>
                );
              })}
              {pickedIds.length === 0 && <span style={{ color: '#7a8f87' }}>아직 뽑힌 친구가 없어요.</span>}
            </div>
          </div>

          <div style={{ background: '#fffaf2', border: '2px solid #f2e0ca', borderRadius: 20, padding: 14 }}>
            <div className="font-heading" style={{ marginBottom: 8, color: '#8f5f1e' }}>
              ⏳ 아직 대기 중인 친구 ({remainingPool.length}명)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {remainingPool.map((st) => (
                <span
                  key={st.id}
                  style={{
                    background: '#ffffff',
                    border: '1.5px solid #ead4b8',
                    borderRadius: 999,
                    padding: '4px 11px',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                  }}
                >
                  {st.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
