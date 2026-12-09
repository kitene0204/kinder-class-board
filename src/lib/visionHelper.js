const GEMINI_KEY_STORAGE = 'dodam_gemini_api_key_v1';

export function getSavedGeminiKey() {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
}

export function saveGeminiKey(key) {
  if (typeof window === 'undefined') return;
  const clean = (key || '').trim();
  if (clean) localStorage.setItem(GEMINI_KEY_STORAGE, clean);
  else localStorage.removeItem(GEMINI_KEY_STORAGE);
}

/**
 * 사용자가 직접 입력한 Gemini API 키(브라우저 localStorage 저장)가 있을 때
 * 활동 사진의 계절/날씨/주제/아이 모습/행동을 JSON으로 분석합니다.
 */
export async function analyzeActivityPhotoWithGemini({
  apiKey,
  dataUrl,
  availableTopics = [],
}) {
  const key = (apiKey || '').trim();
  if (!key) {
    throw new Error('Gemini API 키를 입력해 주세요.');
  }
  const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl || '');
  if (!match) {
    throw new Error('올바른 이미지 형식이 아닙니다.');
  }
  const mimeType = match[1];
  const base64Data = match[2];

  const prompt = `당신은 한국 유치원 담임교사를 돕는 보조 AI입니다.
첨부된 유치원/어린이집 활동 사진을 보고 하이클래스 알림장 작성용 정보를 JSON으로만 반환하세요.
가능한 주제 후보: ${availableTopics.join(', ')}
가능한 분위기(weatherMood) 후보: snow(눈 오는 날), winter(겨울), spring(봄), summer(여름), autumn(가을), rain(비 오는 날), indoor(교실/실내)

JSON 형식:
{
  "weatherMood": "snow",
  "topic": "후보 중 가장 잘 어울리는 1개",
  "trait": "아이들의 표정이나 태도를 나타내는 자연스러운 관형어 1개 (예: 환하게 미소 지으며 눈을 만지는)",
  "actionText": "사진 속 모습을 따뜻하게 묘사한 ~했어요 체 1문장"
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: base64Data } },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`사진 분석 요청 실패 (${res.status}): ${errText.slice(0, 120)}`);
  }

  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const parsed = JSON.parse(rawText);
  return {
    weatherMood: parsed.weatherMood || 'auto',
    topic: parsed.topic || '',
    trait: parsed.trait || '',
    actionText: parsed.actionText || '',
  };
}
