/**
 * 한국어 받침(종성) 판별 및 조사 자동 연결 유틸리티
 */
export function hasBatchim(word) {
  if (!word || typeof word !== 'string') return false;
  const trimmed = word.trim();
  if (!trimmed) return false;
  const ch = trimmed.charCodeAt(trimmed.length - 1);
  if (ch >= 0xac00 && ch <= 0xd7a3) {
    return (ch - 0xac00) % 28 !== 0;
  }
  // 숫자나 영어 등 예외 처리
  const last = trimmed[trimmed.length - 1];
  return ['0', '1', '3', '6', '7', '8', 'l', 'm', 'n', 'r'].includes(last.toLowerCase());
}

/** 성을 떼고 이름만 친근하게 부를 때 사용 (예: 김서아 -> 서아, 박민준 -> 민준) */
export function givenName(fullName) {
  const s = (fullName || '').trim();
  if (s.length >= 3 && s.length <= 4) {
    return s.slice(1);
  }
  return s;
}

/** 호격 접미사 붙이기 (받침 있으면 '이' 추가: 민준 -> 민준이, 서아 -> 서아) */
export function callName(name) {
  const s = (name || '').trim();
  if (!s) return '';
  return hasBatchim(s) ? `${s}이` : s;
}

export function josa(word, pair) {
  const s = (word || '').trim();
  if (!s) return '';
  const batchim = hasBatchim(s);
  switch (pair) {
    case '은/는':
      return `${s}${batchim ? '은' : '는'}`;
    case '이/가':
      return `${s}${batchim ? '이' : '가'}`;
    case '을/를':
      return `${s}${batchim ? '을' : '를'}`;
    case '와/과':
      return `${s}${batchim ? '과' : '와'}`;
    case '아/야':
      return `${s}${batchim ? '아' : '야'}`;
    case '이랑/랑':
      return `${s}${batchim ? '이랑' : '랑'}`;
    case '으로/로': {
      if (!batchim) return `${s}로`;
      const code = s.charCodeAt(s.length - 1);
      // ㄹ 받침(종성 인덱스 8)은 '로' 사용
      const isRieul = code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 === 8;
      return `${s}${isRieul ? '로' : '으로'}`;
    }
    case '이/':
      return `${s}${batchim ? '이' : ''}`;
    default:
      return s;
  }
}

/** 이름 목록을 자연스럽게 연결 (예: "서아", "서아와 민준이", "서아, 민준이, 하윤이") */
export function formatStudentList(names, useGivenName = true) {
  const list = (names || []).map((n) => (useGivenName ? givenName(n) : n)).filter(Boolean);
  if (list.length === 0) return '우리 친구들';
  if (list.length === 1) return callName(list[0]);
  if (list.length === 2) {
    const first = callName(list[0]);
    const second = callName(list[1]);
    return `${josa(first, '와/과')} ${second}`;
  }
  return list.map((n) => callName(n)).join(', ');
}
