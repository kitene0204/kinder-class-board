import React, { useState } from 'react';
import { Pill, CheckCircle2, Clock, Plus, XCircle } from 'lucide-react';
import { MED_TIME_SLOTS } from '../data/defaults';
import { AnimalAvatar } from './Avatars';

export function MedicationPanel({
  students,
  dayRecord,
  selectedDate,
  onSaveMed,
  onToggleMedGiven,
  onClearMed,
}) {
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [timeSlot, setTimeSlot] = useState('점심 식후');
  const [medicineName, setMedicineName] = useState('');
  const [dosageMemo, setDosageMemo] = useState('');
  const [hasForm, setHasForm] = useState(true);

  const medStudents = students.filter((s) => dayRecord[s.id]?.medicine?.needed);
  const doneCount = medStudents.filter((s) => dayRecord[s.id]?.medicine?.given).length;

  const handleRegister = (e) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    onSaveMed(selectedStudentId, {
      needed: true,
      timeSlot,
      medicineName: medicineName.trim() || '처방약',
      dosageMemo: dosageMemo.trim(),
      hasForm,
      given: false,
      givenAt: null,
    });
    setMedicineName('');
    setDosageMemo('');
  };

  return (
    <section aria-label="오늘의 투약 관리" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header card */}
      <div className="pastel-panel" style={{ background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 70%)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <h2 className="font-display" style={{ fontSize: '1.6rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>💊 {selectedDate} 우리 반 투약 관리</span>
            </h2>
            <p style={{ margin: '4px 0 0', color: '#7a6b66' }}>
              약 먹어야 하는 학생을 교사가 등록하고, 복용 후 한 번 터치해 완료 시각을 기록하세요.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div className="stat-card pink" style={{ padding: '10px 18px' }}>
              <span className="stat-label">오늘 투약 대상</span>
              <span className="stat-val">{medStudents.length}명</span>
            </div>
            <div className="stat-card mint" style={{ padding: '10px 18px' }}>
              <span className="stat-label">복용 완료</span>
              <span className="stat-val">{doneCount}명</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Register Form */}
      <form className="pastel-panel" onSubmit={handleRegister}>
        <h3 className="font-heading" style={{ fontSize: '1.15rem', marginTop: 0, marginBottom: 14 }}>
          ➕ 투약 원아 빠르게 등록하기
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 12,
            alignItems: 'end',
          }}
        >
          <div>
            <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 5 }}>원아 선택</label>
            <select
              className="pastel-select"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.number}번 {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 5 }}>복용 시간</label>
            <select
              className="pastel-select"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
            >
              {MED_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 5 }}>약 종류 / 증상</label>
            <input
              type="text"
              className="pastel-input"
              placeholder="예: 콧물 물약, 해열제"
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 5 }}>용량·보관 메모</label>
            <input
              type="text"
              className="pastel-input"
              placeholder="예: 5ml, 냉장보관"
              value={dosageMemo}
              onChange={(e) => setDosageMemo(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={hasForm}
                onChange={(e) => setHasForm(e.target.checked)}
                style={{ width: 18, height: 18 }}
              />
              <span>투약의뢰서 확인</span>
            </label>
          </div>

          <button type="submit" className="btn-3d btn-peach">
            <Plus size={17} />
            <span>투약 목록에 표시</span>
          </button>
        </div>
      </form>

      {/* Active Medication List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
        {medStudents.map((s) => {
          const med = dayRecord[s.id].medicine;
          return (
            <article
              key={s.id}
              className="pastel-panel"
              style={{
                padding: 18,
                borderColor: med.given ? '#86e0c2' : '#ff9eb1',
                background: med.given ? '#f4fdf9' : '#fff8fa',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <AnimalAvatar avatarId={s.avatarId} size={52} showCheck={med.given} />
                  <div>
                    <div className="font-display" style={{ fontSize: '1.3rem' }}>
                      {s.number}. {s.name}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#7a6b66', fontWeight: 700, whiteSpace: 'nowrap' }}>
                      ⏰ {med.timeSlot} · {med.hasForm ? '📄 의뢰서 확인' : '⚠️ 의뢰서 미확인'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onClearMed(s.id)}
                  title="오늘 투약 표시 해제"
                  style={{ color: '#a8928b' }}
                >
                  <XCircle size={20} />
                </button>
              </div>

              <div
                style={{
                  background: '#ffffff',
                  border: '1.5px solid #f0e1d4',
                  borderRadius: 16,
                  padding: '10px 14px',
                  fontSize: '0.95rem',
                }}
              >
                <div>
                  <strong>약 종류:</strong> {med.medicineName || '처방약'}
                </div>
                {med.dosageMemo && (
                  <div style={{ marginTop: 4, color: '#6b5c57' }}>
                    <strong>용량·메모:</strong> {med.dosageMemo}
                  </div>
                )}
              </div>

              <button
                type="button"
                className={`btn-3d ${med.given ? 'btn-mint' : 'btn-peach'}`}
                onClick={() => onToggleMedGiven(s.id)}
                style={{ width: '100%' }}
              >
                {med.given ? <CheckCircle2 size={18} /> : <Clock size={18} />}
                <span>
                  {med.given
                    ? `투약 완료됨 (${med.givenAt || ''}) · 다시 누르면 취소`
                    : '지금 약 먹었어요! (완료 체크)'}
                </span>
              </button>
            </article>
          );
        })}
      </div>

      {medStudents.length === 0 && (
        <div className="pastel-panel" style={{ textAlign: 'center', padding: 40 }}>
          <Pill size={34} color="#6bc2f5" />
          <p className="font-heading" style={{ fontSize: '1.15rem', marginTop: 8 }}>
            {selectedDate}에는 등록된 투약 원아가 없습니다. 위 양식에서 약 먹어야 하는 친구를 등록해 보세요.
          </p>
        </div>
      )}
    </section>
  );
}
