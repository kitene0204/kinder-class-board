import React, { useState } from 'react';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { AnimalAvatar } from './Avatars';
import { callName, givenName } from '../lib/josa';

export function KidsTouchBoard({
  className,
  students,
  checklistItems,
  dayRecord,
  hideSensitive,
  onToggleHideSensitive,
  onTogglePresent,
  onToggleItem,
  onOpenStudent,
}) {
  const [poppingId, setPoppingId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const presentCount = students.filter((s) => dayRecord[s.id]?.present).length;
  const totalCount = students.length || 1;
  const pct = Math.round((presentCount / totalCount) * 100);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 2400);
  };

  const handleTapName = (student) => {
    const wasPresent = Boolean(dayRecord[student.id]?.present);
    onTogglePresent(student.id);
    if (!wasPresent) {
      setPoppingId(student.id);
      setTimeout(() => setPoppingId((cur) => (cur === student.id ? null : cur)), 650);
      showToast(`🌟 ${callName(givenName(student.name))} 안녕! 오늘도 반가워요!`);
    }
  };

  const handleTapItem = (student, item) => {
    const wasChecked = Boolean(dayRecord[student.id]?.items?.[item.id]);
    onToggleItem(student.id, item.id);
    if (!wasChecked) {
      showToast(`🎒 ${givenName(student.name)}의 ${item.emoji} ${item.label} 척척 챙겼어요!`);
    }
  };

  return (
    <section aria-label="전자칠판 아이 터치 출석 보드">
      <div className="kids-hero">
        <div>
          <h1 className="kids-hero-title">
            🌞 안녕, {className} 친구들! 내 이름을 꾹~ 눌러보아요
          </h1>
          <p className="kids-hero-sub">
            등원 도장을 찍고, 오늘 내가 챙겨온 물건 그림도 톡톡 눌러볼까요?
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', flex: '1 1 320px', justifyContent: 'flex-end' }}>
          <div className="rainbow-progress-wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
              <span className="font-heading" style={{ fontSize: '1.05rem' }}>
                🌈 오늘 등원한 친구
              </span>
              <span className="font-display" style={{ fontSize: '1.25rem', color: '#e25c79' }}>
                {presentCount} / {students.length}명 ({pct}%)
              </span>
            </div>
            <div className="rainbow-track">
              <div className="rainbow-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleHideSensitive}
            title="아이들 화면에서 투약·민감 특이사항 숨기기/보이기"
          >
            {hideSensitive ? <EyeOff size={17} /> : <Eye size={17} />}
            <span>{hideSensitive ? '투약·메모 숨김 중' : '교사 메모 표시 중'}</span>
          </button>
        </div>
      </div>

      <div className="kids-grid">
        {students.map((student) => {
          const rec = dayRecord[student.id] || { present: false, items: {}, medicine: {} };
          const isPresent = Boolean(rec.present);
          const isPopping = poppingId === student.id;
          const checkedCount = checklistItems.filter((it) => rec.items?.[it.id]).length;
          const hasMed = Boolean(rec.medicine?.needed);
          const medDone = Boolean(rec.medicine?.given);

          return (
            <article
              key={student.id}
              className={`kid-touch-card ${isPresent ? 'present' : ''} ${isPopping ? 'popping' : ''}`}
            >
              {isPopping && <span className="sparkle-burst">✨🌟💖</span>}

              {/* 번호 + 교사용 빠른 열기(민감정보 숨김이 꺼졌을 때만 배지 노출) */}
              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.82rem',
                  color: '#8f7d76',
                  fontWeight: 700,
                }}
              >
                <span
                  style={{
                    background: '#faf3eb',
                    padding: '3px 10px',
                    borderRadius: 999,
                    border: '1.5px solid #eedfce',
                  }}
                >
                  {student.number}번
                </span>

                {!hideSensitive && hasMed ? (
                  <button
                    type="button"
                    onClick={() => onOpenStudent(student.id)}
                    style={{
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: medDone ? '#E8FBF4' : '#FFE8EE',
                      color: medDone ? '#148460' : '#C93456',
                      border: `1.5px solid ${medDone ? '#8ee0c4' : '#ffadc0'}`,
                      fontWeight: 700,
                    }}
                  >
                    {medDone ? '💊 복용완료' : '💊 투약필요'}
                  </button>
                ) : (
                  <span style={{ fontSize: '0.8rem', color: '#a5948d' }}>
                    준비물 {checkedCount}/{checklistItems.length}
                  </span>
                )}
              </div>

              {/* 전자칠판 큰 터치 영역: 이름 + 동물 아바타 */}
              <button
                type="button"
                className="kid-main-tap"
                onClick={() => handleTapName(student)}
                aria-pressed={isPresent}
              >
                <AnimalAvatar avatarId={student.avatarId} size={86} showCheck={isPresent} />
                <div className="kid-name-big">{student.name}</div>
                <span className={`kid-status-pill ${isPresent ? 'here' : ''}`}>
                  {isPresent ? `🌟 왔어요! (${rec.checkedInAt || '등원'})` : '👆 눌러서 등원하기'}
                </span>
              </button>

              {/* 아이가 직접 가져온 물건 터치 칩 */}
              <div className="kid-items-grid">
                {checklistItems.map((item) => {
                  const isChecked = Boolean(rec.items?.[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`kid-item-chip ${isChecked ? 'checked' : ''}`}
                      onClick={() => handleTapItem(student, item)}
                      aria-pressed={isChecked}
                    >
                      <span>{item.emoji}</span>
                      <span>{item.label}</span>
                      {isChecked && <span>⭐</span>}
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      {students.length === 0 && (
        <div className="pastel-panel" style={{ textAlign: 'center', padding: 48 }}>
          <Sparkles size={36} color="#ffb570" />
          <p className="font-heading" style={{ fontSize: '1.25rem', marginTop: 10 }}>
            아직 등록된 친구가 없어요. 상단의 ‘반·동기화 설정’에서 우리 반 명단을 추가해 주세요!
          </p>
        </div>
      )}

      {toastMsg && <div className="toast-banner">{toastMsg}</div>}
    </section>
  );
}
