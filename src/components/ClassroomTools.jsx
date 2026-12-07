import React, { useState } from 'react';
import { Timer, Gauge, Shuffle, Mic } from 'lucide-react';
import { TimerTool } from './tools/TimerTool';
import { StopwatchTool } from './tools/StopwatchTool';
import { RelayPickerTool } from './tools/RelayPickerTool';
import { NoiseMeterTool } from './tools/NoiseMeterTool';

const TOOL_TABS = [
  { id: 'timer', label: '⏱️ 우리반 타이머', icon: Timer },
  { id: 'stopwatch', label: '🏁 스톱워치', icon: Gauge },
  { id: 'picker', label: '🎈 릴레이 뽑기', icon: Shuffle },
  { id: 'noise', label: '🐰 소음측정기', icon: Mic },
];

export function ClassroomTools({ students, dayRecord }) {
  const [subTab, setSubTab] = useState('timer');

  return (
    <section aria-label="학급관리 도구">
      <div className="tool-subtabs">
        {TOOL_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tool-subtab ${subTab === t.id ? 'active' : ''}`}
            onClick={() => setSubTab(t.id)}
          >
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="pastel-panel">
        {subTab === 'timer' && <TimerTool />}
        {subTab === 'stopwatch' && <StopwatchTool students={students} />}
        {subTab === 'picker' && <RelayPickerTool students={students} dayRecord={dayRecord} />}
        {subTab === 'noise' && <NoiseMeterTool />}
      </div>
    </section>
  );
}
