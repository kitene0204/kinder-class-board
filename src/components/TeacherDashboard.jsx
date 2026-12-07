import React, { useState } from 'react';
import {
  CheckSquare,
  Pill,
  StickyNote,
  Plus,
  Trash2,
  Search,
  CheckCheck,
  AlertCircle,
} from 'lucide-react';
import { AnimalAvatar } from './Avatars';

const FILTERS = [
  { id: 'all', label: '전체 원아' },
  { id: 'absent', label: '미등원' },
  { id: 'missing-item', label: '준비물 미완료' },
  { id: 'med', label: '💊 오늘 투약' },
  { id: 'note', label: '📝 특이사항 있음' },
];

export function TeacherDashboard({
  students,
  checklistItems,
  dayRecord,
  onTogglePresent,
  onToggleItem,
  onCheckAllItems,
  onAddChecklistItem,
  onRemoveChecklistItem,
  onOpenStudent,
  onGoToMeds,
}) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [newItemEmoji, setNewItemEmoji] = useState('🎒');
  const [newItemLabel, setNewItemLabel] = useState('');
  const [editingItems, setEditingItems] = useState(false);

  const presentCount = students.filter((s) => dayRecord[s.id]?.present).length;
  const fullItemsCount = students.filter((s) =>
    checklistItems.length > 0 && checklistItems.every((it) => dayRecord[s.id]?.items?.[it.id])
  ).length;
  const medStudents = students.filter((s) => dayRecord[s.id]?.medicine?.needed);
  const pendingMeds = medStudents.filter((s) => !dayRecord[s.id]?.medicine?.given);
  const notedStudents = students.filter(
    (s) => (s.pinnedNote && s.pinnedNote.trim()) || (s.notes && s.notes.length > 0) || (s.allergies && s.allergies.length > 0)
  );

  const filteredStudents = students.filter((s) => {
    const rec = dayRecord[s.id] || { present: false, items: {}, medicine: {} };
    if (search.trim() && !s.name.includes(search.trim())) return false;
    if (filter === 'absent') return !rec.present;
    if (filter === 'missing-item') {
      return checklistItems.some((it) => !rec.items?.[it.id]);
    }
    if (filter === 'med') return Boolean(rec.medicine?.needed);
    if (filter === 'note') {
      return Boolean(s.pinnedNote?.trim() || s.notes?.length || s.allergies?.length);
    }
    return true;
  });

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItemLabel.trim()) return;
    onAddChecklistItem(newItemEmoji || '🎒', newItemLabel.trim());
    setNewItemLabel('');
  };

  return (
    <section aria-label="선생님 반 관리 대시보드">
      {/* Summary Stats */}
      <div className="summary-strip">
        <div className="stat-card mint">
          <span className="stat-label">오늘 등원 현황</span>
          <span className="stat-val">
            {presentCount} <span style={{ fontSize: '1rem', color: '#5c6b66' }}>/ {students.length}명</span>
          </span>
        </div>
        <div className="stat-card butter">
          <span className="stat-label">준비물 모두 완료</span>
          <span className="stat-val">
            {fullItemsCount} <span style={{ fontSize: '1rem', color: '#7a6830' }}>명</span>
          </span>
        </div>
        <div className="stat-card pink">
          <span className="stat-label">오늘 투약 원아</span>
          <span className="stat-val">
            {medStudents.length}명{' '}
            <span style={{ fontSize: '0.95rem', color: '#c43b59' }}>
              (미복용 {pendingMeds.length})
            </span>
          </span>
        </div>
        <div className="stat-card sky">
          <span className="stat-label">특이사항·알레르기</span>
          <span className="stat-val">{notedStudents.length}명</span>
        </div>
      </div>

      {/* Medication Alert Banner */}
      {medStudents.length > 0 && (
        <div className="med-alert-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.35rem' }}>💊</span>
            <div>
              <strong className="font-heading" style={{ fontSize: '1.08rem', color: '#b8324e' }}>
                오늘 약 먹어야 하는 친구 ({medStudents.length}명)
              </strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {medStudents.map((s) => {
                  const m = dayRecord[s.id]?.medicine;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onOpenStudent(s.id)}
                      style={{
                        padding: '4px 12px',
                        borderRadius: 999,
                        background: m.given ? '#e8fbf4' : '#ffffff',
                        border: `1.5px solid ${m.given ? '#7ce0be' : '#ff9eb1'}`,
                        color: m.given ? '#137c59' : '#b8324e',
                        fontWeight: 700,
                        fontSize: '0.88rem',
                      }}
                    >
                      {s.name} · {m.timeSlot} {m.given ? '✅완료' : '⏰대기'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <button type="button" className="btn-3d btn-peach" onClick={onGoToMeds}>
            <Pill size={17} />
            <span>투약 관리에서 바로 체크</span>
          </button>
        </div>
      )}

      {/* Checklist Item Manager + Filter Toolbar */}
      <div className="pastel-panel" style={{ marginBottom: 16, padding: '16px 20px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`icon-btn ${filter === f.id ? 'active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: 190 }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#9c8a83' }}
              />
              <input
                type="text"
                className="pastel-input"
                style={{ paddingLeft: 34, paddingTop: 7, paddingBottom: 7 }}
                placeholder="원아 이름 검색"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              className={`icon-btn ${editingItems ? 'active' : ''}`}
              onClick={() => setEditingItems((v) => !v)}
            >
              <CheckSquare size={16} />
              <span>준비물 항목 편집</span>
            </button>
          </div>
        </div>

        {editingItems && (
          <div
            style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: '2px dashed #f0dfd1',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {checklistItems.map((it) => (
                <div
                  key={it.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 999,
                    background: it.color || '#fff8ef',
                    border: '1.5px solid #ead7c6',
                    fontWeight: 700,
                  }}
                >
                  <span>{it.emoji}</span>
                  <span>{it.label}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveChecklistItem(it.id)}
                    title="항목 삭제"
                    style={{ color: '#c44d63', display: 'flex', alignItems: 'center' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddItem} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="text"
                className="pastel-input"
                style={{ width: 64, textAlign: 'center', fontSize: '1.15rem' }}
                value={newItemEmoji}
                onChange={(e) => setNewItemEmoji(e.target.value)}
                maxLength={4}
                aria-label="이모지"
              />
              <input
                type="text"
                className="pastel-input"
                style={{ width: 220 }}
                placeholder="새 준비물 (예: 치약칫솔, 체육복)"
                value={newItemLabel}
                onChange={(e) => setNewItemLabel(e.target.value)}
              />
              <button type="submit" className="btn-3d btn-sky">
                <Plus size={16} />
                <span>준비물 추가</span>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Student Management Cards */}
      <div className="teacher-grid">
        {filteredStudents.map((student) => {
          const rec = dayRecord[student.id] || { present: false, items: {}, medicine: {} };
          const med = rec.medicine || {};
          const allChecked =
            checklistItems.length > 0 && checklistItems.every((it) => rec.items?.[it.id]);

          return (
            <article
              key={student.id}
              className={`teacher-card ${med.needed ? 'has-med' : ''}`}
            >
              {/* Top row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <AnimalAvatar avatarId={student.avatarId} size={52} showCheck={rec.present} />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className="font-display" style={{ fontSize: '1.25rem' }}>
                        {student.number}. {student.name}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#7a6b66', marginTop: 2, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                      <span>{student.pickup}</span>
                      {student.allergies?.length > 0 && (
                        <span style={{ color: '#c43b59', fontWeight: 700, whiteSpace: 'nowrap', background: '#fff0f3', padding: '1px 7px', borderRadius: 999 }}>
                          ⚠️ {student.allergies.join(', ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className={`chip-toggle ${rec.present ? 'on' : ''}`}
                  onClick={() => onTogglePresent(student.id)}
                >
                  {rec.present ? `등원 (${rec.checkedInAt || '체크'})` : '미등원'}
                </button>
              </div>

              {/* Checklist toggles */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 6,
                    fontSize: '0.84rem',
                    color: '#7a6b66',
                    fontWeight: 700,
                  }}
                >
                  <span>가져온 준비물</span>
                  <button
                    type="button"
                    onClick={() => onCheckAllItems(student.id, !allChecked)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      color: allChecked ? '#1b936d' : '#1c7ec2',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                    }}
                  >
                    <CheckCheck size={14} />
                    <span>{allChecked ? '전체 해제' : '모두 체크'}</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {checklistItems.map((it) => {
                    const checked = Boolean(rec.items?.[it.id]);
                    return (
                      <button
                        key={it.id}
                        type="button"
                        className={`chip-toggle ${checked ? 'on' : ''}`}
                        onClick={() => onToggleItem(student.id, it.id)}
                      >
                        <span>{it.emoji}</span>
                        <span>{it.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pinned note preview */}
              {student.pinnedNote && (
                <div className="postit-note" style={{ fontSize: '1.05rem', padding: '9px 12px' }}>
                  📌 {student.pinnedNote}
                </div>
              )}

              {/* Bottom action buttons */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  paddingTop: 6,
                  borderTop: '1.5px dashed #f0e2d5',
                }}
              >
                <button
                  type="button"
                  onClick={() => onOpenStudent(student.id, 'med')}
                  style={{
                    padding: '7px 12px',
                    borderRadius: 12,
                    fontWeight: 700,
                    fontSize: '0.86rem',
                    background: med.needed ? (med.given ? '#e8fbf4' : '#ffeef2') : '#faf5ef',
                    border: `1.5px solid ${med.needed ? (med.given ? '#7ce0be' : '#ff9eb1') : '#eadcd0'}`,
                    color: med.needed ? (med.given ? '#137c59' : '#c03250') : '#6e5e59',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <Pill size={15} />
                  <span>
                    {med.needed
                      ? med.given
                        ? `투약 완료 (${med.givenAt})`
                        : `투약 필요 · ${med.timeSlot}`
                      : '투약 표시'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenStudent(student.id, 'notes')}
                  style={{
                    padding: '7px 12px',
                    borderRadius: 12,
                    fontWeight: 700,
                    fontSize: '0.86rem',
                    background: '#eef8ff',
                    border: '1.5px solid #b6e0fb',
                    color: '#1970b0',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <StickyNote size={15} />
                  <span>특이사항 ({student.notes?.length || 0})</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {filteredStudents.length === 0 && (
        <div className="pastel-panel" style={{ textAlign: 'center', padding: 36, marginTop: 12 }}>
          <AlertCircle size={32} color="#ffb570" />
          <p className="font-heading" style={{ fontSize: '1.1rem', marginTop: 8 }}>
            조건에 맞는 원아가 없습니다. 필터를 변경해 보세요!
          </p>
        </div>
      )}
    </section>
  );
}
