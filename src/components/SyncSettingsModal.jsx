import React, { useState } from 'react';
import { X, Copy, Check, RefreshCw, Plus, Users, Database, Download, Upload, ExternalLink } from 'lucide-react';
import { AVATAR_OPTIONS } from '../data/defaults';

const SETUP_SQL = `create table if not exists public.kinder_classrooms (
  room_code text primary key,
  class_name text not null default '햇살반',
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.kinder_classrooms enable row level security;
drop policy if exists "kinder_public_select" on public.kinder_classrooms;
drop policy if exists "kinder_public_insert" on public.kinder_classrooms;
drop policy if exists "kinder_public_update" on public.kinder_classrooms;
create policy "kinder_public_select" on public.kinder_classrooms for select to anon, authenticated using (true);
create policy "kinder_public_insert" on public.kinder_classrooms for insert to anon, authenticated with check (true);
create policy "kinder_public_update" on public.kinder_classrooms for update to anon, authenticated using (true) with check (true);
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.kinder_classrooms to anon, authenticated;
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'kinder_classrooms'
  ) then
    alter publication supabase_realtime add table public.kinder_classrooms;
  end if;
end $$;`;

export function SyncSettingsModal({
  state,
  roomCode,
  syncStatus,
  onClose,
  onChangeRoomCode,
  onChangeClassName,
  onAddStudent,
  onBulkAddStudents,
  onRecheckDb,
  onImportState,
}) {
  const [classNameInput, setClassNameInput] = useState(state.className || '햇살반');
  const [roomInput, setRoomInput] = useState(roomCode);
  const [singleName, setSingleName] = useState('');
  const [bulkNames, setBulkNames] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [dbCheckMsg, setDbCheckMsg] = useState('');

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?room=${encodeURIComponent(roomCode)}`
      : '';

  const copyText = async (txt, setter) => {
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setter(true);
    setTimeout(() => setter(false), 1800);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dodam-${roomCode}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      const parsed = JSON.parse(txt);
      if (parsed && Array.isArray(parsed.students)) {
        onImportState(parsed);
        setDbCheckMsg('백업 JSON 데이터를 복원했습니다!');
      } else {
        setDbCheckMsg('올바른 도담도담 백업 파일이 아닙니다.');
      }
    } catch {
      setDbCheckMsg('파일을 읽는 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 800 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 className="font-display" style={{ margin: 0, fontSize: '1.55rem' }}>
            ⚙️ 반 설정 · 원아 명단 · Supabase 실시간 동기화
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="닫기">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* 1. Class & Room Code Sync */}
          <div style={{ background: '#f4fdf9', border: '2px solid #b6ead7', borderRadius: 22, padding: 16 }}>
            <h3 className="font-heading" style={{ marginTop: 0, marginBottom: 10, color: '#14825f' }}>
              📡 전자칠판 &amp; 선생님 스마트폰 실시간 연결
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginBottom: 10 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 700, fontSize: '0.86rem', marginBottom: 4 }}>우리 반 이름</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    className="pastel-input"
                    value={classNameInput}
                    onChange={(e) => setClassNameInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-3d btn-mint"
                    style={{ whiteSpace: 'nowrap' }}
                    onClick={() => onChangeClassName(classNameInput.trim() || '햇살반')}
                  >
                    변경
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 700, fontSize: '0.86rem', marginBottom: 4 }}>
                  반 실시간 방 코드 (영문/숫자/하이픈)
                </label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    className="pastel-input"
                    value={roomInput}
                    onChange={(e) => setRoomInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-3d btn-sky"
                    style={{ whiteSpace: 'nowrap' }}
                    onClick={() => onChangeRoomCode(roomInput)}
                  >
                    적용
                  </button>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 8 }}>
              <input className="pastel-input" style={{ flex: 1, minWidth: 220 }} readOnly value={shareUrl} />
              <button
                type="button"
                className="btn-3d btn-butter"
                onClick={() => copyText(shareUrl, setCopiedUrl)}
              >
                {copiedUrl ? <Check size={16} /> : <Copy size={16} />}
                <span>{copiedUrl ? '링크 복사됨!' : '공유 링크 복사'}</span>
              </button>
            </div>

            <div style={{ marginTop: 10, fontSize: '0.88rem', color: '#2b6b56', fontWeight: 700 }}>
              현재 연결 상태:{' '}
              {syncStatus.dbReady
                ? '✅ Supabase DB 영구 저장 + 실시간 동기화 활성'
                : '🟢 Supabase Realtime 기기 간 실시간 동기화 활성'}{' '}
              · 접속 기기 {syncStatus.peersCount}대 (
              {syncStatus.peers.map((p) => `${p.label}${p.isSelf ? '(나)' : ''}`).join(', ') || '현재 기기'})
            </div>
          </div>

          {/* 2. Supabase SQL Guide */}
          <div style={{ background: '#fffaf2', border: '2px solid #f0dfd0', borderRadius: 22, padding: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div className="font-heading" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '1.05rem' }}>
                <Database size={18} color="#b56c00" />
                <span>Supabase 영구 DB 테이블 상태: {syncStatus.dbReady ? '연결됨 ✅' : '대기 중 (브로드캐스트 실시간은 동작 중)'}</span>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={async () => {
                    const res = await onRecheckDb();
                    setDbCheckMsg(res.ok ? '✅ kinder_classrooms DB 연결 성공!' : `아직 테이블이 없습니다: ${res.message}`);
                  }}
                >
                  <RefreshCw size={15} />
                  <span>DB 연결 확인</span>
                </button>
                <a
                  href="https://supabase.com/dashboard/project/lqajnsqoovngfgabalkj/sql/new"
                  target="_blank"
                  rel="noreferrer"
                  className="icon-btn"
                >
                  <ExternalLink size={15} />
                  <span>SQL Editor 열기</span>
                </a>
              </div>
            </div>

            {!syncStatus.dbReady && (
              <>
                <p style={{ margin: '0 0 8px', fontSize: '0.88rem', color: '#6b5b54' }}>
                  브라우저가 모두 꺼져도 기록을 영구 보관하려면 Supabase SQL Editor에서 아래 SQL을 한 번만 실행해 주세요.
                </p>
                <div style={{ position: 'relative' }}>
                  <pre
                    style={{
                      background: '#3d312e',
                      color: '#fff6ea',
                      padding: 12,
                      borderRadius: 14,
                      fontSize: '0.78rem',
                      overflowX: 'auto',
                      maxHeight: 140,
                      margin: 0,
                    }}
                  >
                    {SETUP_SQL}
                  </pre>
                  <button
                    type="button"
                    className="btn-3d btn-butter"
                    style={{ position: 'absolute', top: 8, right: 8, minHeight: 34, padding: '4px 12px', fontSize: '0.82rem' }}
                    onClick={() => copyText(SETUP_SQL, setCopiedSql)}
                  >
                    {copiedSql ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedSql ? '복사됨!' : 'SQL 복사'}</span>
                  </button>
                </div>
              </>
            )}

            {dbCheckMsg && (
              <div style={{ marginTop: 8, fontWeight: 700, color: '#8f5c00', fontSize: '0.9rem' }}>{dbCheckMsg}</div>
            )}
          </div>

          {/* 3. Student Roster Add */}
          <div style={{ background: '#ffffff', border: '2px solid #f0e2d5', borderRadius: 22, padding: 16 }}>
            <h3 className="font-heading" style={{ marginTop: 0, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Users size={18} />
              <span>우리 반 원아 추가 ({state.students.length}명)</span>
            </h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!singleName.trim()) return;
                const randomAvatar = AVATAR_OPTIONS[state.students.length % AVATAR_OPTIONS.length].id;
                onAddStudent(singleName.trim(), randomAvatar);
                setSingleName('');
              }}
              style={{ display: 'flex', gap: 8, marginBottom: 10 }}
            >
              <input
                className="pastel-input"
                placeholder="새 원아 이름 1명 입력 (예: 송하람)"
                value={singleName}
                onChange={(e) => setSingleName(e.target.value)}
              />
              <button type="submit" className="btn-3d btn-peach" style={{ whiteSpace: 'nowrap' }}>
                <Plus size={16} />
                <span>원아 추가</span>
              </button>
            </form>

            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <textarea
                className="pastel-textarea"
                rows={2}
                placeholder="여러 명 한 번에 추가하려면 쉼표나 줄바꿈으로 입력하세요 (예: 김서아, 박민준, 이하윤)"
                value={bulkNames}
                onChange={(e) => setBulkNames(e.target.value)}
              />
              <button
                type="button"
                className="btn-3d btn-lavender"
                style={{ whiteSpace: 'nowrap' }}
                onClick={() => {
                  const list = bulkNames
                    .split(/[,\n]+/)
                    .map((s) => s.trim())
                    .filter(Boolean);
                  if (list.length > 0) {
                    onBulkAddStudents(list);
                    setBulkNames('');
                  }
                }}
              >
                일괄 추가
              </button>
            </div>
          </div>

          {/* 4. Noonnu Fonts Showcase & Backup */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            <div style={{ background: '#fcfaff', border: '2px solid #dfd3fb', borderRadius: 20, padding: 14 }}>
              <div className="font-heading" style={{ marginBottom: 8 }}>🎨 적용된 눈누(Noonnu) 웹폰트 5종</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.96rem' }}>
                <span className="font-display">• Cafe24Ssurround (타이틀·아이이름)</span>
                <span className="font-heading">• 학교안심 둥근미소 (메뉴·제목)</span>
                <span className="font-hand" style={{ fontSize: '1.15rem' }}>• 오뮤 다예쁨체 (특이사항·멘트)</span>
                <span>• 나눔스퀘어라운드 (본문·체크리스트)</span>
                <span className="font-fun">• 쿠키런체 (칭찬·축하 팝업)</span>
              </div>
            </div>

            <div style={{ background: '#fff9f2', border: '2px solid #f0dfd0', borderRadius: 20, padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
              <div className="font-heading">💾 반 데이터 JSON 백업 / 복원</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="btn-3d btn-soft" onClick={handleExport}>
                  <Download size={16} />
                  <span>백업 저장</span>
                </button>
                <label className="btn-3d btn-soft" style={{ cursor: 'pointer' }}>
                  <Upload size={16} />
                  <span>백업 불러오기</span>
                  <input type="file" accept="application/json" onChange={handleImportFile} style={{ display: 'none' }} />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
