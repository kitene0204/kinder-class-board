import { useCallback, useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { createInitialClassroomState } from '../data/defaults';

export const SUPABASE_URL = 'https://lqajnsqoovngfgabalkj.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_DcAlnHgLYSd92ICS66z3RA_DvrzyPhX';
export const TABLE_NAME = 'kinder_classrooms';
const DEFAULT_ROOM = 'haetsal-class';
const ROOM_STORAGE_KEY = 'dodam_room_code_v1';
const STATE_STORAGE_PREFIX = 'dodam_room_state_v1_';
const CLIENT_ID_KEY = 'dodam_client_id_v1';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export function getClientId() {
  if (typeof window === 'undefined') return 'server';
  let id = sessionStorage.getItem(CLIENT_ID_KEY);
  if (!id) {
    id = `dev-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
    sessionStorage.setItem(CLIENT_ID_KEY, id);
  }
  return id;
}

export function getInitialRoomCode() {
  if (typeof window === 'undefined') return DEFAULT_ROOM;
  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get('room');
  if (urlRoom && /^[a-zA-Z0-9_-]{2,40}$/.test(urlRoom.trim())) {
    const clean = urlRoom.trim();
    localStorage.setItem(ROOM_STORAGE_KEY, clean);
    return clean;
  }
  const saved = localStorage.getItem(ROOM_STORAGE_KEY);
  if (saved && saved.trim()) return saved.trim();
  return DEFAULT_ROOM;
}

function loadLocalRoomState(roomCode) {
  try {
    const raw = localStorage.getItem(`${STATE_STORAGE_PREFIX}${roomCode}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.students)) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return createInitialClassroomState();
}

function saveLocalRoomState(roomCode, state) {
  try {
    localStorage.setItem(`${STATE_STORAGE_PREFIX}${roomCode}`, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function makeBroadcastSafeState(state) {
  try {
    const raw = JSON.stringify(state);
    if (raw.length <= 180000) return state;
    // Realtime Broadcast payload 안전 크기(180KB 이하) 유지를 위해 오래된 항목부터 이미지 DataURL만 경량화
    const cloned = {
      ...state,
      hiclassHistory: (state.hiclassHistory || []).map((item, idx) =>
        idx >= 2 && item.photoDataUrl ? { ...item, photoDataUrl: undefined, photoTrimmed: true } : item
      ),
    };
    return cloned;
  } catch {
    return state;
  }
}

function mergePreservingLocalPhotos(localState, remoteState) {
  if (!localState?.hiclassHistory?.length || !remoteState?.hiclassHistory?.length) {
    return remoteState;
  }
  const localPhotoMap = new Map(
    localState.hiclassHistory.filter((h) => h.photoDataUrl).map((h) => [h.id, h.photoDataUrl])
  );
  return {
    ...remoteState,
    hiclassHistory: remoteState.hiclassHistory.map((item) =>
      !item.photoDataUrl && item.photoTrimmed && localPhotoMap.has(item.id)
        ? { ...item, photoDataUrl: localPhotoMap.get(item.id), photoTrimmed: false }
        : item
    ),
  };
}

function shouldAcceptRemote(localState, remoteState) {
  if (!remoteState || !Array.isArray(remoteState.students)) return false;
  if (!localState) return true;
  const rTime = Number(remoteState.updatedAt || 0);
  const lTime = Number(localState.updatedAt || 0);
  if (rTime > lTime) return true;
  if (rTime === lTime && Number(remoteState.revision || 0) > Number(localState.revision || 0)) {
    return true;
  }
  return false;
}

/**
 * Dual-Layer 실시간 동기화 훅:
 * Layer 1: Supabase Realtime Broadcast + Presence (테이블 없이도 즉시 기기 간 동기화)
 * Layer 2: public.kinder_classrooms 테이블 DB 영구 저장 + postgres_changes 실시간 구독
 */
export function useClassroomSync() {
  const clientIdRef = useRef(getClientId());
  const [roomCode, setRoomCodeState] = useState(() => getInitialRoomCode());
  const [state, setState] = useState(() => loadLocalRoomState(getInitialRoomCode()));
  const stateRef = useRef(state);
  stateRef.current = state;

  const [syncStatus, setSyncStatus] = useState({
    mode: 'connecting', // 'db-realtime' | 'broadcast' | 'connecting' | 'offline'
    dbReady: false,
    peersCount: 1,
    peers: [],
    lastSyncedAt: null,
  });

  const channelRef = useRef(null);
  const dbReadyRef = useRef(false);
  const saveTimerRef = useRef(null);

  const changeRoomCode = useCallback((nextCode) => {
    const clean = (nextCode || '').trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 40);
    if (!clean || clean.length < 2) return;
    localStorage.setItem(ROOM_STORAGE_KEY, clean);
    const url = new URL(window.location.href);
    url.searchParams.set('room', clean);
    window.history.replaceState({}, '', url.toString());
    const nextLocal = loadLocalRoomState(clean);
    stateRef.current = nextLocal;
    setState(nextLocal);
    setRoomCodeState(clean);
  }, []);

  const persistToDb = useCallback(
    (nextState, targetRoom) => {
      if (!dbReadyRef.current) return;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(async () => {
        try {
          await supabase.from(TABLE_NAME).upsert(
            {
              room_code: targetRoom,
              class_name: nextState.className || '햇살반',
              payload: nextState,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'room_code' }
          );
        } catch {
          // ignore network hiccups
        }
      }, 320);
    },
    []
  );

  // 상태 업데이트 + 로컬 저장 + 브로드캐스트 + DB 영구저장
  const updateState = useCallback(
    (updater) => {
      setState((prev) => {
        const draft = typeof updater === 'function' ? updater(prev) : updater;
        const next = {
          ...draft,
          updatedAt: Date.now(),
          revision: Number(prev?.revision || 0) + 1,
          lastClientId: clientIdRef.current,
        };
        stateRef.current = next;
        saveLocalRoomState(roomCode, next);

        if (channelRef.current) {
          channelRef.current
            .send({
              type: 'broadcast',
              event: 'state-update',
              payload: {
                senderId: clientIdRef.current,
                state: makeBroadcastSafeState(next),
              },
            })
            .catch(() => {});
        }

        persistToDb(next, roomCode);
        setSyncStatus((s) => ({ ...s, lastSyncedAt: Date.now() }));
        return next;
      });
    },
    [roomCode, persistToDb]
  );

  // 수동 DB 연결 재확인 (사용자가 supabase_setup.sql 실행 후 테스트 버튼 클릭 시)
  const recheckDb = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select('payload')
        .eq('room_code', roomCode)
        .maybeSingle();

      if (error) {
        dbReadyRef.current = false;
        setSyncStatus((s) => ({ ...s, dbReady: false, mode: channelRef.current ? 'broadcast' : s.mode }));
        return { ok: false, message: error.message };
      }

      dbReadyRef.current = true;
      if (data?.payload && shouldAcceptRemote(stateRef.current, data.payload)) {
        stateRef.current = data.payload;
        saveLocalRoomState(roomCode, data.payload);
        setState(data.payload);
      } else {
        await supabase.from(TABLE_NAME).upsert(
          {
            room_code: roomCode,
            class_name: stateRef.current.className || '햇살반',
            payload: stateRef.current,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'room_code' }
        );
      }
      setSyncStatus((s) => ({ ...s, dbReady: true, mode: 'db-realtime', lastSyncedAt: Date.now() }));
      return { ok: true };
    } catch (err) {
      return { ok: false, message: String(err) };
    }
  }, [roomCode]);

  useEffect(() => {
    let active = true;
    const clientId = clientIdRef.current;

    setSyncStatus((s) => ({ ...s, mode: 'connecting', dbReady: false }));

    const channel = supabase.channel(`kinder-room:${roomCode}`, {
      config: {
        broadcast: { self: false },
        presence: { key: clientId },
      },
    });
    channelRef.current = channel;

    // 1. Broadcast state reception
    channel.on('broadcast', { event: 'state-update' }, ({ payload }) => {
      if (!active || !payload || payload.senderId === clientId) return;
      const incoming = payload.state;
      if (shouldAcceptRemote(stateRef.current, incoming)) {
        const merged = mergePreservingLocalPhotos(stateRef.current, incoming);
        stateRef.current = merged;
        saveLocalRoomState(roomCode, merged);
        setState(merged);
        setSyncStatus((s) => ({ ...s, lastSyncedAt: Date.now() }));
      }
    });

    // 2. Sync handshake: respond when a new device joins
    channel.on('broadcast', { event: 'sync-request' }, ({ payload }) => {
      if (!active || payload?.senderId === clientId) return;
      channel
        .send({
          type: 'broadcast',
          event: 'state-update',
          payload: {
            senderId: clientId,
            state: makeBroadcastSafeState(stateRef.current),
          },
        })
        .catch(() => {});
    });

    // 3. Presence tracking
    channel.on('presence', { event: 'sync' }, () => {
      if (!active) return;
      const presenceState = channel.presenceState();
      const keys = Object.keys(presenceState);
      const peers = keys.map((k) => {
        const meta = presenceState[k]?.[0] || {};
        return {
          id: k,
          label: meta.device || '연결 기기',
          isSelf: k === clientId,
        };
      });
      setSyncStatus((s) => ({
        ...s,
        peersCount: Math.max(1, keys.length),
        peers,
      }));
    });

    // 4. Layer 2: postgres_changes listener (fires automatically once table is created)
    channel.on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: TABLE_NAME,
        filter: `room_code=eq.${roomCode}`,
      },
      (payload) => {
        if (!active) return;
        const incoming = payload?.new?.payload;
        if (incoming && incoming.lastClientId !== clientId && shouldAcceptRemote(stateRef.current, incoming)) {
          stateRef.current = incoming;
          saveLocalRoomState(roomCode, incoming);
          setState(incoming);
          setSyncStatus((s) => ({ ...s, dbReady: true, mode: 'db-realtime', lastSyncedAt: Date.now() }));
        }
      }
    );

    channel.subscribe(async (status) => {
      if (!active) return;
      if (status === 'SUBSCRIBED') {
        const isMobile = /Mobi|Android|iPad|iPhone/i.test(navigator.userAgent);
        await channel.track({
          device: isMobile ? '모바일/태블릿' : '전자칠판/PC',
          joinedAt: new Date().toISOString(),
        });

        // Ask connected peers for latest state
        await channel.send({
          type: 'broadcast',
          event: 'sync-request',
          payload: { senderId: clientId },
        });

        // Check Layer 2 Postgres table
        try {
          const { data, error } = await supabase
            .from(TABLE_NAME)
            .select('payload')
            .eq('room_code', roomCode)
            .maybeSingle();

          if (!active) return;
          if (!error) {
            dbReadyRef.current = true;
            if (data?.payload && shouldAcceptRemote(stateRef.current, data.payload)) {
              stateRef.current = data.payload;
              saveLocalRoomState(roomCode, data.payload);
              setState(data.payload);
            } else if (!data) {
              await supabase.from(TABLE_NAME).upsert(
                {
                  room_code: roomCode,
                  class_name: stateRef.current.className || '햇살반',
                  payload: stateRef.current,
                  updated_at: new Date().toISOString(),
                },
                { onConflict: 'room_code' }
              );
            }
            setSyncStatus((s) => ({ ...s, dbReady: true, mode: 'db-realtime', lastSyncedAt: Date.now() }));
          } else {
            dbReadyRef.current = false;
            setSyncStatus((s) => ({ ...s, dbReady: false, mode: 'broadcast', lastSyncedAt: Date.now() }));
          }
        } catch {
          if (!active) return;
          dbReadyRef.current = false;
          setSyncStatus((s) => ({ ...s, dbReady: false, mode: 'broadcast' }));
        }
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setSyncStatus((s) => ({ ...s, mode: 'offline' }));
      }
    });

    return () => {
      active = false;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [roomCode]);

  return {
    state,
    updateState,
    roomCode,
    changeRoomCode,
    syncStatus,
    recheckDb,
    clientId: clientIdRef.current,
  };
}
