import React, { useState } from 'react';
import { Copy, Check, Sparkles, BookmarkPlus, Trash2, RefreshCw } from 'lucide-react';
import {
  HICLASS_TOPICS,
  HICLASS_TRAITS,
  HICLASS_ACTIONS_QUICK,
  generateHiClassDrafts,
} from '../lib/hiclassGenerator';
import { AnimalAvatar } from './Avatars';

export function HiClassStudio({
  className,
  students,
  history,
  onSaveToHistory,
  onDeleteHistory,
}) {
  const [topic, setTopic] = useState('블록·구성놀이');
  const [selectedIds, setSelectedIds] = useState(students[0] ? [students[0].id] : []);
  const [selectedTraits, setSelectedTraits] = useState(['눈을 반짝이며 집중하는']);
  const [customTrait, setCustomTrait] = useState('');
  const [actionText, setActionText] = useState(HICLASS_ACTIONS_QUICK[0]);
  const [tone, setTone] = useState('warm');
  const [length, setLength] = useState('medium');
  const [includeClosing, setIncludeClosing] = useState(true);
  const [includeHashtags, setIncludeHashtags] = useState(true);

  const [drafts, setDrafts] = useState(() =>
    generateHiClassDrafts({
      className,
      topic: '블록·구성놀이',
      studentNames: students[0] ? [students[0].name] : [],
      traits: ['눈을 반짝이며 집중하는'],
      actionText: HICLASS_ACTIONS_QUICK[0],
    })
  );
  const [copiedId, setCopiedId] = useState('');

  const selectedStudents = students.filter((s) => selectedIds.includes(s.id));

  const toggleStudent = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleTrait = (t) => {
    setSelectedTraits((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const handleGenerate = () => {
    const next = generateHiClassDrafts({
      className,
      topic: topic.trim() || '오늘의 활동',
      studentNames: selectedStudents.map((s) => s.name),
      traits: selectedTraits,
      customTrait,
      actionText,
      tone,
      length,
      includeClosing,
      includeHashtags,
    });
    setDrafts(next);
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((cur) => (cur === id ? '' : cur)), 1800);
  };

  const handleEditDraft = (id, text) => {
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, text } : d)));
  };

  return (
    <section aria-label="하이클래스 활동 멘트 스튜디오" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="pastel-panel" style={{ background: 'linear-gradient(135deg, #f5f0ff 0%, #fff7fb 100%)' }}>
        <h2 className="font-display" style={{ margin: 0, fontSize: '1.6rem' }}>
          📸 하이클래스 · 키즈노트 활동 사진 멘트 스튜디오
        </h2>
        <p style={{ margin: '5px 0 0', color: '#6b5e70' }}>
          활동 주제, 아이 이름(자동 조사 맞춤 적용!), 아이 특징, 했던 행동을 선택하면 바로 복사해 올릴 수 있는 멘트 3가지를 만들어 드려요.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 18, alignItems: 'start' }}>
        {/* Left: Form Inputs */}
        <div className="pastel-panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* 1. Topic */}
          <div>
            <div className="font-heading" style={{ fontSize: '1.05rem', marginBottom: 8 }}>
              1️⃣ 활동 주제
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {HICLASS_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip-toggle ${topic === t ? 'on' : ''}`}
                  onClick={() => setTopic(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="pastel-input"
              placeholder="직접 입력 (예: 가을 낙엽 왕관 만들기)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          {/* 2. Students */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="font-heading" style={{ fontSize: '1.05rem' }}>
                2️⃣ 사진 속 주인공 ({selectedStudents.length}명 선택)
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  style={{ fontSize: '0.82rem', fontWeight: 700, color: '#5b37b5' }}
                  onClick={() => setSelectedIds(students.map((s) => s.id))}
                >
                  전체 선택
                </button>
                <button
                  type="button"
                  style={{ fontSize: '0.82rem', fontWeight: 700, color: '#8a7973' }}
                  onClick={() => setSelectedIds([])}
                >
                  비우기
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {students.map((s) => {
                const active = selectedIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleStudent(s.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 11px',
                      borderRadius: 999,
                      border: `2px solid ${active ? '#a582f7' : '#eadcd0'}`,
                      background: active ? '#f3edff' : '#ffffff',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                    }}
                  >
                    <AnimalAvatar avatarId={s.avatarId} size={24} />
                    <span>{s.name}</span>
                  </button>
                );
              })}
            </div>

            {selectedStudents.some((s) => s.pinnedNote) && (
              <div className="postit-note" style={{ marginTop: 10, fontSize: '1.02rem' }}>
                <strong>💡 선택한 아이 참고 특이사항:</strong>
                {selectedStudents
                  .filter((s) => s.pinnedNote)
                  .map((s) => (
                    <div key={s.id}>
                      · {s.name}: {s.pinnedNote}
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* 3. Traits */}
          <div>
            <div className="font-heading" style={{ fontSize: '1.05rem', marginBottom: 8 }}>
              3️⃣ 아이의 특징 · 모습
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {HICLASS_TRAITS.map((tr) => (
                <button
                  key={tr}
                  type="button"
                  className={`chip-toggle ${selectedTraits.includes(tr) ? 'on' : ''}`}
                  onClick={() => toggleTrait(tr)}
                >
                  {tr}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="pastel-input"
              placeholder="추가 특징 직접 입력 (예: 손끝이 야무지고 친구를 잘 배려하는)"
              value={customTrait}
              onChange={(e) => setCustomTrait(e.target.value)}
            />
          </div>

          {/* 4. Actions */}
          <div>
            <div className="font-heading" style={{ fontSize: '1.05rem', marginBottom: 8 }}>
              4️⃣ 사진 속에서 했던 행동
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {HICLASS_ACTIONS_QUICK.map((act, i) => (
                <button
                  key={act}
                  type="button"
                  className={`chip-toggle ${actionText === act ? 'on' : ''}`}
                  onClick={() => setActionText(act)}
                >
                  빠른문구 {i + 1}
                </button>
              ))}
            </div>
            <textarea
              className="pastel-textarea"
              rows={3}
              placeholder="아이가 실제로 한 행동이나 말한 대사를 적어주세요!"
              value={actionText}
              onChange={(e) => setActionText(e.target.value)}
            />
          </div>

          {/* 5. Style options */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>문체 선택</label>
              <select className="pastel-select" value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="warm">🌼 따뜻한 담임쌤 말투</option>
                <option value="bubbly">🎈 발랄한 감성 말투</option>
                <option value="observe">🌱 차분한 관찰기록형</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>글 길이</label>
              <select className="pastel-select" value={length} onChange={(e) => setLength(e.target.value)}>
                <option value="short">짧고 간결하게</option>
                <option value="medium">적당한 길이 (추천)</option>
                <option value="rich">풍성하고 자세하게</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, cursor: 'pointer' }}>
              <input type="checkbox" checked={includeClosing} onChange={(e) => setIncludeClosing(e.target.checked)} />
              <span>가정 연계 마무리 인사 포함</span>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, cursor: 'pointer' }}>
              <input type="checkbox" checked={includeHashtags} onChange={(e) => setIncludeHashtags(e.target.checked)} />
              <span>#해시태그 자동 포함</span>
            </label>
          </div>

          <button type="button" className="btn-3d btn-lavender" style={{ width: '100%', minHeight: 52 }} onClick={handleGenerate}>
            <Sparkles size={19} />
            <span>하이클래스 멘트 3가지 생성하기</span>
          </button>
        </div>

        {/* Right: Generated Drafts & Saved History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="pastel-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="font-heading" style={{ margin: 0, fontSize: '1.2rem' }}>
                ✨ 생성된 멘트 시안 (직접 다듬어 바로 복사!)
              </h3>
              <button type="button" className="icon-btn" onClick={handleGenerate}>
                <RefreshCw size={15} />
                <span>다시 조합</span>
              </button>
            </div>

            {drafts.map((d) => (
              <div
                key={d.id}
                style={{
                  background: '#fcfaff',
                  border: '2px solid #dfd3fb',
                  borderRadius: 20,
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="font-heading" style={{ color: '#5b37b5', fontSize: '0.98rem' }}>
                    {d.label}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() =>
                        onSaveToHistory({
                          topic,
                          studentNames: selectedStudents.map((s) => s.name),
                          tone,
                          text: d.text,
                        })
                      }
                    >
                      <BookmarkPlus size={15} />
                      <span>보관</span>
                    </button>
                    <button
                      type="button"
                      className={`btn-3d ${copiedId === d.id ? 'btn-mint' : 'btn-lavender'}`}
                      style={{ minHeight: 38, padding: '6px 14px', fontSize: '0.88rem' }}
                      onClick={() => handleCopy(d.id, d.text)}
                    >
                      {copiedId === d.id ? <Check size={15} /> : <Copy size={15} />}
                      <span>{copiedId === d.id ? '복사 완료!' : '복사하기'}</span>
                    </button>
                  </div>
                </div>

                <textarea
                  className="pastel-textarea"
                  rows={4}
                  style={{ fontFamily: 'var(--font-hand)', fontSize: '1.2rem', lineHeight: 1.55 }}
                  value={d.text}
                  onChange={(e) => handleEditDraft(d.id, e.target.value)}
                />
              </div>
            ))}
          </div>

          {/* Saved History */}
          <div className="pastel-panel">
            <h3 className="font-heading" style={{ marginTop: 0, marginBottom: 12, fontSize: '1.12rem' }}>
              📚 저장된 하이클래스 멘트 보관함 ({history.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 340, overflowY: 'auto' }}>
              {history.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: '#fffdf9',
                    border: '2px solid #f0e2d5',
                    borderRadius: 16,
                    padding: 12,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#7a6b66' }}>
                      [{item.topic}] {item.studentNames?.join(', ') || '우리 반'} · {item.createdAt}
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ minHeight: 32, padding: '4px 10px', fontSize: '0.82rem' }}
                        onClick={() => handleCopy(item.id, item.text)}
                      >
                        {copiedId === item.id ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copiedId === item.id ? '복사됨' : '복사'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteHistory(item.id)}
                        style={{ color: '#c45a6d' }}
                        title="삭제"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-hand)', fontSize: '1.12rem' }}>
                    {item.text}
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <div style={{ textAlign: 'center', color: '#9c8b84', padding: 18 }}>
                  마음에 드는 멘트의 ‘보관’ 버튼을 누르면 여기에 저장돼요.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
