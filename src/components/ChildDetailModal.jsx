import React, { useState } from 'react';
import { X, Plus, Trash2, Pill, StickyNote, AlertTriangle } from 'lucide-react';
import { AVATAR_OPTIONS, MED_TIME_SLOTS, NOTE_TAGS, PICKUP_OPTIONS, createEmptyMed } from '../data/defaults';
import { AnimalAvatar } from './Avatars';

export function ChildDetailModal({
  student,
  dayRec,
  selectedDate,
  initialSection = 'notes',
  onClose,
  onUpdateStudent,
  onUpdateMed,
  onDeleteStudent,
}) {
  const [section, setSection] = useState(initialSection);
  const [name, setName] = useState(student.name);
  const [avatarId, setAvatarId] = useState(student.avatarId);
  const [pickup, setPickup] = useState(student.pickup);
  const [allergyInput, setAllergyInput] = useState((student.allergies || []).join(', '));
  const [traitsInput, setTraitsInput] = useState((student.traits || []).join(', '));
  const [pinnedNote, setPinnedNote] = useState(student.pinnedNote || '');

  const [noteTag, setNoteTag] = useState(NOTE_TAGS[0]);
  const [noteText, setNoteText] = useState('');

  const med = dayRec?.medicine || createEmptyMed();
  const [medNeeded, setMedNeeded] = useState(Boolean(med.needed));
  const [medSlot, setMedSlot] = useState(med.timeSlot || '점심 식후');
  const [medName, setMedName] = useState(med.medicineName || '');
  const [medMemo, setMedMemo] = useState(med.dosageMemo || '');
  const [medForm, setMedForm] = useState(Boolean(med.hasForm));

  const saveProfile = () => {
    const parsedAllergies = allergyInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedTraits = traitsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onUpdateStudent(student.id, {
      name: name.trim() || student.name,
      avatarId,
      pickup,
      allergies: parsedAllergies,
      traits: parsedTraits,
      pinnedNote: pinnedNote.trim(),
    });
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newNote = {
      id: `note-${Date.now()}`,
      date: selectedDate,
      tag: noteTag,
      content: noteText.trim(),
      createdAt: hhmm,
    };
    onUpdateStudent(student.id, {
      notes: [newNote, ...(student.notes || [])],
    });
    setNoteText('');
  };

  const handleDeleteNote = (noteId) => {
    onUpdateStudent(student.id, {
      notes: (student.notes || []).filter((n) => n.id !== noteId),
    });
  };

  const handleSaveMed = (e) => {
    e.preventDefault();
    onUpdateMed(student.id, {
      needed: medNeeded,
      timeSlot: medSlot,
      medicineName: medName.trim(),
      dosageMemo: medMemo.trim(),
      hasForm: medForm,
      given: medNeeded ? Boolean(med.given) : false,
      givenAt: medNeeded ? med.givenAt : null,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <AnimalAvatar avatarId={avatarId} size={60} showCheck={dayRec?.present} />
            <div>
              <h2 className="font-display" style={{ margin: 0, fontSize: '1.5rem' }}>
                {student.number}번 {student.name} 상세·특이사항
              </h2>
              <div style={{ fontSize: '0.88rem', color: '#7a6b66' }}>
                {pickup}
                {student.allergies?.length > 0 && ` · ⚠️ 알레르기: ${student.allergies.join(', ')}`}
              </div>
            </div>
          </div>

          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        {/* Section Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          <button
            type="button"
            className={`icon-btn ${section === 'notes' ? 'active' : ''}`}
            onClick={() => setSection('notes')}
          >
            <StickyNote size={16} />
            <span>특이사항 &amp; 관찰 메모</span>
          </button>
          <button
            type="button"
            className={`icon-btn ${section === 'med' ? 'active' : ''}`}
            onClick={() => setSection('med')}
          >
            <Pill size={16} />
            <span>오늘 투약 설정</span>
          </button>
          <button
            type="button"
            className={`icon-btn ${section === 'profile' ? 'active' : ''}`}
            onClick={() => setSection('profile')}
          >
            <span>🪪 기본정보·알레르기·아바타</span>
          </button>
        </div>

        {/* Section 1: Notes */}
        {section === 'notes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="postit-note">
              <div style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', marginBottom: 6 }}>
                📌 상단 고정 특이사항 (항상 카드에 표시)
              </div>
              <textarea
                className="pastel-textarea"
                rows={2}
                style={{ background: '#fffef5', fontFamily: 'var(--font-hand)', fontSize: '1.18rem' }}
                placeholder="예: 우유 알레르기 있음 / 낮잠 전 화장실 안내 필요"
                value={pinnedNote}
                onChange={(e) => setPinnedNote(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn-3d btn-butter" onClick={saveProfile}>
                  고정 메모 저장
                </button>
              </div>
            </div>

            <form
              onSubmit={handleAddNote}
              style={{
                background: '#faf6f0',
                border: '2px solid #eedfce',
                borderRadius: 20,
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                ✏️ {selectedDate} 새 관찰·특이사항 추가
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {NOTE_TAGS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`chip-toggle ${noteTag === t ? 'on' : ''}`}
                    onClick={() => setNoteTag(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="pastel-input"
                  placeholder="오늘 아이의 모습, 건강, 학부모 전달사항 등을 기록하세요"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <button type="submit" className="btn-3d btn-sky" style={{ whiteSpace: 'nowrap' }}>
                  <Plus size={16} />
                  <span>기록</span>
                </button>
              </div>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(student.notes || []).map((n) => (
                <div
                  key={n.id}
                  style={{
                    background: '#ffffff',
                    border: '2px solid #f2e4d5',
                    borderRadius: 16,
                    padding: '10px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.82rem', color: '#8b7973', fontWeight: 700 }}>
                      <span
                        style={{
                          background: '#eef8ff',
                          color: '#1970b0',
                          padding: '2px 8px',
                          borderRadius: 999,
                          marginRight: 6,
                        }}
                      >
                        {n.tag}
                      </span>
                      {n.date} {n.createdAt}
                    </div>
                    <div style={{ marginTop: 4 }}>{n.content}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteNote(n.id)}
                    style={{ color: '#c45a6d' }}
                    title="삭제"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {(!student.notes || student.notes.length === 0) && (
                <div style={{ textAlign: 'center', color: '#9c8b84', padding: 18 }}>
                  아직 기록된 관찰 메모가 없어요.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Section 2: Medication */}
        {section === 'med' && (
          <form onSubmit={handleSaveMed} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: medNeeded ? '#fff0f3' : '#faf5ef',
                border: `2px solid ${medNeeded ? '#ff9eb1' : '#eadcd0'}`,
                padding: 14,
                borderRadius: 18,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={medNeeded}
                onChange={(e) => setMedNeeded(e.target.checked)}
                style={{ width: 20, height: 20 }}
              />
              <span>💊 오늘({selectedDate}) 약을 먹어야 하는 원아로 표시하기</span>
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>
                  복용 시간
                </label>
                <select className="pastel-select" value={medSlot} onChange={(e) => setMedSlot(e.target.value)}>
                  {MED_TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>
                  약 종류 / 증상
                </label>
                <input
                  type="text"
                  className="pastel-input"
                  placeholder="예: 코감기 물약"
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>
                용량 · 보관 방법 메모
              </label>
              <input
                type="text"
                className="pastel-input"
                placeholder="예: 5ml, 점심 식후 바로 복용"
                value={medMemo}
                onChange={(e) => setMedMemo(e.target.value)}
              />
            </div>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={medForm}
                onChange={(e) => setMedForm(e.target.checked)}
                style={{ width: 18, height: 18 }}
              />
              <span>학부모 투약의뢰서 확인 완료</span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
              <button type="submit" className="btn-3d btn-peach">
                투약 정보 저장
              </button>
            </div>
          </form>
        )}

        {/* Section 3: Profile */}
        {section === 'profile' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>이름</label>
                <input className="pastel-input" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>하원 방법</label>
                <select className="pastel-select" value={pickup} onChange={(e) => setPickup(e.target.value)}>
                  {PICKUP_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>
                <AlertTriangle size={15} color="#d64d67" />
                <span>알레르기 (쉼표로 구분)</span>
              </label>
              <input
                className="pastel-input"
                placeholder="예: 우유, 계란, 복숭아"
                value={allergyInput}
                onChange={(e) => setAllergyInput(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>
                ✨ 우리 아이 대표 특징 (쉼표로 구분 · 하이클래스 멘트에 자동 연동)
              </label>
              <input
                className="pastel-input"
                placeholder="예: 그림 그리기를 좋아하는, 친구와 잘 어울리는"
                value={traitsInput}
                onChange={(e) => setTraitsInput(e.target.value)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 6 }}>동물 아바타 선택</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {AVATAR_OPTIONS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAvatarId(a.id)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 14,
                      border: `2px solid ${avatarId === a.id ? a.accent : '#eee2d4'}`,
                      background: avatarId === a.id ? a.bg : '#ffffff',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <span>{a.emoji}</span>
                    <span>{a.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
              <button
                type="button"
                className="btn-3d btn-soft"
                style={{ color: '#c43b59' }}
                onClick={() => {
                  if (window.confirm(`${student.name} 원아를 명단에서 삭제할까요?`)) {
                    onDeleteStudent(student.id);
                    onClose();
                  }
                }}
              >
                <Trash2 size={16} />
                <span>원아 삭제</span>
              </button>

              <button
                type="button"
                className="btn-3d btn-mint"
                onClick={() => {
                  saveProfile();
                  onClose();
                }}
              >
                기본 정보 저장
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
