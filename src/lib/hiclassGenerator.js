import { formatStudentList, givenName, callName, josa } from './josa';

export const HICLASS_TOPICS = [
  '자유놀이',
  '미술·만들기',
  '블록·구성놀이',
  '바깥놀이·산책',
  '동화·이야기나누기',
  '음률·신체표현',
  '과학·자연탐구',
  '요리활동',
  '생일잔치',
  '안전교육',
  '간식·점심시간',
  '역할놀이',
];

export const HICLASS_TRAITS = [
  '눈을 반짝이며 집중하는',
  '환하게 미소 지으며 즐기는',
  '친구와 다정하게 협력하는',
  '끝까지 스스로 해내려는',
  '호기심 가득한 질문이 많은',
  '씩씩하고 활발한 에너지를 뽐내는',
  '야무진 손끝으로 꼼꼼하게 만드는',
  '창의적인 아이디어를 톡톡 내는',
];

export const HICLASS_ACTIONS_QUICK = [
  '알록달록한 색깔을 고르며 나만의 작품을 멋지게 완성했어요',
  '친구들과 순서를 지키며 서로 도와주는 모습이 참 예뻤어요',
  '궁금한 점을 손 들어 발표하고 친구 이야기도 귀 기울여 들었어요',
  '직접 만져보고 관찰하며 새로운 발견을 신나게 이야기했어요',
  '몸을 크게 움직이며 율동과 놀이에 푹 빠져 웃음꽃이 피었어요',
  '블록을 높이 쌓았다가 다시 도전하며 끝까지 포기하지 않았어요',
];

function cleanSentenceEnd(text) {
  const s = (text || '').trim();
  if (!s) return '';
  if (/[.!?~]$/.test(s)) return s;
  return `${s}.`;
}

function makeHashtags(className, topic, names) {
  const cleanTopic = (topic || '오늘의활동').replace(/[·\s/]+/g, '');
  const cleanClass = (className || '우리반').replace(/\s+/g, '');
  const base = [`#${cleanClass}`, `#${cleanTopic}`, '#유치원일상', '#도담도담성장기록'];
  if (names.length === 1) {
    base.push(`#${givenName(names[0])}`);
  }
  return base.join(' ');
}

/**
 * 선택된 아이들의 프로필 특징(traits), 고정 특이사항(pinnedNote), 관찰 메모(notes)에서
 * 하이클래스 멘트에 바로 연동할 수 있는 추천 특징/행동 항목을 추출합니다.
 */
export function extractStudentLinkedSuggestions(students = []) {
  const traitSuggestions = [];
  const actionSuggestions = [];
  const seenTraits = new Set();
  const seenActions = new Set();

  for (const st of students) {
    for (const tr of st.traits || []) {
      const clean = tr.trim();
      if (clean && !seenTraits.has(clean)) {
        seenTraits.add(clean);
        traitSuggestions.push({ studentName: st.name, text: clean, source: '프로필 특징' });
      }
    }
    if (st.pinnedNote && st.pinnedNote.trim()) {
      const firstSentence = st.pinnedNote.trim().split(/[.!?]\s+/)[0].trim();
      if (firstSentence && firstSentence.length <= 42 && !seenActions.has(firstSentence)) {
        seenActions.add(firstSentence);
        actionSuggestions.push({
          studentName: st.name,
          text: firstSentence,
          source: '고정 특이사항',
        });
      }
    }
    for (const n of (st.notes || []).slice(0, 2)) {
      const content = (n.content || '').trim();
      if (content && !seenActions.has(content)) {
        seenActions.add(content);
        actionSuggestions.push({
          studentName: st.name,
          text: content,
          source: `${n.tag || '#관찰'} (${n.date})`,
        });
      }
    }
  }
  return { traitSuggestions, actionSuggestions };
}

/**
 * 3가지 문체/구성으로 하이클래스 사진 멘트 3개 시안을 동시에 생성합니다.
 */
export function generateHiClassDrafts({
  className = '햇살반',
  topic = '자유놀이',
  studentNames = [],
  traits = [],
  customTrait = '',
  actionText = '',
  hasPhoto = false,
  tone = 'warm', // 'warm' | 'bubbly' | 'observe'
  length = 'medium', // 'short' | 'medium' | 'rich'
  includeClosing = true,
  includeHashtags = true,
}) {
  const cleanNames = studentNames.filter(Boolean);
  const subjectText = formatStudentList(cleanNames, true);
  const subjectWithTopicParticle = josa(subjectText, '은/는');
  const subjectWithSubjParticle = josa(subjectText, '이/가');
  const firstChild = cleanNames.length > 0 ? callName(givenName(cleanNames[0])) : '친구들';

  const traitList = [...traits, customTrait.trim()].filter(Boolean);
  const traitPhrase = traitList.length > 0 ? traitList.join(', ') : '반짝반짝 빛나는 모습으로 참여하는';

  const rawAction =
    actionText.trim() ||
    `${topic} 활동에 즐겁게 참여하며 친구들과 따뜻한 추억을 만들었어요`;
  const actionDone = cleanSentenceEnd(rawAction);

  const tags = includeHashtags ? `\n\n${makeHashtags(className, topic, cleanNames)}` : '';
  const photoHint = hasPhoto ? '사진 속 ' : '';

  const closingByTone = {
    warm: '가정에서도 오늘 어떤 재미있는 일이 있었는지 다정하게 이야기 나누어 보세요. 💛',
    bubbly: '아이들의 반짝이는 오늘 하루, 사진 속 행복한 표정도 함께 감상해 주세요! ✨🌈',
    observe: '스스로 탐색하고 표현하며 한 뼘 더 성장한 오늘의 기록을 전해드립니다. 🌱',
  };

  const closings = {
    a: includeClosing ? ` ${closingByTone[tone]}` : '',
    b: includeClosing ? ` 집에서도 오늘 활동을 떠올리며 도란도란 이야기 나누어 보아요. 😊` : '',
    c: includeClosing ? ` 내일도 즐거운 놀이와 따뜻한 웃음으로 함께할게요! 🌸` : '',
  };

  // 시안 1: 선택한 문체 중심의 정석형
  let draft1 = '';
  if (tone === 'warm') {
    draft1 =
      length === 'short'
        ? `오늘은 '${topic}' 시간을 가졌어요! ${photoHint}${traitPhrase} ${subjectWithSubjParticle} ${actionDone}${closings.a}${tags}`
        : length === 'medium'
          ? `따스한 하루, 우리 ${className} 친구들과 '${topic}' 놀이를 함께했어요. 🌼\n${photoHint}${traitPhrase} ${subjectWithTopicParticle} ${actionDone} 작은 손끝과 환한 웃음에서 하루가 다르게 자라나는 마음이 느껴졌답니다.${closings.a}${tags}`
          : `오늘 ${className} 교실에는 '${topic}' 활동의 즐거운 웃음소리가 가득 퍼졌어요! 🌷\n특히 ${photoHint}${traitPhrase} ${subjectWithTopicParticle} 활동 내내 눈을 반짝이며 ${actionDone}\n놀이를 마친 뒤에도 스스로 주변을 정리하고 친구들과 소감을 나누는 기특한 모습에 선생님도 큰 감동을 받았답니다.${closings.a}${tags}`;
  } else if (tone === 'bubbly') {
    draft1 =
      length === 'short'
        ? `짜잔~! 오늘의 '${topic}' 하이라이트! 🎉 ${photoHint}${subjectWithSubjParticle} ${actionDone}${closings.b}${tags}`
        : length === 'medium'
          ? `우와! 오늘은 신나는 '${topic}' 시간이었어요! 🎈\n${photoHint}${traitPhrase} ${subjectWithTopicParticle} ${actionDone} 사진만 보아도 그 순간의 활기찬 에너지가 고스란히 전해지죠?${closings.b}${tags}`
          : `두근두근! 오늘 ${className}의 '${topic}' 놀이 현장을 살짝 공개합니다! 📸✨\n${photoHint}${traitPhrase} ${subjectWithTopicParticle} 시작부터 끝까지 신이 나서 ${actionDone}\n서로의 작품을 보며 "우와, 멋지다!" 하고 칭찬해 주는 모습까지 정말 사랑스러운 하루였어요!${closings.b}${tags}`;
  } else {
    draft1 =
      length === 'short'
        ? `[${topic} 활동 기록] ${photoHint}${subjectWithTopicParticle} ${traitPhrase} 태도로 ${actionDone}${tags}`
        : length === 'medium'
          ? `오늘 '${topic}' 시간에 ${photoHint}${subjectWithTopicParticle} ${traitPhrase} 모습을 보여주었습니다. ${actionDone} 놀이 과정에서 스스로 시도하고 표현하려는 집중력이 돋보인 유익한 시간이었습니다.${closings.c}${tags}`
          : `오늘 ${className} '${topic}' 활동에서는 아이들의 주도적인 탐색이 빛났습니다. ${photoHint}${traitPhrase} ${subjectWithTopicParticle} 호기심을 바탕으로 ${actionDone} 친구들의 의견에 귀를 기울이며 협력하는 태도를 통해 한 단계 더 성장한 모습을 확인할 수 있었습니다.${closings.c}${tags}`;
  }

  // 시안 2: 감성 스토리텔링형
  const draft2 =
    length === 'short'
      ? `오늘 '${topic}' 활동에서 ${photoHint}${subjectWithSubjParticle} ${traitPhrase} 모습으로 반짝였어요! ${actionDone}${tags}`
      : `오늘 '${topic}' 활동 속 ${firstChild}${cleanNames.length > 1 ? ' 등 우리 친구들' : ''}의 행복한 순간을 담았어요! 📷\n${traitPhrase} ${subjectWithTopicParticle} ${actionDone}\n찰칵 찍힌 사진 한 장 한 장마다 오늘의 설렘과 성장이 가득 담겨 있답니다.${closings.b}${tags}`;

  // 시안 3: 부모님 소통·칭찬형
  const draft3 =
    length === 'short'
      ? `우리 ${className} '${topic}' 시간! ${subjectWithTopicParticle} ${actionDone} 칭찬 듬뿍 보내주세요 💕${tags}`
      : `사랑스러운 ${subjectText}의 '${topic}' 활동 소식 전해드려요! 🍀\n평소에도 사랑스럽지만 오늘은 특히 ${traitPhrase} 모습으로 ${actionDone}\n스스로 해낸 뒤 뿌듯하게 웃던 모습이 얼마나 대견하던지요. 오늘 하원하면 "오늘 정말 멋졌대~" 하고 꼭 안아주세요!${closings.c}${tags}`;

  return [
    { id: 'draft-1', label: '시안 1 · 추천 담임 멘트', text: draft1 },
    { id: 'draft-2', label: '시안 2 · 따뜻한 순간 기록', text: draft2 },
    { id: 'draft-3', label: '시안 3 · 학부모 칭찬·소통형', text: draft3 },
  ];
}
