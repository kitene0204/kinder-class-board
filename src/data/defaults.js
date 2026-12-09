export const AVATAR_OPTIONS = [
  { id: 'rabbit', label: '토끼', emoji: '🐰', bg: '#FFE8EF', accent: '#FF8FA3' },
  { id: 'bear', label: '곰돌이', emoji: '🐻', bg: '#FFF0DF', accent: '#E89B5B' },
  { id: 'chick', label: '병아리', emoji: '🐥', bg: '#FFF8D6', accent: '#F2B830' },
  { id: 'cat', label: '고양이', emoji: '🐱', bg: '#F4ECFF', accent: '#A882F5' },
  { id: 'puppy', label: '강아지', emoji: '🐶', bg: '#EBF7FF', accent: '#62B6EF' },
  { id: 'fox', label: '여우', emoji: '🦊', bg: '#FFEBE0', accent: '#FF8C5A' },
  { id: 'panda', label: '판다', emoji: '🐼', bg: '#EFFBF6', accent: '#48C29F' },
  { id: 'koala', label: '코알라', emoji: '🐨', bg: '#EEF4FA', accent: '#7CA3C8' },
  { id: 'squirrel', label: '다람쥐', emoji: '🐿️', bg: '#FFF2E6', accent: '#D88B4B' },
  { id: 'penguin', label: '펭귄', emoji: '🐧', bg: '#E8F7FF', accent: '#5AA9E6' },
  { id: 'dino', label: '아기공룡', emoji: '🦖', bg: '#EAFAEE', accent: '#5EC47D' },
  { id: 'otter', label: '해달', emoji: '🦦', bg: '#FDF3E7', accent: '#C68E58' },
];

export const DEFAULT_CHECKLIST_ITEMS = [
  { id: 'spoon', label: '수저통', emoji: '🥄', color: '#FFE8EF' },
  { id: 'bottle', label: '물통', emoji: '💧', color: '#E8F6FF' },
  { id: 'notebook', label: '원아수첩', emoji: '📓', color: '#FFF7D6' },
  { id: 'blanket', label: '낮잠이불', emoji: '🛏️', color: '#F3EDFF' },
  { id: 'clothes', label: '여벌옷', emoji: '👕', color: '#E8FBF4' },
];

export const PICKUP_OPTIONS = ['도보 하원', '차량 1호차', '차량 2호차', '방과후 돌봄', '가족 하원'];

export const MED_TIME_SLOTS = ['오전 간식 후', '점심 식전', '점심 식후', '오후 간식 후', '하원 전'];

export const NOTE_TAGS = ['#기분', '#식사', '#낮잠', '#건강', '#교우관계', '#학부모요청', '#칭찬'];

export function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyMed() {
  return {
    needed: false,
    timeSlot: '점심 식후',
    medicineName: '',
    dosageMemo: '',
    hasForm: false,
    given: false,
    givenAt: null,
  };
}

export function createInitialClassroomState() {
  const today = getTodayStr();
  const students = [
    {
      id: 'st-1',
      number: 1,
      name: '김서아',
      avatarId: 'rabbit',
      pickup: '도보 하원',
      allergies: [],
      traits: ['그림 그리기를 좋아하는', '정리정돈을 즐겨 하는'],
      pinnedNote: '그림 그리기를 아주 좋아하고 정리정돈 도우미를 즐겨 해요.',
      notes: [
        { id: 'n-1', date: today, tag: '#칭찬', content: '아침에 친구 우산 정리하는 걸 먼저 도와주었어요.', createdAt: '09:15' },
      ],
    },
    {
      id: 'st-2',
      number: 2,
      name: '박민준',
      avatarId: 'bear',
      pickup: '차량 1호차',
      allergies: ['복숭아'],
      traits: ['이야기 나누기에 적극적인', '밝게 인사하는'],
      pinnedNote: '점심 먹고 물약(콧물약) 1포 복용 확인 필요! 복숭아 간식 제외하기.',
      notes: [
        { id: 'n-2', date: today, tag: '#학부모요청', content: '어제 저녁부터 콧물이 살짝 있어 점심 식후 약 부탁하셨어요.', createdAt: '08:50' },
      ],
    },
    {
      id: 'st-3',
      number: 3,
      name: '이하윤',
      avatarId: 'chick',
      pickup: '방과후 돌봄',
      allergies: [],
      pinnedNote: '낮잠 시간 전 화장실 한 번 더 가도록 부드럽게 안내해주세요.',
      notes: [],
    },
    {
      id: 'st-4',
      number: 4,
      name: '최도윤',
      avatarId: 'fox',
      pickup: '차량 2호차',
      allergies: ['땅콩'],
      traits: ['블록 쌓기 집중력이 높은', '창의적인 아이디어를 내는'],
      pinnedNote: '블록 쌓기 집중력이 아주 좋아요. 견과류 간식 주의!',
      notes: [],
    },
    {
      id: 'st-5',
      number: 5,
      name: '정지우',
      avatarId: 'cat',
      pickup: '도보 하원',
      allergies: [],
      pinnedNote: '오전 간식 후 가루약 복용(물 넉넉히). 이야기 나누기 발표 의욕 최고!',
      notes: [],
    },
    {
      id: 'st-6',
      number: 6,
      name: '강예준',
      avatarId: 'dino',
      pickup: '차량 1호차',
      allergies: [],
      pinnedNote: '바깥놀이 때 공룡 찾기를 좋아하고 달리기가 빨라요.',
      notes: [],
    },
    {
      id: 'st-7',
      number: 7,
      name: '윤채원',
      avatarId: 'panda',
      pickup: '가족 하원',
      allergies: ['우유'],
      pinnedNote: '유제품 대체 두유 제공 확인. 동화 구연에 몰입을 잘해요.',
      notes: [],
    },
    {
      id: 'st-8',
      number: 8,
      name: '조시우',
      avatarId: 'puppy',
      pickup: '차량 2호차',
      allergies: [],
      pinnedNote: '처음 낯선 활동은 1~2분 지켜본 뒤 참여하면 훨씬 즐거워해요.',
      notes: [],
    },
    {
      id: 'st-9',
      number: 9,
      name: '한수빈',
      avatarId: 'penguin',
      pickup: '방과후 돌봄',
      allergies: [],
      pinnedNote: '노래와 율동 시간에 표정이 아주 밝고 친구들을 잘 챙겨요.',
      notes: [],
    },
    {
      id: 'st-10',
      number: 10,
      name: '임태오',
      avatarId: 'otter',
      pickup: '도보 하원',
      allergies: [],
      pinnedNote: '물통 마시는 걸 가끔 잊어서 중간 휴식마다 한 번씩 챙겨주세요.',
      notes: [],
    },
  ];

  const todayRecord = {};
  students.forEach((s, idx) => {
    todayRecord[s.id] = {
      present: idx < 3,
      checkedInAt: idx < 3 ? '09:05' : null,
      items: {
        spoon: idx < 2,
        bottle: idx < 3,
        notebook: idx === 0,
        blanket: idx === 1,
        clothes: false,
      },
      medicine:
        s.id === 'st-2'
          ? {
              needed: true,
              timeSlot: '점심 식후',
              medicineName: '코감기 물약',
              dosageMemo: '1포 5ml (상온 보관)',
              hasForm: true,
              given: false,
              givenAt: null,
            }
          : s.id === 'st-5'
            ? {
                needed: true,
                timeSlot: '오전 간식 후',
                medicineName: '목감기 가루약',
                dosageMemo: '물과 함께 1포',
                hasForm: true,
                given: false,
                givenAt: null,
              }
            : createEmptyMed(),
    };
  });

  return {
    className: '햇살반',
    updatedAt: Date.now(),
    revision: 1,
    lastClientId: 'seed',
    checklistItems: DEFAULT_CHECKLIST_ITEMS,
    students,
    dailyRecords: {
      [today]: todayRecord,
    },
    hiclassHistory: [
      {
        id: 'hc-1',
        createdAt: `${today} 11:20`,
        topic: '블록·구성놀이',
        studentNames: ['김서아', '최도윤'],
        traits: ['눈을 반짝이며 집중하는', '친구와 다정하게 협력하는'],
        tone: 'warm',
        text: '오늘은 알록달록한 나무 블록으로 우리 반만의 멋진 마을을 만들어 보았어요! 서아와 도윤이가 서로 블록을 건네주며 높은 다리를 완성하고 환하게 웃는 모습이 정말 사랑스러웠답니다. 💛 #유치원일상 #햇살반 #블록놀이',
      },
    ],
    settings: {
      hideSensitiveOnKidsBoard: true,
      soundEnabled: true,
      fontPreset: 'default',
    },
  };
}
