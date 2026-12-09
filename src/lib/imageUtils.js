/**
 * 활동 사진 리사이즈/압축 및 하이클래스 사진+멘트 카드 PNG 생성 유틸리티
 */

export async function compressActivityImage(file, maxDim = 680) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, width, height);

    let dataUrl = canvas.toDataURL('image/webp', 0.78);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    }

    // 용량이 너무 크면 품질을 한 단계 낮춰 실시간 동기화에 부담이 없도록 조정
    if (dataUrl.length > 90000) {
      const mime = dataUrl.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
      dataUrl = canvas.toDataURL(mime, 0.62);
    }

    return {
      dataUrl,
      width,
      height,
      fileName: file.name || `activity-${Date.now()}.webp`,
    };
  } finally {
    bitmap.close();
  }
}

function wrapKoreanLines(ctx, text, maxWidth) {
  const paragraphs = (text || '').split('\n');
  const lines = [];
  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const ch of para) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * 활동 사진 + 아이 이름/특징 배지 + 생성된 멘트 시안을 하나의 예쁜 파스텔 카드 PNG로 내보냅니다.
 */
export async function renderHiClassCardPng({
  photoUrl,
  className = '햇살반',
  topic = '오늘의 활동',
  studentNames = [],
  traits = [],
  captionText = '',
}) {
  const width = 900;
  const pad = 44;
  const innerW = width - pad * 2;

  let img = null;
  let photoH = 0;
  if (photoUrl) {
    img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = photoUrl;
    });
    const ratio = img.height / img.width;
    photoH = Math.min(540, Math.max(260, Math.round(innerW * ratio)));
  }

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  mctx.font = '25px "omyu_pretty", "NanumSquareRound", sans-serif';
  const captionLines = wrapKoreanLines(mctx, captionText, innerW - 44);
  const textHeight = Math.max(90, captionLines.length * 36 + 32);

  const badgeAreaH = 82;
  const headerH = 74;
  const height = pad + headerH + (photoH ? photoH + 22 : 0) + badgeAreaH + textHeight + pad + 18;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#FFF8EE');
  grad.addColorStop(0.5, '#FFF2F6');
  grad.addColorStop(1, '#EFFBF6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Outer card
  drawRoundedRect(ctx, 20, 20, width - 40, height - 40, 32);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#F2DFCE';
  ctx.stroke();

  // Header
  let curY = pad + 8;
  ctx.fillStyle = '#FF758F';
  ctx.font = 'bold 28px "Cafe24Ssurround", "HakgyoansimDunggeunmiso", sans-serif';
  ctx.fillText(`🌼 ${className} · ${topic}`, pad + 8, curY + 26);

  ctx.fillStyle = '#8B7973';
  ctx.font = 'bold 20px "NanumSquareRound", sans-serif';
  const whoText = studentNames.length > 0 ? `주인공: ${studentNames.join(', ')}` : '우리 반 친구들';
  ctx.fillText(whoText, pad + 8, curY + 56);
  curY += headerH;

  // Photo
  if (img && photoH > 0) {
    ctx.save();
    drawRoundedRect(ctx, pad + 4, curY, innerW - 8, photoH, 24);
    ctx.clip();
    const scale = Math.max((innerW - 8) / img.width, photoH / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = pad + 4 + (innerW - 8 - dw) / 2;
    const dy = curY + (photoH - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();

    drawRoundedRect(ctx, pad + 4, curY, innerW - 8, photoH, 24);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#EAD9CA';
    ctx.stroke();
    curY += photoH + 22;
  }

  // Trait pills
  ctx.font = 'bold 19px "HakgyoansimDunggeunmiso", "NanumSquareRound", sans-serif';
  let chipX = pad + 6;
  const chipY = curY;
  const displayTraits = (traits && traits.length > 0 ? traits : ['반짝반짝 빛나는 모습']).slice(0, 3);
  for (const tr of displayTraits) {
    const label = `✨ ${tr}`;
    const w = Math.min(innerW - 20, ctx.measureText(label).width + 26);
    if (chipX + w > width - pad) break;
    drawRoundedRect(ctx, chipX, chipY, w, 38, 19);
    ctx.fillStyle = '#F3EDFF';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#D5C3FA';
    ctx.stroke();
    ctx.fillStyle = '#5B37B5';
    ctx.fillText(label, chipX + 13, chipY + 25);
    chipX += w + 10;
  }
  curY += 54;

  // Caption Box
  drawRoundedRect(ctx, pad + 4, curY, innerW - 8, textHeight, 22);
  ctx.fillStyle = '#FFFDF8';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#F2E4D5';
  ctx.stroke();

  ctx.fillStyle = '#3D312E';
  ctx.font = '25px "omyu_pretty", "NanumSquareRound", sans-serif';
  captionLines.forEach((line, i) => {
    ctx.fillText(line, pad + 26, curY + 42 + i * 36);
  });

  return canvas.toDataURL('image/png');
}
