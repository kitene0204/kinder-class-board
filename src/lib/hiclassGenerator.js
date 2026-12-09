import { formatStudentList, givenName, callName, josa } from './josa';

export const HICLASS_TOPICS = [
  '자유놀이',
  '미술·만들기',
  '블록·구성놀이',
  '바깥놀이·산책',
  '눈놀이·겨울놀이',
  '동화·이야기나누기',
  '음률·신체표현',
  '과학·자연탐구',
  '요리활동',
  '생일잔치',
  '안전교육',
  '간식·점심시간',
  '역할놀이',
];

export const WEATHER_MOODS = [
  { id: 'auto', label: '✨ 자동 감지' },
  { id: 'snow', label: '❄️ 눈 오는 날' },
  { id: 'winter', label: '🧣 포근한 겨울' },
  { id: 'spring', label: '🌸 화창한 봄' },
  { id: 'summer', label: '☀️ 시원한 여름' },
  { id: 'autumn', label: '🍂 선선한 가을' },
  { id: 'rain', label: '☔ 비 오는 날' },
  { id: 'indoor', label: '🏠 포근한 교실' },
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

export const SNOW_ACTIONS = [
  '하얀 눈의 촉감을 손끝으로 느껴보고 겨울 자연의 신비로움을 생생하게 살펴보았어요',
  '소복이 쌓인 눈을 만지며 환하게 웃고 다정하게 눈 놀이를 즐겼어요',
  '차가운 눈송이의 느낌을 호기심 가득한 눈빛으로 살펴보고 신나게 이야기 나누었어요',
];

export const TOPIC_ACTIONS_MAP = {
  '자유놀이': [
    '좋아하는 놀잇감을 스스로 골라 친구들과 어울리며 즐겁게 놀이했어요',
    '친구와 순서를 지키며 서로 도와주는 모습이 참 예뻤어요',
    '놀이 공간에서 반짝이는 아이디어를 나누며 웃음꽃을 피웠어요',
  ],
  '미술·만들기': [
    '알록달록한 재료를 정성껏 골라 나만의 개성이 담긴 작품을 멋지게 완성했어요',
    '작은 손끝으로 세심하게 오리고 붙이며 뿌듯하게 작품을 자랑했어요',
    '자유로운 상상력을 발휘해 색감과 모양을 즐겁게 표현해 보았어요',
  ],
  '블록·구성놀이': [
    '블록을 차곡차곡 쌓아 멋진 구조물을 완성하고 성취감을 마음껏 느꼈어요',
    '친구와 블록을 건네주며 힘을 모아 튼튼한 다리와 집을 만들었어요',
    '무너져도 다시 도전하며 창의적인 설계를 끝까지 완성해 냈어요',
  ],
  '바깥놀이·산책': [
    '자연의 바람과 풍경을 온몸으로 느끼며 친구들과 신나게 뛰어놀았어요',
    '주변의 자연물을 살펴보고 발견한 것들을 반짝이는 눈빛으로 이야기했어요',
    '건강한 에너지를 뽐내며 친구들과 어울려 행복한 바깥 시간을 보냈어요',
  ],
  '눈놀이·겨울놀이': SNOW_ACTIONS,
  '동화·이야기나누기': [
    '동화 속 이야기에 푹 빠져 귀를 쫑긋 세우고 재미난 상상을 펼쳐 보았어요',
    '궁금한 점을 손 들어 발표하고 친구의 이야기도 다정하게 귀 기울여 들었어요',
    '이야기를 들은 뒤 느낀 생각과 감정을 또박또박 자신의 말로 표현했어요',
  ],
  '음률·신체표현': [
    '경쾌한 리듬에 맞춰 몸을 크게 움직이며 율동과 노래에 푹 빠져들었어요',
    '악기 소리에 귀 기울이며 친구들과 박자를 맞추어 신나게 연주했어요',
    '음악의 느낌을 온몸으로 자유롭게 표현하며 환한 웃음꽃을 피웠어요',
  ],
  '과학·자연탐구': [
    '직접 만져보고 자세히 관찰하며 자연의 신비로운 변화를 신나게 탐구했어요',
    '"왜 그럴까?" 호기심 가득한 질문을 던지며 스스로 답을 찾아보았어요',
    '오감을 활짝 열고 작은 변화도 놓치지 않으며 흥미롭게 살펴보았어요',
  ],
  '요리활동': [
    '재료를 직접 만지고 냄새도 맡아보며 정성껏 맛있는 요리를 완성했어요',
    '친구와 순서를 나누어 재료를 담으며 즐거운 꼬마 요리사가 되어보았어요',
    '스스로 만든 음식을 맛보며 뿌듯하고 행복한 미소를 지었어요',
  ],
  '생일잔치': [
    '진심 어린 축하 노래와 박수로 친구의 특별한 날을 따뜻하게 빛내주었어요',
    '기쁨을 함께 나누며 서로를 아끼고 사랑하는 예쁜 마음을 보여주었어요',
    '환한 미소로 기념사진을 남기며 소중한 추억을 가득 채웠어요',
  ],
  '안전교육': [
    '선생님 말씀을 집중해서 듣고 생활 속 안전 약속을 몸으로 직접 익혀보았어요',
    '위험한 상황에서는 어떻게 행동해야 하는지 친구들과 역할극으로 연습했어요',
    '나와 친구를 지키는 소중한 약속을 씩씩한 목소리로 함께 다짐했어요',
  ],
  '간식·점심시간': [
    '고른 음식을 감사한 마음으로 꼭꼭 씹어 먹으며 바른 식습관을 실천했어요',
    '식사 예절을 잘 지키고 스스로 식판을 정리하는 기특한 모습을 보여주었어요',
    '친구들과 도란도란 웃으며 맛있고 든든한 식사 시간을 보냈어요',
  ],
  '역할놀이': [
    '멋진 역할로 변신해 친구들과 대사를 주고받으며 상상 속 세계를 펼쳤어요',
    '서로의 입장을 생각하며 배려와 협력이 넘치는 따뜻한 극 놀이를 즐겼어요',
    '소품을 야무지게 활용해 실감 나는 상황극을 신나게 이어갔어요',
  ],
};

export const HICLASS_ACTIONS_QUICK = TOPIC_ACTIONS_MAP['자유놀이'];

export const ALL_PRESET_ACTIONS = new Set([
  ...SNOW_ACTIONS,
  ...Object.values(TOPIC_ACTIONS_MAP).flat(),
]);

export function getRecommendedActions(topic, mood) {
  if (mood === 'snow') {
    if (topic === '눈놀이·겨울놀이') return SNOW_ACTIONS;
    const topicList = TOPIC_ACTIONS_MAP[topic] || [];
    return [SNOW_ACTIONS[0], SNOW_ACTIONS[1], topicList[0] || SNOW_ACTIONS[2]].filter(Boolean);
  }
  return TOPIC_ACTIONS_MAP[topic] || TOPIC_ACTIONS_MAP['자유놀이'];
}

export function detectSeasonMood({
  weatherMood = 'auto',
  selectedDate = '',
  topic = '',
  traits = [],
  customTrait = '',
  actionText = '',
}) {
  if (weatherMood && weatherMood !== 'auto') {
    return weatherMood;
  }
  const combined = `${topic} ${(traits || []).join(' ')} ${customTrait} ${actionText}`;
  if (/(눈사람|눈싸움|눈송이|함박눈|눈밭|눈썰매|눈\s*관찰|눈\s*놀이|눈놀이|첫눈|하얀\s*눈|쌓인\s*눈)/.test(combined)) {
    return 'snow';
  }
  if (/(겨울|산타|크리스마스|트리|목도리|털모자|장갑|썰매)/.test(combined)) {
    return 'winter';
  }
  if (/(빗방울|비\s*오는|비오는|장화|우산|빗물)/.test(combined)) {
    return 'rain';
  }
  if (/(물놀이|수영|물총|여름|얼음|선풍기|수박|바다)/.test(combined)) {
    return 'summer';
  }
  if (/(낙엽|단풍|가을|도토리|허수아비|고구마|코스모스)/.test(combined)) {
    return 'autumn';
  }
  if (/(벚꽃|봄꽃|새싹|나비|봄소풍|개나리|민들레)/.test(combined)) {
    return 'spring';
  }

  const month = Number((selectedDate || '').split('-')[1] || 0);
  if (month === 12 || month === 1 || month === 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'indoor';
}

const MOOD_PROFILES = {
  snow: {
    label: '❄️ 눈 오는 날',
    warmOpening: (cls, topic) => `하얀 눈이 소복이 쌓인 반짝이는 겨울날, 우리 ${cls} 친구들과 '${topic}' 시간을 함께했어요. ❄️`,
    bubblyOpening: (topic) => `우와~! 하얀 눈이 펑펑 온 오늘! 신나는 '${topic}' 시간이었어요! ⛄✨`,
    richOpening: (cls, topic) => `오늘 ${cls} 바깥 풍경과 교실에는 하얀 눈처럼 맑고 환한 웃음소리가 가득 퍼졌어요! ❄️⛄`,
    shortWarmPrefix: (topic) => `하얀 눈과 함께한 '${topic}' 시간! ❄️`,
    observePrefix: (topic) => `겨울 눈 풍경 속에서 진행한 '${topic}' 시간에`,
    storyClosing: '추운 날씨 속에서도 차가운 눈의 감촉과 친구들의 따뜻한 온기가 함께 어우러진 특별한 겨울 추억이었답니다.',
    warmClosing: '추운 날씨에 감기 조심하시고, 집에서 따뜻한 차 한 잔 나누며 오늘 눈 놀이 이야기를 들어보아요. ☕💛',
    bubblyClosing: '추위도 잊게 만드는 아이들의 해맑은 미소, 사진 속에서도 겨울의 반짝임이 느껴지시죠? ⛄💖',
    observeClosing: '계절의 변화를 몸소 느끼고 관찰하며 한 뼘 더 성장한 오늘의 기록을 전해드립니다. ❄️',
    tags: ['#눈놀이', '#겨울추억'],
  },
  winter: {
    label: '🧣 포근한 겨울',
    warmOpening: (cls, topic) => `찬 바람도 잊을 만큼 웃음꽃이 피어난 겨울날, 우리 ${cls} 친구들과 '${topic}' 활동을 함께했어요. 🧣`,
    bubblyOpening: (topic) => `반짝반짝 추운 겨울도 거뜬해요! 오늘은 즐거운 '${topic}' 시간이었어요! ⛄✨`,
    richOpening: (cls, topic) => `차가운 겨울 공기도 우리 ${cls} 아이들의 웃음소리 앞에서는 금세 포근해졌어요! 🧣✨`,
    shortWarmPrefix: (topic) => `포근한 겨울날의 '${topic}' 시간! 🧣`,
    observePrefix: (topic) => `겨울의 정취 속에서 진행한 '${topic}' 시간에`,
    storyClosing: '겨울날의 맑은 공기 속에서 아이들의 호기심과 따뜻한 마음이 차곡차곡 쌓여갔답니다.',
    warmClosing: '추운 겨울 감기 조심하시고, 가정에서도 오늘의 즐거운 이야기를 따뜻하게 나누어 보세요. ☕💛',
    bubblyClosing: '건강하고 씩씩하게 겨울을 즐기는 우리 친구들의 모습, 집에서도 칭찬 듬뿍 보내주세요! ✨💛',
    observeClosing: '계절의 흐름 속에서 스스로 탐색하고 표현하며 성장한 오늘의 모습을 전해드립니다. ❄️',
    tags: ['#겨울이야기', '#포근한겨울'],
  },
  spring: {
    label: '🌸 화창한 봄',
    warmOpening: (cls, topic) => `살랑이는 봄바람이 기분 좋은 하루, 우리 ${cls} 친구들과 '${topic}' 놀이를 함께했어요. 🌸`,
    bubblyOpening: (topic) => `싱그러운 봄빛 가득! 오늘은 신나는 '${topic}' 시간이었어요! 🌷✨`,
    richOpening: (cls, topic) => `오늘 ${cls} 교실에는 활짝 핀 봄꽃처럼 화사한 웃음소리가 가득 퍼졌어요! 🌸🌿`,
    shortWarmPrefix: (topic) => `화창한 봄날의 '${topic}' 시간! 🌸`,
    observePrefix: (topic) => `따스한 봄기운 속에서 진행된 '${topic}' 시간에`,
    storyClosing: '파릇파릇한 새싹처럼 하루가 다르게 자라나는 아이들의 마음이 고스란히 느껴졌답니다.',
    warmClosing: '가정에서도 오늘 어떤 재미있는 일이 있었는지 다정하게 이야기 나누어 보세요. 🌸💛',
    bubblyClosing: '봄날의 햇살보다 빛나는 아이들의 행복한 표정도 사진으로 함께 감상해 주세요! ✨🌷',
    observeClosing: '스스로 탐색하고 표현하며 한 뼘 더 성장한 오늘의 기록을 전해드립니다. 🌱',
    tags: ['#봄날일상', '#새싹같은우리반'],
  },
  summer: {
    label: '☀️ 시원한 여름',
    warmOpening: (cls, topic) => `푸른 초록빛이 싱그러운 여름날, 우리 ${cls} 친구들과 '${topic}' 활동을 함께했어요. ☀️`,
    bubblyOpening: (topic) => `시원하고 활기찬 여름! 오늘은 신나는 '${topic}' 시간이었어요! 🍉💦`,
    richOpening: (cls, topic) => `오늘 ${cls}에는 한여름 태양보다 더 반짝이고 에너지 넘치는 웃음소리가 가득했어요! ☀️🌿`,
    shortWarmPrefix: (topic) => `싱그러운 여름날 '${topic}' 시간! ☀️`,
    observePrefix: (topic) => `여름날의 활기찬 분위기 속에서 진행된 '${topic}' 시간에`,
    storyClosing: '무더위도 잊을 만큼 시원한 웃음과 열정이 가득했던 즐거운 시간이었답니다.',
    warmClosing: '수분 보충 충분히 챙겨주시고, 가정에서도 오늘의 신나는 활동 이야기를 나누어 보세요. 🍉💛',
    bubblyClosing: '에너지 넘치는 아이들의 여름 하루! 시원한 웃음이 사진 너머로도 전해지죠? ✨🌈',
    observeClosing: '활기찬 탐색과 즐거운 참여로 채워진 오늘의 활동 기록을 전해드립니다. 🌿',
    tags: ['#여름이야기', '#시원한하루'],
  },
  autumn: {
    label: '🍂 선선한 가을',
    warmOpening: (cls, topic) => `선선한 가을바람이 기분 좋은 날, 우리 ${cls} 친구들과 '${topic}' 놀이를 함께했어요. 🍂`,
    bubblyOpening: (topic) => `울긋불긋 예쁜 가을! 오늘은 즐거운 '${topic}' 시간이었어요! 🍁✨`,
    richOpening: (cls, topic) => `높고 파란 가을 하늘처럼 맑은 웃음소리가 ${cls} 가득 울려 퍼졌어요! 🍂🌾`,
    shortWarmPrefix: (topic) => `선선한 가을날의 '${topic}' 시간! 🍂`,
    observePrefix: (topic) => `가을의 풍성함 속에서 진행된 '${topic}' 시간에`,
    storyClosing: '알록달록 물든 계절만큼이나 아이들의 생각과 감성도 한층 깊어진 하루였답니다.',
    warmClosing: '일교차가 큰 요즘 감기 조심하시고, 집에서도 오늘 활동 이야기를 도란도란 나누어 보세요. 🍁💛',
    bubblyClosing: '가을 햇살 아래 반짝이는 우리 아이들의 사랑스러운 모습 함께 감상해 주세요! ✨🍂',
    observeClosing: '계절의 변화를 오감으로 느끼며 성장한 오늘의 소중한 기록을 전해드립니다. 🍁',
    tags: ['#가을일상', '#풍성한가을'],
  },
  rain: {
    label: '☔ 비 오는 날',
    warmOpening: (cls, topic) => `톡톡 빗방울 소리가 들려오는 운치 있는 날, 우리 ${cls} 친구들과 '${topic}' 시간을 함께했어요. ☔`,
    bubblyOpening: (topic) => `빗소리도 즐거운 놀이 음악처럼! 오늘은 신나는 '${topic}' 시간이었어요! 🌧️🌈`,
    richOpening: (cls, topic) => `창밖으로 빗방울이 똑똑 내리는 날, ${cls} 안에는 오히려 더욱 아늑하고 즐거운 웃음꽃이 피었어요! ☔💛`,
    shortWarmPrefix: (topic) => `빗소리와 함께한 '${topic}' 시간! ☔`,
    observePrefix: (topic) => `비 오는 날의 차분한 분위기 속에서 진행된 '${topic}' 시간에`,
    storyClosing: '비 오는 날만의 특별한 감성 속에서 친구들과 더욱 오붓하게 마음을 나눈 하루였답니다.',
    warmClosing: '비 오는 날 빗길 안전 조심하시고, 포근한 저녁 시간에 오늘 이야기를 함께 나누어 보세요. ☔💛',
    bubblyClosing: '비도 막지 못하는 우리 반의 해맑은 에너지! 사진 속 반짝이는 미소도 함께 보세요! 🌈✨',
    observeClosing: '차분한 몰입과 즐거운 표현이 돋보였던 오늘의 활동 기록을 전해드립니다. 💧',
    tags: ['#비오는날', '#아늑한교실'],
  },
  indoor: {
    label: '🏠 포근한 교실',
    warmOpening: (cls, topic) => `도란도란 웃음이 가득한 우리 ${cls} 교실에서 '${topic}' 놀이를 함께했어요. 🏠`,
    bubblyOpening: (topic) => `짝짝짝! 오늘 우리 반의 즐거운 '${topic}' 시간이었어요! 🎉✨`,
    richOpening: (cls, topic) => `오늘 ${cls} 교실에는 '${topic}' 활동의 즐거운 웃음소리가 가득 퍼졌어요! ✨🌈`,
    shortWarmPrefix: (topic) => `우리 반 '${topic}' 시간! ✨`,
    observePrefix: (topic) => `오늘 '${topic}' 시간에`,
    storyClosing: '작은 손끝과 환한 웃음에서 하루가 다르게 자라나는 예쁜 마음이 느껴졌답니다.',
    warmClosing: '가정에서도 오늘 어떤 재미있는 일이 있었는지 다정하게 이야기 나누어 보세요. 💛',
    bubblyClosing: '아이들의 반짝이는 오늘 하루, 사진 속 행복한 표정도 함께 감상해 주세요! ✨🌈',
    observeClosing: '스스로 탐색하고 표현하며 한 뼘 더 성장한 오늘의 기록을 전해드립니다. 🌱',
    tags: ['#우리반교실', '#즐거운놀이'],
  },
};

const MODIFIER_END_RE =
  /(는|한|운|인|은|런|쁜|좋은|높은|많은|밝은|멋진|예쁜|따뜻한|활발한|씩씩한|다정한|행복한|차분한|꼼꼼한|귀여운|사랑스러운)$/;

/**
 * 입력된 특징/설명 구문을 문법 역할에 따라 분류합니다:
 * - modifiers: 이름 앞에 자연스럽게 붙는 관형형 ("눈을 반짝이며 집중하는")
 * - activityPhrases: 활동/상황 명사구 ("친구와 다정하게 눈 관찰 놀이" -> "친구와 다정하게 눈 관찰 놀이를 즐기며")
 */
function partitionTraits(traitList) {
  const modifiers = [];
  const activityPhrases = [];

  for (const raw of traitList) {
    const t = (raw || '').trim();
    if (!t) continue;
    if (MODIFIER_END_RE.test(t)) {
      modifiers.push(t);
    } else if (/(하며|하면서|하고|해서|하여|보이며|나누며|웃으며|즐기며)$/.test(t)) {
      activityPhrases.push(t);
    } else if (/(놀이|활동|체험|관찰|산책|만들기|탐구|게임|표현|시간|놀이중)$/.test(t)) {
      const cleaned = t.replace(/중$/, '').trim();
      activityPhrases.push(`${josa(cleaned, '을/를')} 즐기며`);
    } else {
      activityPhrases.push(`${josa(t, '으로/로')} 함께하며`);
    }
  }

  return { modifiers, activityPhrases };
}

function cleanSentenceEnd(text) {
  const s = (text || '').trim();
  if (!s) return '';
  if (/[.!?~]$/.test(s)) return s;
  return `${s}.`;
}

function makeHashtags(className, topic, names, moodProfile) {
  const cleanTopic = (topic || '오늘의활동').replace(/[·\s/]+/g, '');
  const cleanClass = (className || '우리반').replace(/\s+/g, '');
  const base = [
    `#${cleanClass}`,
    `#${cleanTopic}`,
    ...(moodProfile?.tags || []),
    '#유치원일상',
  ];
  if (names.length === 1) {
    base.push(`#${givenName(names[0])}`);
  }
  return Array.from(new Set(base)).join(' ');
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
 * 주제와 관련된 프로필 특징만 골라 자동 연동합니다 (예: 미술 활동이 아닐 때 '그림 그리기'가 자동 끼어드는 현상 방지).
 */
export function filterRelevantProfileTraits(profileTraits = [], topic = '', mood = 'indoor') {
  const topicKeywords = {
    '미술·만들기': /(그림|그리기|색칠|만들기|오리기|야무진|창의)/,
    '블록·구성놀이': /(블록|쌓기|만들기|집중|창의)/,
    '바깥놀이·산책': /(바깥|달리기|산책|씩씩|밝게|자연)/,
    '눈놀이·겨울놀이': /(눈|겨울|바깥|호기심|씩씩|다정)/,
    '과학·자연탐구': /(호기심|관찰|탐구|질문|집중|자연)/,
    '동화·이야기나누기': /(동화|이야기|발표|적극|경청)/,
    '음률·신체표현': /(노래|율동|표정|밝은|활발|리듬)/,
  };
  const pattern = topicKeywords[topic];
  return profileTraits.filter((tr) => {
    if (mood === 'snow' && /(그림|색칠|블록)/.test(tr)) return false;
    if (pattern) return pattern.test(tr);
    // 일반 성격/태도 특징만 자동 선택 (특정 교구 전용 특징 제외)
    return !/(그림|그리기|블록|우유|간식|낮잠)/.test(tr);
  });
}

/**
 * 계절·날씨·주제·한국어 문법(관형형 vs 명사구)까지 자연스럽게 연동된 3가지 멘트 시안을 생성합니다.
 */
export function generateHiClassDrafts({
  className = '햇살반',
  topic = '자유놀이',
  studentNames = [],
  traits = [],
  customTrait = '',
  actionText = '',
  hasPhoto = false,
  weatherMood = 'auto',
  selectedDate = '',
  tone = 'warm', // 'warm' | 'bubbly' | 'observe'
  length = 'medium', // 'short' | 'medium' | 'rich'
  includeClosing = true,
  includeHashtags = true,
}) {
  const resolvedMood = detectSeasonMood({
    weatherMood,
    selectedDate,
    topic,
    traits,
    customTrait,
    actionText,
  });
  const moodProfile = MOOD_PROFILES[resolvedMood] || MOOD_PROFILES.indoor;

  const cleanNames = studentNames.filter(Boolean);
  const subjectText = formatStudentList(cleanNames, true);
  const subjectWithTopicParticle = josa(subjectText, '은/는');
  const subjectWithSubjParticle = josa(subjectText, '이/가');
  const firstChild = cleanNames.length > 0 ? callName(givenName(cleanNames[0])) : '친구들';

  const traitList = [...traits, customTrait.trim()].filter(Boolean);
  const { modifiers, activityPhrases } = partitionTraits(traitList);

  const modifierPhrase = modifiers.length > 0 ? modifiers.join(', ') : '';
  const activityLead = activityPhrases.length > 0 ? `${activityPhrases.join(' ')} ` : '';

  const fallbackAction = getRecommendedActions(topic, resolvedMood)[0];
  const rawAction = actionText.trim() || fallbackAction;
  const actionDone = cleanSentenceEnd(rawAction);

  const tags = includeHashtags ? `\n\n${makeHashtags(className, topic, cleanNames, moodProfile)}` : '';
  const photoHint = hasPhoto ? '사진 속 ' : '';

  const subjectWithModifierTopic = modifierPhrase
    ? `${photoHint}${modifierPhrase} ${subjectWithTopicParticle}`
    : `${photoHint}${subjectWithTopicParticle}`;

  const subjectWithModifierSubj = modifierPhrase
    ? `${photoHint}${modifierPhrase} ${subjectWithSubjParticle}`
    : `${photoHint}${subjectWithSubjParticle}`;

  const closings = {
    a: includeClosing ? ` ${moodProfile.warmClosing}` : '',
    b: includeClosing ? ` ${moodProfile.bubblyClosing}` : '',
    c: includeClosing ? ` ${moodProfile.observeClosing}` : '',
  };

  // 시안 1: 계절/날씨·문체 중심 정석형
  let draft1 = '';
  if (tone === 'warm') {
    draft1 =
      length === 'short'
        ? `${moodProfile.shortWarmPrefix(topic)} ${subjectWithModifierSubj} ${activityLead}${actionDone}${closings.a}${tags}`
        : length === 'medium'
          ? `${moodProfile.warmOpening(className, topic)}\n${subjectWithModifierTopic} ${activityLead}${actionDone} ${moodProfile.storyClosing}${closings.a}${tags}`
          : `${moodProfile.richOpening(className, topic)}\n특히 ${subjectWithModifierTopic} 활동 내내 ${activityLead}${actionDone}\n${moodProfile.storyClosing} 스스로 주변을 살피고 친구들과 기쁨을 나누는 모습에 선생님도 큰 감동을 받았답니다.${closings.a}${tags}`;
  } else if (tone === 'bubbly') {
    draft1 =
      length === 'short'
        ? `짜잔~! ${moodProfile.shortWarmPrefix(topic)} ${subjectWithModifierSubj} ${activityLead}${actionDone}${closings.b}${tags}`
        : length === 'medium'
          ? `${moodProfile.bubblyOpening(topic)}\n${subjectWithModifierTopic} ${activityLead}${actionDone} 사진만 보아도 그 순간의 생생한 웃음소리가 고스란히 전해지죠?${closings.b}${tags}`
          : `두근두근! ${moodProfile.bubblyOpening(topic)}\n${subjectWithModifierTopic} 시작부터 끝까지 신이 나서 ${activityLead}${actionDone}\n친구들과 눈을 맞추며 환하게 웃던 그 순간이 정말 사랑스러웠답니다!${closings.b}${tags}`;
  } else {
    draft1 =
      length === 'short'
        ? `[${topic} 활동 기록] ${subjectWithModifierTopic} ${activityLead}${actionDone}${tags}`
        : length === 'medium'
          ? `${moodProfile.observePrefix(topic)} ${subjectWithModifierTopic} ${activityLead}${actionDone} 활동 과정에서 스스로 탐색하고 표현하려는 집중력이 돋보인 유익한 시간이었습니다.${closings.c}${tags}`
          : `${moodProfile.observePrefix(topic)} 아이들의 주도적인 탐색이 돋보였습니다. ${subjectWithModifierTopic} 호기심을 바탕으로 ${activityLead}${actionDone} 친구들의 반응에 귀 기울이며 협력하는 태도를 통해 한 단계 더 성장한 모습을 확인할 수 있었습니다.${closings.c}${tags}`;
  }

  // 시안 2: 감성 순간 기록형
  const draft2 =
    length === 'short'
      ? `${moodProfile.shortWarmPrefix(topic)} ${subjectWithModifierSubj} ${activityLead}${actionDone}${tags}`
      : `오늘 '${topic}' 활동 속 ${firstChild}${cleanNames.length > 1 ? ' 등 우리 친구들' : ''}의 소중한 순간을 담았어요! 📷\n${subjectWithModifierTopic} ${activityLead}${actionDone}\n${moodProfile.storyClosing}${closings.b}${tags}`;

  // 시안 3: 학부모 칭찬·소통형
  const praiseMoodTag = resolvedMood === 'snow' ? '겨울 눈 세상 속' : `오늘의 '${topic}'`;
  const draft3 =
    length === 'short'
      ? `우리 ${className} ${praiseMoodTag}! ${subjectWithModifierTopic} ${activityLead}${actionDone} 칭찬 듬뿍 보내주세요 💕${tags}`
      : `사랑스러운 ${subjectText}의 '${topic}' 활동 소식 전해드려요! 💌\n${subjectWithModifierTopic} ${activityLead}${actionDone}\n해맑게 웃으며 즐기던 모습이 어찌나 예쁘고 대견하던지요. 하원 후 꼭 안아주며 오늘 있었던 즐거운 이야기를 들어보아요!${closings.c}${tags}`;

  return {
    resolvedMood,
    moodLabel: moodProfile.label,
    drafts: [
      { id: 'draft-1', label: '시안 1 · 추천 담임 멘트', text: draft1 },
      { id: 'draft-2', label: '시안 2 · 따뜻한 순간 기록', text: draft2 },
      { id: 'draft-3', label: '시안 3 · 학부모 칭찬·소통형', text: draft3 },
    ],
  };
}
