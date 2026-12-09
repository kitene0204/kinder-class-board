import React, { useEffect, useState } from 'react';
import { getTodayStr, createEmptyMed, AVATAR_OPTIONS } from './data/defaults';
import { useClassroomSync } from './lib/supabase';
import { soundEngine } from './lib/sound';
import { HeaderBar } from './components/HeaderBar';
import { KidsTouchBoard } from './components/KidsTouchBoard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { MedicationPanel } from './components/MedicationPanel';
import { HiClassStudio } from './components/HiClassStudio';
import { ClassroomTools } from './components/ClassroomTools';
import { ChildDetailModal } from './components/ChildDetailModal';
import { SyncSettingsModal } from './components/SyncSettingsModal';

function getCurrentHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const { state, updateState, roomCode, changeRoomCode, syncStatus, recheckDb } = useClassroomSync();

  const [selectedDate, setSelectedDate] = useState(() => getTodayStr());
  const [activeTab, setActiveTab] = useState('kids');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [modalStudent, setModalStudent] = useState(null); // { id, section }
  const [settingsOpen, setSettingsOpen] = useState(false);

  const soundEnabled = state.settings?.soundEnabled ?? true;
  const hideSensitive = state.settings?.hideSensitiveOnKidsBoard ?? true;

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const dayRecord = state.dailyRecords?.[selectedDate] || {};
  const pendingMedCount = state.students.filter(
    (s) => dayRecord[s.id]?.medicine?.needed && !dayRecord[s.id]?.medicine?.given
  ).length;

  const updateDayStudent = (studentId, mutator) => {
    updateState((prev) => {
      const prevDay = prev.dailyRecords?.[selectedDate] || {};
      const currentRec = prevDay[studentId] || {
        present: false,
        checkedInAt: null,
        items: {},
        medicine: createEmptyMed(),
      };
      const nextRec = mutator(currentRec);
      return {
        ...prev,
        dailyRecords: {
          ...(prev.dailyRecords || {}),
          [selectedDate]: {
            ...prevDay,
            [studentId]: nextRec,
          },
        },
      };
    });
  };

  const handleTogglePresent = (studentId) => {
    const wasPresent = Boolean(dayRecord[studentId]?.present);
    if (wasPresent) {
      soundEngine.playUncheck();
    } else {
      soundEngine.playCheckIn();
    }
    updateDayStudent(studentId, (rec) => ({
      ...rec,
      present: !rec.present,
      checkedInAt: !rec.present ? getCurrentHHMM() : null,
    }));
  };

  const handleToggleItem = (studentId, itemId) => {
    const wasChecked = Boolean(dayRecord[studentId]?.items?.[itemId]);
    if (wasChecked) {
      soundEngine.playUncheck();
    } else {
      soundEngine.playItemPop();
    }
    updateDayStudent(studentId, (rec) => ({
      ...rec,
      items: {
        ...(rec.items || {}),
        [itemId]: !rec.items?.[itemId],
      },
    }));
  };

  const handleCheckAllItems = (studentId, checked) => {
    if (checked) soundEngine.playItemPop();
    else soundEngine.playUncheck();
    updateDayStudent(studentId, (rec) => {
      const nextItems = {};
      state.checklistItems.forEach((it) => {
        nextItems[it.id] = checked;
      });
      return { ...rec, items: nextItems };
    });
  };

  const handleSaveMed = (studentId, medPayload) => {
    soundEngine.playItemPop();
    updateDayStudent(studentId, (rec) => ({
      ...rec,
      medicine: medPayload,
    }));
  };

  const handleToggleMedGiven = (studentId) => {
    const wasGiven = Boolean(dayRecord[studentId]?.medicine?.given);
    if (wasGiven) soundEngine.playUncheck();
    else soundEngine.playCheckIn();
    updateDayStudent(studentId, (rec) => ({
      ...rec,
      medicine: {
        ...(rec.medicine || createEmptyMed()),
        needed: true,
        given: !rec.medicine?.given,
        givenAt: !rec.medicine?.given ? getCurrentHHMM() : null,
      },
    }));
  };

  const handleClearMed = (studentId) => {
    updateDayStudent(studentId, (rec) => ({
      ...rec,
      medicine: createEmptyMed(),
    }));
  };

  const handleAddChecklistItem = (emoji, label) => {
    const colors = ['#FFE8EF', '#E8F6FF', '#FFF7D6', '#F3EDFF', '#E8FBF4'];
    updateState((prev) => ({
      ...prev,
      checklistItems: [
        ...prev.checklistItems,
        {
          id: `item-${Date.now()}`,
          emoji,
          label,
          color: colors[prev.checklistItems.length % colors.length],
        },
      ],
    }));
  };

  const handleRemoveChecklistItem = (itemId) => {
    updateState((prev) => ({
      ...prev,
      checklistItems: prev.checklistItems.filter((it) => it.id !== itemId),
    }));
  };

  const handleUpdateStudent = (studentId, patch) => {
    updateState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, ...patch } : s)),
    }));
  };

  const handleDeleteStudent = (studentId) => {
    updateState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== studentId),
    }));
  };

  const handleAddStudent = (name, avatarId) => {
    updateState((prev) => {
      const nextNo = prev.students.reduce((m, s) => Math.max(m, s.number || 0), 0) + 1;
      return {
        ...prev,
        students: [
          ...prev.students,
          {
            id: `st-${Date.now()}`,
            number: nextNo,
            name,
            avatarId,
            pickup: '도보 하원',
            allergies: [],
            pinnedNote: '',
            notes: [],
          },
        ],
      };
    });
  };

  const handleBulkAddStudents = (names) => {
    updateState((prev) => {
      let nextNo = prev.students.reduce((m, s) => Math.max(m, s.number || 0), 0);
      const added = names.map((n, i) => {
        nextNo += 1;
        return {
          id: `st-${Date.now()}-${i}`,
          number: nextNo,
          name: n,
          avatarId: AVATAR_OPTIONS[(prev.students.length + i) % AVATAR_OPTIONS.length].id,
          pickup: '도보 하원',
          allergies: [],
          pinnedNote: '',
          notes: [],
        };
      });
      return {
        ...prev,
        students: [...prev.students, ...added],
      };
    });
  };

  const handleSaveHiClass = ({ topic, studentNames, traits, tone, text, photoDataUrl }) => {
    soundEngine.playItemPop();
    updateState((prev) => ({
      ...prev,
      hiclassHistory: [
        {
          id: `hc-${Date.now()}`,
          createdAt: `${selectedDate} ${getCurrentHHMM()}`,
          topic,
          studentNames,
          traits: traits || [],
          tone,
          text,
          photoDataUrl: photoDataUrl || null,
        },
        ...(prev.hiclassHistory || []),
      ],
    }));
  };

  const handleDeleteHiClass = (id) => {
    updateState((prev) => ({
      ...prev,
      hiclassHistory: (prev.hiclassHistory || []).filter((h) => h.id !== id),
    }));
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore
    }
  };

  const activeModalStudentObj = modalStudent
    ? state.students.find((s) => s.id === modalStudent.id)
    : null;

  return (
    <div className="app-container">
      <HeaderBar
        className={state.className || '햇살반'}
        selectedDate={selectedDate}
        onChangeDate={setSelectedDate}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        syncStatus={syncStatus}
        roomCode={roomCode}
        pendingMedCount={pendingMedCount}
        soundEnabled={soundEnabled}
        onToggleSound={() =>
          updateState((prev) => ({
            ...prev,
            settings: { ...prev.settings, soundEnabled: !soundEnabled },
          }))
        }
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main>
        {activeTab === 'kids' && (
          <KidsTouchBoard
            className={state.className || '햇살반'}
            students={state.students}
            checklistItems={state.checklistItems}
            dayRecord={dayRecord}
            hideSensitive={hideSensitive}
            onToggleHideSensitive={() =>
              updateState((prev) => ({
                ...prev,
                settings: { ...prev.settings, hideSensitiveOnKidsBoard: !hideSensitive },
              }))
            }
            onTogglePresent={handleTogglePresent}
            onToggleItem={handleToggleItem}
            onOpenStudent={(id) => setModalStudent({ id, section: 'notes' })}
          />
        )}

        {activeTab === 'teacher' && (
          <TeacherDashboard
            students={state.students}
            checklistItems={state.checklistItems}
            dayRecord={dayRecord}
            onTogglePresent={handleTogglePresent}
            onToggleItem={handleToggleItem}
            onCheckAllItems={handleCheckAllItems}
            onAddChecklistItem={handleAddChecklistItem}
            onRemoveChecklistItem={handleRemoveChecklistItem}
            onOpenStudent={(id, section = 'notes') => setModalStudent({ id, section })}
            onGoToMeds={() => setActiveTab('meds')}
          />
        )}

        {activeTab === 'meds' && (
          <MedicationPanel
            students={state.students}
            dayRecord={dayRecord}
            selectedDate={selectedDate}
            onSaveMed={handleSaveMed}
            onToggleMedGiven={handleToggleMedGiven}
            onClearMed={handleClearMed}
          />
        )}

        {activeTab === 'hiclass' && (
          <HiClassStudio
            className={state.className || '햇살반'}
            selectedDate={selectedDate}
            students={state.students}
            history={state.hiclassHistory || []}
            onSaveToHistory={handleSaveHiClass}
            onDeleteHistory={handleDeleteHiClass}
            onUpdateStudentTraits={(studentId, traits) =>
              handleUpdateStudent(studentId, { traits })
            }
          />
        )}

        {activeTab === 'tools' && (
          <ClassroomTools students={state.students} dayRecord={dayRecord} />
        )}
      </main>

      {activeModalStudentObj && (
        <ChildDetailModal
          student={activeModalStudentObj}
          dayRec={dayRecord[activeModalStudentObj.id]}
          selectedDate={selectedDate}
          initialSection={modalStudent.section}
          onClose={() => setModalStudent(null)}
          onUpdateStudent={handleUpdateStudent}
          onUpdateMed={handleSaveMed}
          onDeleteStudent={handleDeleteStudent}
        />
      )}

      {settingsOpen && (
        <SyncSettingsModal
          state={state}
          roomCode={roomCode}
          syncStatus={syncStatus}
          onClose={() => setSettingsOpen(false)}
          onChangeRoomCode={changeRoomCode}
          onChangeClassName={(name) => updateState((prev) => ({ ...prev, className: name }))}
          onAddStudent={handleAddStudent}
          onBulkAddStudents={handleBulkAddStudents}
          onRecheckDb={recheckDb}
          onImportState={(next) => updateState(() => next)}
        />
      )}
    </div>
  );
}
