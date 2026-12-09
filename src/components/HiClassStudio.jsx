import React, { useMemo, useRef, useState } from 'react';
import {
  Copy,
  Check,
  Sparkles,
  BookmarkPlus,
  Trash2,
  RefreshCw,
  ImagePlus,
  Download,
  Link2,
  X,
  RotateCcw,
  CheckCircle2,
  Wand2,
  KeyRound,
} from 'lucide-react';
import {
  HICLASS_TOPICS,
  HICLASS_TRAITS,
  WEATHER_MOODS,
  ALL_PRESET_ACTIONS,
  detectSeasonMood,
  getRecommendedActions,
  extractStudentLinkedSuggestions,
  filterRelevantProfileTraits,
  generateHiClassDrafts,
} from '../lib/hiclassGenerator';
import { compressActivityImage, renderHiClassCardPng } from '../lib/imageUtils';
import {
  analyzeActivityPhotoWithGemini,
  getSavedGeminiKey,
  saveGeminiKey,
} from '../lib/visionHelper';
import { AnimalAvatar } from './Avatars';

function createWorkspaceConfig(students, selectedDate, overrides = {}) {
  const topic = overrides.topic || '자유놀이';
  const defaultIds = students[0] ? [students[0].id] : [];
  const initialMood = detectSeasonMood({
    weatherMood: overrides.weatherMood || 'auto',
    selectedDate,
    topic,
  });
  const defaultAction = getRecommendedActions(topic, initialMood)[0];

  return {
    topic,
    weatherMood: 'auto',
    selectedIds: defaultIds,
    selectedTraits: [],
    customTrait: '',
    actionText: defaultAction,
    tone: 'warm',
    length: 'medium',
    includeClosing: true,
    includeHashtags: true,
    selectedDraftIndex: 0,
    manualDrafts: null,
    ...overrides,
  };
}

export function HiClassStudio({
  className,
  selectedDate,
  students,
  history,
  onSaveToHistory,
  onDeleteHistory,
  onUpdateStudentTraits,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [autoLinkTraits, setAutoLinkTraits] = useState(true);
  const [photoQueue, setPhotoQueue] = useState([]);
  const [activePhotoId, setActivePhotoId] = useState(null);
  const [fallbackConfig, setFallbackConfig] = useState(() =>
    createWorkspaceConfig(students, selectedDate)
  );
  const [copiedId, setCopiedId] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

  // Optional Gemini Vision photo analyzer state (user-provided key in localStorage)
  const [geminiKey, setGeminiKey] = useState(() => getSavedGeminiKey());
  const [showAiKeyBox, setShowAiKeyBox] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);

  const activePhoto = photoQueue.find((p) => p.id === activePhotoId) || null;
  const current = activePhoto || fallbackConfig;

  const showNotice = (msg) => {
    setStatusNotice(msg);
    setTimeout(() => {
      setStatusNotice((cur) => (cur === msg ? '' : cur));
    }, 2600);
  };

  /**
   * 상태 변경 시:
   * - 사용자가 직접 타이핑하지 않은 기본 프리셋 행동 문구라면 새 주제/날씨에 맞는 추천 행동으로 자동 전환
   * - 수동 편집하지 않았다면 3가지 시안이 자동으로 재조합되도록 manualDrafts 유지 관리
   */
  const updateCurrent = (mutator) => {
    const applyWithSmartSync = (prev) => {
      const next = typeof mutator === 'function' ? mutator(prev) : { ...prev, ...mutator };
      const prevMood = detectSeasonMood({
        weatherMood: prev.weatherMood,
        selectedDate,
        topic: prev.topic,
        traits: prev.selectedTraits,
        customTrait: prev.customTrait,
        actionText: prev.actionText,
      });
      const nextMood = detectSeasonMood({
        weatherMood: next.weatherMood,
        selectedDate,
        topic: next.topic,
        traits: next.selectedTraits,
        customTrait: next.customTrait,
        actionText: next.actionText,
      });

      const topicOrMoodChanged = prev.topic !== next.topic || prevMood !== nextMood;
      const isPresetAction =
        !next.actionText?.trim() || ALL_PRESET_ACTIONS.has(next.actionText.trim());

      if (topicOrMoodChanged && isPresetAction && mutator?.actionText === undefined) {
        next.actionText = getRecommendedActions(next.topic, nextMood)[0];
      }
      return next;
    };

    if (activePhotoId) {
      setPhotoQueue((prev) =>
        prev.map((item) => (item.id === activePhotoId ? applyWithSmartSync(item) : item))
      );
    } else {
      setFallbackConfig((prev) => applyWithSmartSync(prev));
    }
  };

  const selectedStudents = useMemo(
    () => students.filter((s) => current.selectedIds.includes(s.id)),
    [students, current.selectedIds]
  );

  const linkedSuggestions = useMemo(
    () => extractStudentLinkedSuggestions(selectedStudents),
    [selectedStudents]
  );

  const allActiveTraits = useMemo(() => {
    const list = [...current.selectedTraits];
    if (current.customTrait.trim()) list.push(current.customTrait.trim());
    return Array.from(new Set(list));
  }, [current.selectedTraits, current.customTrait]);

  const generated = useMemo(() => {
    const autoResult = generateHiClassDrafts({
      className,
      topic: current.topic.trim() || '오늘의 활동',
      studentNames: selectedStudents.map((s) => s.name),
      traits: current.selectedTraits,
      customTrait: current.customTrait,
      actionText: current.actionText,
      hasPhoto: Boolean(activePhoto),
      weatherMood: current.weatherMood,
      selectedDate,
      tone: current.tone,
      length: current.length,
      includeClosing: current.includeClosing,
      includeHashtags: current.includeHashtags,
    });
    return {
      resolvedMood: autoResult.resolvedMood,
      moodLabel: autoResult.moodLabel,
      drafts: current.manualDrafts || autoResult.drafts,
    };
  }, [
    current.manualDrafts,
    current.topic,
    current.selectedTraits,
    current.customTrait,
    current.actionText,
    current.weatherMood,
    current.tone,
    current.length,
    current.includeClosing,
    current.includeHashtags,
    selectedStudents,
    className,
    activePhoto,
    selectedDate,
  ]);

  const recommendedActions = useMemo(
    () => getRecommendedActions(current.topic, generated.resolvedMood),
    [current.topic, generated.resolvedMood]
  );

  const computedDrafts = generated.drafts;
  const activeDraft = computedDrafts[current.selectedDraftIndex] || computedDrafts[0];

  const handleFiles = async (fileList) => {
    const imageFiles = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    const baseSource = activePhoto || fallbackConfig;
    const created = [];
    for (let i = 0; i < imageFiles.length; i += 1) {
      const compressed = await compressActivityImage(imageFiles[i], 680);
      created.push({
        ...createWorkspaceConfig(students, selectedDate, {
          topic: baseSource.topic,
          weatherMood: baseSource.weatherMood,
          selectedIds: baseSource.selectedIds,
          selectedTraits: baseSource.selectedTraits,
          customTrait: baseSource.customTrait,
          actionText: baseSource.actionText,
          tone: baseSource.tone,
          length: baseSource.length,
          includeClosing: baseSource.includeClosing,
          includeHashtags: baseSource.includeHashtags,
          selectedDraftIndex: 0,
          manualDrafts: null,
        }),
        id: `photo-${Date.now()}-${i}`,
        dataUrl: compressed.dataUrl,
        fileName: compressed.fileName,
      });
    }

    setPhotoQueue((prev) => [...prev, ...created]);
    setActivePhotoId(created[0].id);
    showNotice(`📸 활동 사진 ${created.length}장이 멘트 스튜디오에 연동되었어요!`);
  };

  const handlePaste = async (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imgFiles = items
      .filter((it) => it.type.startsWith('image/'))
      .map((it) => it.getAsFile())
      .filter(Boolean);
    if (imgFiles.length > 0) {
      e.preventDefault();
      await handleFiles(imgFiles);
    }
  };

  const removePhoto = (photoId) => {
    setPhotoQueue((prev) => {
      const next = prev.filter((p) => p.id !== photoId);
      if (activePhotoId === photoId) {
        setActivePhotoId(next[0]?.id || null);
      }
      return next;
    });
  };

  const toggleStudent = (id) => {
    updateCurrent((prev) => {
      const exists = prev.selectedIds.includes(id);
      const nextIds = exists ? prev.selectedIds.filter((x) => x !== id) : [...prev.selectedIds, id];
      let nextTraits = prev.selectedTraits;

      if (!exists && autoLinkTraits) {
        const addedStudent = students.find((s) => s.id === id);
        const curMood = detectSeasonMood({
          weatherMood: prev.weatherMood,
          selectedDate,
          topic: prev.topic,
          traits: prev.selectedTraits,
          customTrait: prev.customTrait,
          actionText: prev.actionText,
        });
        const relevant = filterRelevantProfileTraits(
          addedStudent?.traits || [],
          prev.topic,
          curMood
        );
        if (relevant.length > 0) {
          const merged = new Set(prev.selectedIds.length === 0 ? [] : prev.selectedTraits);
          relevant.slice(0, 1).forEach((t) => merged.add(t));
          nextTraits = Array.from(merged);
        }
      }
      return {
        ...prev,
        selectedIds: nextIds,
        selectedTraits: nextTraits,
        manualDrafts: null,
      };
    });
  };

  const toggleTrait = (t) => {
    updateCurrent((prev) => ({
      ...prev,
      selectedTraits: prev.selectedTraits.includes(t)
        ? prev.selectedTraits.filter((x) => x !== t)
        : [...prev.selectedTraits, t],
      manualDrafts: null,
    }));
  };

  const handleAnalyzePhotoWithAi = async () => {
    if (!activePhoto) {
      showNotice('먼저 활동 사진을 올려주세요!');
      return;
    }
    if (!geminiKey.trim()) {
      setShowAiKeyBox(true);
      return;
    }
    setAiAnalyzing(true);
    try {
      const result = await analyzeActivityPhotoWithGemini({
        apiKey: geminiKey,
        dataUrl: activePhoto.dataUrl,
        availableTopics: HICLASS_TOPICS,
      });
      updateCurrent((prev) => ({
        ...prev,
        weatherMood: result.weatherMood || 'auto',
        topic: HICLASS_TOPICS.includes(result.topic) ? result.topic : prev.topic,
        customTrait: result.trait || prev.customTrait,
        actionText: result.actionText || prev.actionText,
        manualDrafts: null,
      }));
      showNotice('🤖 사진 속 장면과 계절을 읽어 멘트를 자동 구성했어요!');
    } catch (err) {
      showNotice(err.message || '사진 AI 분석 중 오류가 발생했습니다.');
    } finally {
      setAiAnalyzing(false);
    }
  };

  const handleRegenerateAuto = () => {
    updateCurrent((prev) => ({
      ...prev,
      manualDrafts: null,
    }));
    showNotice(`✨ ${generated.moodLabel} 분위기에 맞춰 멘트 시안을 새로 조합했어요!`);
  };

  const handleEditDraft = (idx, text) => {
    updateCurrent((prev) => {
      const base = prev.manualDrafts || computedDrafts;
      const updated = base.map((d, i) => (i === idx ? { ...d, text } : d));
      return {
        ...prev,
        selectedDraftIndex: idx,
        manualDrafts: updated,
      };
    });
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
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

  const handleSaveCurrentPost = (draftText = activeDraft?.text || '') => {
    onSaveToHistory({
      topic: current.topic.trim() || '오늘의 활동',
      studentNames: selectedStudents.map((s) => s.name),
      traits: allActiveTraits,
      tone: current.tone,
      text: draftText,
      photoDataUrl: activePhoto?.dataUrl || null,
    });
    showNotice('📚 사진과 특징, 멘트가 보관함에 함께 저장되었어요!');
  };

  const handleDownloadCard = async () => {
    const pngUrl = await renderHiClassCardPng({
      photoUrl: activePhoto?.dataUrl || null,
      className,
      topic: current.topic.trim() || '오늘의 활동',
      studentNames: selectedStudents.map((s) => s.name),
      traits: allActiveTraits,
      captionText: activeDraft?.text || '',
    });
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `hiclass-${current.topic || 'activity'}-${Date.now()}.png`;
    a.click();
    showNotice('🖼️ 사진+특징+멘트 카드 이미지를 저장했어요!');
  };

  const handleLoadFromHistory = (item) => {
    const matchedIds = students
      .filter((s) => (item.studentNames || []).includes(s.name))
      .map((s) => s.id);
    const autoRest = generateHiClassDrafts({
      className,
      topic: item.topic || '자유놀이',
      studentNames: item.studentNames || [],
      traits: item.traits || [],
      hasPhoto: Boolean(item.photoDataUrl),
      selectedDate,
      tone: item.tone || 'warm',
    }).drafts;

    const loadedConfig = createWorkspaceConfig(students, selectedDate, {
      topic: item.topic || '자유놀이',
      selectedIds: matchedIds,
      selectedTraits: item.traits?.length ? item.traits : [],
      customTrait: '',
      tone: item.tone || 'warm',
      selectedDraftIndex: 0,
      manualDrafts: [
        { id: 'draft-1', label: '시안 1 · 불러온 저장 멘트', text: item.text },
        ...autoRest.slice(1),
      ],
    });

    if (item.photoDataUrl) {
      const id = `photo-hist-${Date.now()}`;
      setPhotoQueue((prev) => [
        ...prev,
        {
          ...loadedConfig,
          id,
          dataUrl: item.photoDataUrl,
          fileName: `${item.topic || 'activity'}.webp`,
        },
      ]);
      setActivePhotoId(id);
    } else {
      setActivePhotoId(null);
      setFallbackConfig(loadedConfig);
    }
    showNotice('📂 보관함의 사진과 특징·멘트를 스튜디오로 불러왔어요!');
  };

  return (
    <section
      aria-label="하이클래스 활동 멘트 스튜디오"
      onPaste={handlePaste}
      style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
    >
      {/* Header Banner */}
      <div
        className="pastel-panel"
        style={{
          background: 'linear-gradient(135deg, #f5f0ff 0%, #fff4f8 55%, #eefaf6 100%)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div>
          <h2 className="font-display" style={{ margin: 0, fontSize: '1.6rem' }}>
            📸 하이클래스 · 활동 사진 &amp; 계절·특징·멘트 연동 스튜디오
          </h2>
          <p style={{ margin: '5px 0 0', color: '#6b5e70' }}>
            날짜·키워드(눈 놀이, 봄, 비 등)와 아이 특징을 자동으로 읽어 <strong>계절감 있는 자연스러운 멘트</strong>를 사진과 함께 연결해 드려요.
          </p>
        </div>

        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '8px 14px',
            borderRadius: 999,
            background: '#ffffff',
            border: '2px solid #dfd3fb',
            fontWeight: 700,
            fontSize: '0.88rem',
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            checked={autoLinkTraits}
            onChange={(e) => setAutoLinkTraits(e.target.checked)}
          />
          <Link2 size={15} color="#6b49c4" />
          <span>주제에 맞는 아이 특징 자동 연동</span>
        </label>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: 18,
          alignItems: 'start',
        }}
      >
        {/* LEFT: Photo + Season/Mood + Topic + Linked Student Traits + Actions */}
        <div className="pastel-panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* 1. Activity Photo Upload & Queue */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
              <span className="font-heading" style={{ fontSize: '1.08rem' }}>
                1️⃣ 활동 사진 넣기 ({photoQueue.length}장)
              </span>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {activePhoto && (
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ minHeight: 32, padding: '4px 10px', fontSize: '0.8rem', background: '#f5f0ff', borderColor: '#d5c3fa', color: '#5b37b5' }}
                    disabled={aiAnalyzing}
                    onClick={handleAnalyzePhotoWithAi}
                  >
                    <Wand2 size={14} />
                    <span>{aiAnalyzing ? '사진 읽는 중...' : 'AI 사진 자동 읽기'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="icon-btn"
                  style={{ minHeight: 32, padding: '4px 9px', fontSize: '0.78rem' }}
                  onClick={() => setShowAiKeyBox((v) => !v)}
                  title="선택사항: Gemini API 키 설정 시 사진 속 장면을 AI가 자동으로 읽어줍니다"
                >
                  <KeyRound size={13} />
                  <span>AI키</span>
                </button>
              </div>
            </div>

            {showAiKeyBox && (
              <div
                style={{
                  background: '#fcfaff',
                  border: '2px solid #dfd3fb',
                  borderRadius: 16,
                  padding: 12,
                  marginBottom: 10,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#5b37b5' }}>
                  선택사항 · Gemini API 키 (내 브라우저에만 저장되며, 키 없이도 계절·키워드 자동 연동이 동작합니다)
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="password"
                    className="pastel-input"
                    placeholder="AIza... Gemini API 키 입력"
                    value={geminiKey}
                    onChange={(e) => {
                      setGeminiKey(e.target.value);
                      saveGeminiKey(e.target.value);
                    }}
                  />
                  <button
                    type="button"
                    className="btn-3d btn-lavender"
                    style={{ minHeight: 38, whiteSpace: 'nowrap' }}
                    onClick={() => setShowAiKeyBox(false)}
                  >
                    확인
                  </button>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = '';
              }}
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
              }}
              style={{
                border: `2.5px dashed ${isDragging ? '#9370f4' : '#d8c7fc'}`,
                background: isDragging ? '#f3edff' : '#fcfaff',
                borderRadius: 20,
                padding: photoQueue.length > 0 ? '12px 14px' : '22px 16px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#5b37b5' }}>
                <ImagePlus size={20} />
                <span>
                  {photoQueue.length > 0
                    ? '활동 사진 더 추가하기 (드래그 · 파일선택 · Ctrl+V)'
                    : '클릭하거나 활동 사진을 끌어다 놓으세요! (Ctrl+V 가능)'}
                </span>
              </div>
            </div>

            {photoQueue.length > 0 && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                {photoQueue.map((p, idx) => {
                  const isSel = p.id === activePhotoId;
                  return (
                    <div
                      key={p.id}
                      style={{
                        position: 'relative',
                        width: 86,
                        borderRadius: 16,
                        overflow: 'hidden',
                        border: `3px solid ${isSel ? '#8f67ec' : '#eadcd0'}`,
                        boxShadow: isSel ? '0 4px 12px rgba(143, 103, 236, 0.25)' : 'none',
                        background: '#ffffff',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setActivePhotoId(p.id)}
                        style={{ width: '100%', display: 'block', padding: 0 }}
                        title={`사진 ${idx + 1} 선택`}
                      >
                        <img
                          src={p.dataUrl}
                          alt={`활동 사진 ${idx + 1}`}
                          style={{ width: '100%', height: 68, objectFit: 'cover', display: 'block' }}
                        />
                        <div
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            padding: '3px 4px',
                            background: isSel ? '#f3edff' : '#faf5ef',
                            color: isSel ? '#5b37b5' : '#6e5e59',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          사진 {idx + 1}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => removePhoto(p.id)}
                        aria-label="사진 삭제"
                        style={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          background: 'rgba(61,49,46,0.75)',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Topic & Season/Weather Mood */}
          <div>
            <div className="font-heading" style={{ fontSize: '1.05rem', marginBottom: 8 }}>
              2️⃣ 활동 주제 &amp; 계절·날씨 분위기
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {HICLASS_TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`chip-toggle ${current.topic === t ? 'on' : ''}`}
                  onClick={() => updateCurrent({ topic: t, manualDrafts: null })}
                >
                  {t}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="pastel-input"
              placeholder="직접 입력 (예: 하얀 눈 관찰 놀이, 가을 낙엽 줍기)"
              value={current.topic}
              onChange={(e) => updateCurrent({ topic: e.target.value, manualDrafts: null })}
            />

            {/* Weather/Season selector */}
            <div
              style={{
                marginTop: 10,
                background: '#eef8ff',
                border: '1.5px solid #c3e4fc',
                borderRadius: 16,
                padding: '10px 12px',
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#186aa5', marginBottom: 6 }}>
                🌤️ 현재 반영된 계절·날씨: <strong>{generated.moodLabel}</strong>{' '}
                {current.weatherMood === 'auto' && '(날짜·키워드 자동 감지)'}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {WEATHER_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`chip-toggle ${current.weatherMood === m.id ? 'on' : ''}`}
                    style={{ minHeight: 30, padding: '3px 9px', fontSize: '0.8rem' }}
                    onClick={() => updateCurrent({ weatherMood: m.id, manualDrafts: null })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Students & Linked Traits/Notes */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="font-heading" style={{ fontSize: '1.05rem' }}>
                3️⃣ 사진 속 주인공 ({selectedStudents.length}명 선택)
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  style={{ fontSize: '0.82rem', fontWeight: 700, color: '#5b37b5' }}
                  onClick={() => updateCurrent({ selectedIds: students.map((s) => s.id), manualDrafts: null })}
                >
                  전체 선택
                </button>
                <button
                  type="button"
                  style={{ fontSize: '0.82rem', fontWeight: 700, color: '#8a7973' }}
                  onClick={() => updateCurrent({ selectedIds: [], manualDrafts: null })}
                >
                  비우기
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
              {students.map((s) => {
                const active = current.selectedIds.includes(s.id);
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

            {/* Linked Student Profile Traits & Observation Notes */}
            {selectedStudents.length > 0 && (
              <div
                style={{
                  marginTop: 10,
                  background: '#fffbea',
                  border: '2px solid #f5dd7b',
                  borderRadius: 18,
                  padding: '11px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#6b5300', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Link2 size={15} />
                  <span>선택한 아이 기록 · 특징 바로 연동하기</span>
                </div>

                {linkedSuggestions.traitSuggestions.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#7a6200' }}>프로필 특징:</span>
                    {linkedSuggestions.traitSuggestions.map((item) => {
                      const isOn = current.selectedTraits.includes(item.text);
                      return (
                        <button
                          key={`${item.studentName}-${item.text}`}
                          type="button"
                          className={`chip-toggle ${isOn ? 'on' : ''}`}
                          style={{ minHeight: 30, padding: '3px 10px', fontSize: '0.82rem' }}
                          onClick={() => toggleTrait(item.text)}
                        >
                          ✨ {item.studentName}: {item.text}
                        </button>
                      );
                    })}
                  </div>
                )}

                {linkedSuggestions.actionSuggestions.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#7a6200' }}>메모→행동:</span>
                    {linkedSuggestions.actionSuggestions.map((item, idx) => (
                      <button
                        key={`${item.studentName}-act-${idx}`}
                        type="button"
                        className="chip-toggle"
                        style={{ minHeight: 30, padding: '3px 10px', fontSize: '0.82rem', background: '#ffffff' }}
                        onClick={() => updateCurrent({ actionText: item.text, manualDrafts: null })}
                        title={`${item.source} 내용을 행동에 반영`}
                      >
                        📝 [{item.studentName}] {item.text}
                      </button>
                    ))}
                  </div>
                )}

                {selectedStudents.length === 1 && allActiveTraits.length > 0 && onUpdateStudentTraits && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      style={{ fontSize: '0.8rem', fontWeight: 700, color: '#5b37b5', textDecoration: 'underline' }}
                      onClick={() => {
                        const target = selectedStudents[0];
                        const merged = Array.from(new Set([...(target.traits || []), ...allActiveTraits]));
                        onUpdateStudentTraits(target.id, merged);
                        showNotice(`📌 ${target.name} 프로필 특징에 저장했어요!`);
                      }}
                    >
                      현재 특징을 {selectedStudents[0].name} 아이 프로필에 저장
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 4. Traits */}
          <div>
            <div className="font-heading" style={{ fontSize: '1.05rem', marginBottom: 8 }}>
              4️⃣ 아이의 특징 · 활동 포인트 (관형형·명사구 모두 자연스럽게 연동!)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {HICLASS_TRAITS.map((tr) => (
                <button
                  key={tr}
                  type="button"
                  className={`chip-toggle ${current.selectedTraits.includes(tr) ? 'on' : ''}`}
                  onClick={() => toggleTrait(tr)}
                >
                  {tr}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="pastel-input"
              placeholder="직접 입력 (예: 친구와 다정하게 눈 관찰 놀이, 눈을 반짝이며 웃는)"
              value={current.customTrait}
              onChange={(e) => updateCurrent({ customTrait: e.target.value, manualDrafts: null })}
            />
          </div>

          {/* 5. Actions (Subject & Weather synced!) */}
          <div>
            <div className="font-heading" style={{ fontSize: '1.05rem', marginBottom: 8 }}>
              5️⃣ 사진 속에서 했던 행동 ({generated.moodLabel} · {current.topic} 추천)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {recommendedActions.map((act, i) => (
                <button
                  key={act}
                  type="button"
                  className={`chip-toggle ${current.actionText === act ? 'on' : ''}`}
                  onClick={() => updateCurrent({ actionText: act, manualDrafts: null })}
                  title={act}
                >
                  추천 문구 {i + 1}
                </button>
              ))}
            </div>
            <textarea
              className="pastel-textarea"
              rows={2}
              placeholder="아이가 실제로 한 행동이나 말한 대사를 적어주세요!"
              value={current.actionText}
              onChange={(e) => updateCurrent({ actionText: e.target.value, manualDrafts: null })}
            />
          </div>

          {/* 6. Style options */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>문체 선택</label>
              <select
                className="pastel-select"
                value={current.tone}
                onChange={(e) => updateCurrent({ tone: e.target.value, manualDrafts: null })}
              >
                <option value="warm">🌼 따뜻한 담임쌤 말투</option>
                <option value="bubbly">🎈 발랄한 감성 말투</option>
                <option value="observe">🌱 차분한 관찰기록형</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>글 길이</label>
              <select
                className="pastel-select"
                value={current.length}
                onChange={(e) => updateCurrent({ length: e.target.value, manualDrafts: null })}
              >
                <option value="short">짧고 간결하게</option>
                <option value="medium">적당한 길이 (추천)</option>
                <option value="rich">풍성하고 자세하게</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={current.includeClosing}
                onChange={(e) => updateCurrent({ includeClosing: e.target.checked, manualDrafts: null })}
              />
              <span>가정 연계 마무리 인사 포함</span>
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={current.includeHashtags}
                onChange={(e) => updateCurrent({ includeHashtags: e.target.checked, manualDrafts: null })}
              />
              <span>#해시태그 자동 포함</span>
            </label>
          </div>

          <button type="button" className="btn-3d btn-lavender" style={{ width: '100%', minHeight: 50 }} onClick={handleRegenerateAuto}>
            <Sparkles size={19} />
            <span>계절·특징 반영해 멘트 3가지 새로 조합</span>
          </button>
        </div>

        {/* RIGHT: Integrated Photo + Traits + Selected Caption Card + 3 Drafts + Archive */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Integrated Live HiClass Card Preview */}
          <div
            className="pastel-panel"
            style={{
              background: 'linear-gradient(180deg, #ffffff 0%, #fffaf6 100%)',
              borderColor: '#d9c6fb',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h3 className="font-heading" style={{ margin: 0, fontSize: '1.18rem', color: '#5b37b5' }}>
                📱 하이클래스 연동 미리보기 (사진 · 특징 · 선택 시안)
              </h3>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span
                  style={{
                    background: '#eef8ff',
                    color: '#186aa5',
                    padding: '4px 10px',
                    borderRadius: 999,
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  {generated.moodLabel}
                </span>
                <span
                  style={{
                    background: '#f3edff',
                    color: '#5b37b5',
                    padding: '4px 11px',
                    borderRadius: 999,
                    fontSize: '0.82rem',
                    fontWeight: 700,
                  }}
                >
                  {activeDraft?.label} 연결됨
                </span>
              </div>
            </div>

            {/* Integrated Photo Display */}
            {activePhoto ? (
              <div
                style={{
                  position: 'relative',
                  borderRadius: 20,
                  overflow: 'hidden',
                  border: '2.5px solid #ead9CA',
                  background: '#faf4ee',
                }}
              >
                <img
                  src={activePhoto.dataUrl}
                  alt="연동된 활동 사진"
                  style={{ width: '100%', maxHeight: 300, objectFit: 'cover', display: 'block' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    background: 'rgba(255,255,255,0.92)',
                    padding: '4px 12px',
                    borderRadius: 999,
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    border: '1.5px solid #eadcd0',
                  }}
                >
                  {generated.moodLabel.split(' ')[0]} {className} · {current.topic}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: '2px dashed #e5d1c0',
                  background: '#fffaf4',
                  borderRadius: 20,
                  padding: '22px 16px',
                  textAlign: 'center',
                  color: '#8b7770',
                  fontWeight: 700,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <ImagePlus size={26} color="#a582f7" />
                <span>활동 사진을 올리면 이 카드에 사진·아이 특징·선택한 멘트가 함께 묶여요!</span>
              </button>
            )}

            {/* Linked Student Avatars & Traits */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {selectedStudents.map((s) => (
                <span
                  key={s.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    background: '#fff0f3',
                    border: '1.5px solid #ffc4d0',
                    borderRadius: 999,
                    padding: '3px 10px',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    color: '#a82c48',
                  }}
                >
                  <AnimalAvatar avatarId={s.avatarId} size={20} />
                  <span>{s.name}</span>
                </span>
              ))}
              {allActiveTraits.map((tr) => (
                <span
                  key={tr}
                  style={{
                    background: '#f3edff',
                    border: '1.5px solid #d5c3fa',
                    borderRadius: 999,
                    padding: '3px 10px',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#5b37b5',
                  }}
                >
                  ✨ {tr}
                </span>
              ))}
            </div>

            {/* Live Selected Caption Preview */}
            <div
              style={{
                background: '#fffdf9',
                border: '2px solid #f0e2d5',
                borderRadius: 18,
                padding: '12px 15px',
                fontFamily: 'var(--font-hand)',
                fontSize: '1.22rem',
                lineHeight: 1.55,
                whiteSpace: 'pre-wrap',
                color: '#3d312e',
              }}
            >
              {activeDraft?.text}
            </div>

            {/* Integrated Action Bar */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className={`btn-3d ${copiedId === 'integrated' ? 'btn-mint' : 'btn-lavender'}`}
                style={{ flex: 1, minWidth: 130 }}
                onClick={() => handleCopy('integrated', activeDraft?.text || '')}
              >
                {copiedId === 'integrated' ? <Check size={16} /> : <Copy size={16} />}
                <span>{copiedId === 'integrated' ? '멘트 복사됨!' : '선택 멘트 복사'}</span>
              </button>

              <button
                type="button"
                className="btn-3d btn-peach"
                style={{ flex: 1, minWidth: 150 }}
                onClick={() => handleSaveCurrentPost(activeDraft?.text || '')}
              >
                <BookmarkPlus size={16} />
                <span>사진·특징·멘트 보관</span>
              </button>

              <button
                type="button"
                className="btn-3d btn-soft"
                onClick={handleDownloadCard}
                title="사진과 특징·멘트가 합쳐진 PNG 이미지 다운로드"
              >
                <Download size={16} />
                <span>카드 이미지</span>
              </button>
            </div>
          </div>

          {/* 3 Drafts List */}
          <div className="pastel-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h3 className="font-heading" style={{ margin: 0, fontSize: '1.15rem' }}>
                ✨ 생성된 멘트 시안 (누르면 위 사진 카드에 연동!)
              </h3>
              {current.manualDrafts ? (
                <button type="button" className="icon-btn" onClick={handleRegenerateAuto}>
                  <RotateCcw size={14} />
                  <span>자동 연동 복원</span>
                </button>
              ) : (
                <button type="button" className="icon-btn" onClick={handleRegenerateAuto}>
                  <RefreshCw size={14} />
                  <span>다시 조합</span>
                </button>
              )}
            </div>

            {computedDrafts.map((d, idx) => {
              const isSelected = current.selectedDraftIndex === idx;
              return (
                <div
                  key={d.id}
                  style={{
                    background: isSelected ? '#f8f4ff' : '#fcfaff',
                    border: `2.5px solid ${isSelected ? '#9570f5' : '#e5dbfa'}`,
                    borderRadius: 20,
                    padding: 13,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    transition: 'border-color 0.15s, background-color 0.15s',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => updateCurrent({ selectedDraftIndex: idx })}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontFamily: 'var(--font-heading)',
                        color: isSelected ? '#5b37b5' : '#7a6b86',
                        fontSize: '0.98rem',
                        fontWeight: 700,
                      }}
                    >
                      <CheckCircle2 size={17} color={isSelected ? '#6b49c4' : '#c0b3d4'} />
                      <span>{d.label}</span>
                      {isSelected && (
                        <span
                          style={{
                            fontSize: '0.74rem',
                            background: '#6b49c4',
                            color: '#ffffff',
                            padding: '2px 8px',
                            borderRadius: 999,
                          }}
                        >
                          사진과 연동 중
                        </span>
                      )}
                    </button>

                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ minHeight: 34, padding: '4px 10px', fontSize: '0.82rem' }}
                        onClick={() => {
                          updateCurrent({ selectedDraftIndex: idx });
                          handleSaveCurrentPost(d.text);
                        }}
                      >
                        <BookmarkPlus size={14} />
                        <span>보관</span>
                      </button>
                      <button
                        type="button"
                        className={`btn-3d ${copiedId === d.id ? 'btn-mint' : 'btn-lavender'}`}
                        style={{ minHeight: 34, padding: '4px 12px', fontSize: '0.82rem' }}
                        onClick={() => handleCopy(d.id, d.text)}
                      >
                        {copiedId === d.id ? <Check size={14} /> : <Copy size={14} />}
                        <span>{copiedId === d.id ? '복사됨!' : '복사'}</span>
                      </button>
                    </div>
                  </div>

                  <textarea
                    className="pastel-textarea"
                    rows={3}
                    style={{ fontFamily: 'var(--font-hand)', fontSize: '1.16rem', lineHeight: 1.5 }}
                    value={d.text}
                    onFocus={() => {
                      if (current.selectedDraftIndex !== idx) {
                        updateCurrent({ selectedDraftIndex: idx });
                      }
                    }}
                    onChange={(e) => handleEditDraft(idx, e.target.value)}
                  />
                </div>
              );
            })}
          </div>

          {/* Saved History with Photo + Traits + Caption */}
          <div className="pastel-panel">
            <h3 className="font-heading" style={{ marginTop: 0, marginBottom: 12, fontSize: '1.12rem' }}>
              📚 저장된 하이클래스 사진 · 멘트 보관함 ({history.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 380, overflowY: 'auto' }}>
              {history.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: '#fffdf9',
                    border: '2px solid #f0e2d5',
                    borderRadius: 18,
                    padding: 12,
                    display: 'flex',
                    gap: 12,
                    alignItems: 'flex-start',
                  }}
                >
                  {item.photoDataUrl && (
                    <img
                      src={item.photoDataUrl}
                      alt={item.topic}
                      style={{
                        width: 82,
                        height: 82,
                        borderRadius: 14,
                        objectFit: 'cover',
                        flexShrink: 0,
                        border: '2px solid #ead7c6',
                      }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 6,
                        flexWrap: 'wrap',
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#7a6b66' }}>
                        [{item.topic}] {item.studentNames?.join(', ') || '우리 반'} · {item.createdAt}
                      </span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ minHeight: 30, padding: '3px 9px', fontSize: '0.8rem' }}
                          onClick={() => handleLoadFromHistory(item)}
                        >
                          불러오기
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ minHeight: 30, padding: '3px 9px', fontSize: '0.8rem' }}
                          onClick={() => handleCopy(item.id, item.text)}
                        >
                          {copiedId === item.id ? <Check size={13} /> : <Copy size={13} />}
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

                    {item.traits?.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 5 }}>
                        {item.traits.map((tr) => (
                          <span
                            key={tr}
                            style={{
                              fontSize: '0.75rem',
                              background: '#f3edff',
                              color: '#5b37b5',
                              padding: '2px 8px',
                              borderRadius: 999,
                              fontWeight: 700,
                            }}
                          >
                            ✨ {tr}
                          </span>
                        ))}
                      </div>
                    )}

                    <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-hand)', fontSize: '1.1rem' }}>
                      {item.text}
                    </div>
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <div style={{ textAlign: 'center', color: '#9c8b84', padding: 18 }}>
                  사진과 특징을 연결한 멘트의 ‘보관’ 버튼을 누르면 여기에 저장돼요.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {statusNotice && <div className="toast-banner">{statusNotice}</div>}
    </section>
  );
}
