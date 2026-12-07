import React from 'react';
import { AVATAR_OPTIONS } from '../data/defaults';

export function getAvatarMeta(avatarId) {
  return AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];
}

export function AnimalAvatar({ avatarId = 'rabbit', size = 64, showCheck = false }) {
  const meta = getAvatarMeta(avatarId);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: meta.bg,
        border: `3px solid ${meta.accent}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        flexShrink: 0,
        boxShadow: 'inset 0 -4px 0 rgba(255,255,255,0.65)',
        userSelect: 'none',
      }}
      aria-label={meta.label}
    >
      <span style={{ fontSize: Math.round(size * 0.54), lineHeight: 1 }}>{meta.emoji}</span>
      {showCheck && (
        <span
          style={{
            position: 'absolute',
            right: -4,
            bottom: -4,
            width: Math.max(22, Math.round(size * 0.36)),
            height: Math.max(22, Math.round(size * 0.36)),
            borderRadius: '50%',
            background: '#48C29F',
            border: '2.5px solid #FFFFFF',
            color: '#FFFFFF',
            fontSize: Math.max(12, Math.round(size * 0.2)),
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 3px 8px rgba(27, 147, 109, 0.3)',
          }}
        >
          ✓
        </span>
      )}
    </div>
  );
}
