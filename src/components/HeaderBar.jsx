import React from 'react';
import { Volume2, VolumeX, Maximize2, Minimize2, Settings, Wifi, WifiOff, Calendar } from 'lucide-react';

const TABS = [
  { id: 'kids', label: '🖐️ 아이 터치 출석', tone: 'kids' },
  { id: 'teacher', label: '👩‍🏫 선생님 반 관리', tone: 'teacher' },
  { id: 'meds', label: '💊 오늘 투약', tone: 'meds' },
  { id: 'hiclass', label: '📸 하이클래스 멘트', tone: 'hiclass' },
  { id: 'tools', label: '🧰 학급관리 도구', tone: 'tools' },
];

export function HeaderBar({
  className,
  selectedDate,
  onChangeDate,
  activeTab,
  onChangeTab,
  syncStatus,
  roomCode,
  pendingMedCount,
  soundEnabled,
  onToggleSound,
  isFullscreen,
  onToggleFullscreen,
  onOpenSettings,
}) {
  const syncLabel =
    syncStatus.mode === 'db-realtime'
      ? `DB 실시간 동기화 (${syncStatus.peersCount}대)`
      : syncStatus.mode === 'broadcast'
        ? `실시간 동기화 (${syncStatus.peersCount}대)`
        : syncStatus.mode === 'connecting'
          ? '동기화 연결 중...'
          : '로컬 저장 모드';

  return (
    <header className="header-shell">
      <div className="header-top">
        <div className="brand-area">
          <img src="/favicon.svg" alt="도담도담 로고" className="brand-logo" />
          <div className="brand-title-wrap">
            <div className="brand-title">
              <span>도담도담</span>
              <span className="class-badge">🌼 {className}</span>
            </div>
            <div className="brand-sub">
              방 코드: <strong>{roomCode}</strong> · 전자칠판 &amp; 선생님 기기 함께 사용
            </div>
          </div>
        </div>

        <div className="header-controls">
          <label className="date-pill" title="날짜 선택">
            <Calendar size={16} />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onChangeDate(e.target.value)}
            />
          </label>

          <button
            type="button"
            className={`sync-badge ${syncStatus.mode === 'connecting' ? 'connecting' : syncStatus.mode === 'offline' ? 'offline' : ''}`}
            onClick={onOpenSettings}
            title="실시간 동기화 설정 열기"
          >
            {syncStatus.mode === 'offline' ? <WifiOff size={15} /> : <span className="sync-dot" />}
            <span>{syncLabel}</span>
          </button>

          <button
            type="button"
            className={`icon-btn ${soundEnabled ? 'active' : ''}`}
            onClick={onToggleSound}
            title={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
          >
            {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
            <span>{soundEnabled ? '소리 ON' : '음소거'}</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleFullscreen}
            title="전체화면 전환"
          >
            {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            <span>{isFullscreen ? '창모드' : '전체화면'}</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            title="반·명단·동기화 설정"
          >
            <Settings size={17} />
            <span>반·동기화 설정</span>
          </button>
        </div>
      </div>

      <nav className="nav-tabs" aria-label="주요 메뉴">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-tone={tab.tone}
            className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onChangeTab(tab.id)}
          >
            <span>{tab.label}</span>
            {tab.id === 'meds' && pendingMedCount > 0 && (
              <span className="tab-badge">{pendingMedCount}</span>
            )}
          </button>
        ))}
      </nav>
    </header>
  );
}
