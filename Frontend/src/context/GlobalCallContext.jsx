import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useUserStore } from "@/store/UserStore";
import { authCookie } from "@/utils/AuthCookie";
import { socket } from "@/socket";

const GlobalCallContext = createContext(null);

export const GlobalCallProvider = ({ children }) => {
  const user = useUserStore((state) => state.user);

  const [incomingCall, setIncomingCall] = useState(null);
  const [activeCall, setActiveCall] = useState(null);
  const [localStreamState, setLocalStreamState] = useState(null);
  const [remoteStreamState, setRemoteStreamState] = useState(null);
  const [remoteParticipants, setRemoteParticipants] = useState([]);
  const [groupCallRooms, setGroupCallRooms] = useState({});
  const [isMicEnabled, setIsMicEnabled] = useState(true);
  const [isCameraEnabled, setIsCameraEnabled] = useState(true);
  const [isPeerCameraEnabled, setIsPeerCameraEnabled] = useState(true);
  const [isPeerMicEnabled, setIsPeerMicEnabled] = useState(true);

  const peerConnectionRef = useRef(null);
  const peerConnectionsRef = useRef(new Map());
  const pendingIceCandidatesRef = useRef([]);
  const pendingIceCandidatesByPeerRef = useRef(new Map());
  const disconnectTimeoutRef = useRef(null);
  const activeCallRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const ringtoneContextRef = useRef(null);
  const ringtoneAudioRef = useRef(null);
  const ringtoneIntervalRef = useRef(null);
  const isRingingRef = useRef(false);
  const participantNameMapRef = useRef({});

  const upsertParticipantNames = useCallback((profiles = []) => {
    if (!Array.isArray(profiles) || !profiles.length) return;

    profiles.forEach((item) => {
      const userId = String(item?.userId || "").trim();
      if (!userId) return;

      const userName = String(item?.userName || userId).trim();
      participantNameMapRef.current[userId] = userName || userId;
    });
  }, []);

  const stopStream = useCallback((stream) => {
    if (!stream) return;

    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch (_) {
        // ignore stop errors
      }
    });
  }, []);

  const closePeerConnection = useCallback(() => {
    if (!peerConnectionRef.current) return;

    try {
      peerConnectionRef.current.close();
    } catch (_) {
      // ignore close errors
    }

    peerConnectionRef.current = null;
  }, []);

  const closeAllPeerConnections = useCallback(() => {
    peerConnectionsRef.current.forEach((pc) => {
      try {
        pc.close();
      } catch (_) {
        // ignore close errors
      }
    });
    peerConnectionsRef.current.clear();
    closePeerConnection();
  }, [closePeerConnection]);

  const clearDisconnectTimeout = useCallback(() => {
    if (!disconnectTimeoutRef.current) return;
    clearTimeout(disconnectTimeoutRef.current);
    disconnectTimeoutRef.current = null;
  }, []);

  const flushPendingIceCandidates = useCallback(async (pc) => {
    if (!pc?.remoteDescription) return;
    if (!pendingIceCandidatesRef.current.length) return;

    const queued = [...pendingIceCandidatesRef.current];
    pendingIceCandidatesRef.current = [];

    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error("Failed to add queued ICE candidate", error);
      }
    }
  }, []);

  const flushPendingIceCandidatesForPeer = useCallback(async (pc, peerUserId) => {
    if (!pc?.remoteDescription) return;

    const queued = pendingIceCandidatesByPeerRef.current.get(peerUserId) || [];
    if (!queued.length) return;

    pendingIceCandidatesByPeerRef.current.delete(peerUserId);

    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error("Failed to add queued ICE candidate for peer", error);
      }
    }
  }, []);

  const markGroupCallRoomActive = useCallback(({ roomId, callType, memberUserIds = [], roomName = "Group", startedByUserId = null }) => {
    if (!roomId) return;

    const normalizedMemberIds = Array.from(new Set((memberUserIds || []).map((id) => String(id || "").trim()).filter(Boolean)));

    setGroupCallRooms((prev) => ({
      ...prev,
      [roomId]: {
        roomId,
        roomName,
        callType: callType || "audio",
        memberUserIds: normalizedMemberIds,
        startedByUserId,
        updatedAt: Date.now(),
      },
    }));
  }, []);

  const getCallPeerIds = useCallback((call) => {
    if (!call) return [];

    if (call.isGroup) {
      return (call.memberUserIds || []).filter((id) => id && id !== user?.id);
    }

    return call.peerUserId ? [call.peerUserId] : [];
  }, [user?.id]);

  const setRemoteParticipantStream = useCallback((peerUserId, stream) => {
    if (!peerUserId || !stream) return;

    setRemoteParticipants((prev) => {
      const existing = prev.find((item) => item.userId === peerUserId);
      const resolvedName = participantNameMapRef.current[peerUserId] || peerUserId;
      if (existing) {
        return prev.map((item) => (item.userId === peerUserId ? { ...item, stream, userName: item.userName || resolvedName } : item));
      }

      return [...prev, {
        userId: peerUserId,
        userName: resolvedName,
        stream,
      }];
    });

    setRemoteStreamState((prev) => prev || stream);
  }, []);

  const removeRemoteParticipant = useCallback((peerUserId) => {
    if (!peerUserId) return;

    setRemoteParticipants((prev) => prev.filter((item) => item.userId !== peerUserId));
    setRemoteStreamState((prev) => {
      const remaining = remoteParticipants.filter((item) => item.userId !== peerUserId);
      if (!remaining.length) return null;
      if (prev && remaining.some((item) => item.stream === prev)) return prev;
      return remaining[0]?.stream || null;
    });
  }, [remoteParticipants]);

  const closePeerConnectionForPeer = useCallback((peerUserId) => {
    const pc = peerConnectionsRef.current.get(peerUserId);
    if (!pc) return;

    try {
      pc.close();
    } catch (_) {
      // ignore close errors
    }

    peerConnectionsRef.current.delete(peerUserId);
    pendingIceCandidatesByPeerRef.current.delete(peerUserId);
  }, []);

  const playTone = useCallback((frequency = 880, duration = 0.18, volume = 0.025) => {
    if (typeof window === "undefined") return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!ringtoneContextRef.current) {
      ringtoneContextRef.current = new AudioContextClass();
    }

    const context = ringtoneContextRef.current;

    const runTone = () => {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);

      gainNode.gain.setValueAtTime(0.0001, context.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(volume, context.currentTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillator.start();
      oscillator.stop(context.currentTime + duration + 0.01);
    };

    if (context.state === "suspended") {
      context.resume().then(runTone).catch(() => {});
      return;
    }

    runTone();
  }, []);

  const stopRingtone = useCallback(() => {
    isRingingRef.current = false;

    if (ringtoneAudioRef.current) {
      try {
        ringtoneAudioRef.current.pause();
        ringtoneAudioRef.current.currentTime = 0;
      } catch (_) {
        // ignore audio stop errors
      }
    }

    if (ringtoneIntervalRef.current) {
      clearInterval(ringtoneIntervalRef.current);
      ringtoneIntervalRef.current = null;
    }
  }, []);

  const startRingtone = useCallback(() => {
    if (isRingingRef.current) return;

    isRingingRef.current = true;
    const ringtoneUrl = import.meta.env.VITE_CALL_RINGTONE_URL || "/call-ringtone.mp3";

    if (!ringtoneAudioRef.current) {
      ringtoneAudioRef.current = new Audio(ringtoneUrl);
      ringtoneAudioRef.current.loop = true;
      ringtoneAudioRef.current.preload = "auto";
      ringtoneAudioRef.current.volume = 1;
    }

    ringtoneAudioRef.current.play().catch(() => {
      // Fallback when autoplay/file playback fails.
      playTone(860, 0.2, 0.02);
      setTimeout(() => {
        playTone(640, 0.18, 0.018);
      }, 220);

      ringtoneIntervalRef.current = setInterval(() => {
        playTone(860, 0.2, 0.02);
        setTimeout(() => {
          playTone(640, 0.18, 0.018);
        }, 220);
      }, 1350);
    });
  }, [playTone]);

  const playIncomingAlert = useCallback(() => {
    playTone(988, 0.1, 0.03);
    setTimeout(() => {
      playTone(1175, 0.1, 0.025);
    }, 120);
  }, [playTone]);

  const cleanupCallState = useCallback(() => {
    stopRingtone();
    clearDisconnectTimeout();
    closeAllPeerConnections();
    stopStream(localStreamRef.current);
    stopStream(remoteStreamRef.current);
    pendingIceCandidatesRef.current = [];
    pendingIceCandidatesByPeerRef.current.clear();
    participantNameMapRef.current = {};

    localStreamRef.current = null;
    remoteStreamRef.current = null;

    setIncomingCall(null);
    setActiveCall(null);
    setLocalStreamState(null);
    setRemoteStreamState(null);
    setRemoteParticipants([]);
    setIsMicEnabled(true);
    setIsCameraEnabled(true);
    setIsPeerCameraEnabled(true);
    setIsPeerMicEnabled(true);

    activeCallRef.current = null;
  }, [clearDisconnectTimeout, closeAllPeerConnections, stopRingtone, stopStream]);

  const getAccessToken = useCallback(() => authCookie.getAccessToken?.(), []);

  const requestLocalMedia = useCallback(async (callType) => {
    const constraints = callType === "video"
      ? { audio: true, video: true }
      : { audio: true, video: false };

    return navigator.mediaDevices.getUserMedia(constraints);
  }, []);

  const requestLocalMediaWithFallback = useCallback(async (callType, options = {}) => {
    const { keepVideoModeOnFallback = false } = options;

    try {
      const stream = await requestLocalMedia(callType);
      return {
        stream,
        resolvedCallType: callType,
        hasVideoTrack: stream.getVideoTracks().length > 0,
      };
    } catch (error) {
      if (callType !== "video") {
        throw error;
      }

      // If camera access fails, keep the call alive by falling back to audio.
      const stream = await requestLocalMedia("audio");
      return {
        stream,
        resolvedCallType: keepVideoModeOnFallback ? "video" : "audio",
        hasVideoTrack: false,
      };
    }
  }, [requestLocalMedia]);

  const createPeerConnection = useCallback((toUserId, roomId) => {
    const existing = peerConnectionsRef.current.get(toUserId);
    if (existing) return existing;

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });

    const localStream = localStreamRef.current;
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        pc.addTrack(track, localStream);
      });
    }

    pc.onicecandidate = (event) => {
      if (!event.candidate) return;

      const accessToken = getAccessToken();
      if (!accessToken) return;

      socket.emit("CALL_SIGNAL", {
        accessToken,
        roomId,
        toUserId,
        signalType: "ice-candidate",
        signal: event.candidate,
      });
    };

    pc.ontrack = (event) => {
      const [stream] = event.streams;
      if (!stream) return;

      remoteStreamRef.current = stream;
      setRemoteParticipantStream(toUserId, stream);
    };

    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      if (state === "connected") {
        clearDisconnectTimeout();
        return;
      }

      if (state === "disconnected") {
        // Temporary network drops are common; give WebRTC a chance to recover.
        clearDisconnectTimeout();
        disconnectTimeoutRef.current = setTimeout(() => {
          const latestState = pc.connectionState;
          if (["disconnected", "failed", "closed"].includes(latestState)) {
            removeRemoteParticipant(toUserId);
            closePeerConnectionForPeer(toUserId);

            if (activeCallRef.current?.isGroup) {
              return;
            }

            cleanupCallState();
          }
        }, 8000);
        return;
      }

      if (["failed", "closed"].includes(state)) {
        removeRemoteParticipant(toUserId);
        closePeerConnectionForPeer(toUserId);

        if (activeCallRef.current?.isGroup) {
          return;
        }

        cleanupCallState();
      }
    };

    peerConnectionsRef.current.set(toUserId, pc);
    peerConnectionRef.current = pc;
    return pc;
  }, [cleanupCallState, clearDisconnectTimeout, closePeerConnectionForPeer, getAccessToken, removeRemoteParticipant, setRemoteParticipantStream]);

  const sendOfferToPeer = useCallback(async ({ roomId, peerUserId }) => {
    const accessToken = getAccessToken();
    if (!accessToken || !roomId || !peerUserId) return;

    const pc = createPeerConnection(peerUserId, roomId);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    socket.emit("CALL_SIGNAL", {
      accessToken,
      roomId,
      toUserId: peerUserId,
      signalType: "offer",
      signal: offer,
    });
  }, [createPeerConnection, getAccessToken]);

  const startCall = useCallback(async ({ roomId, peerUserId, callType = "audio", peerUserName = "Someone" }) => {
    if (!roomId || !peerUserId) return false;
    if (activeCallRef.current) return false;

    const accessToken = getAccessToken();
    if (!accessToken) return false;

    try {
      const { stream, resolvedCallType, hasVideoTrack } = await requestLocalMediaWithFallback(callType);
      localStreamRef.current = stream;
      setLocalStreamState(stream);
      setIsMicEnabled(true);
      setIsCameraEnabled(Boolean(hasVideoTrack));

      const nextCall = {
        roomId,
        peerUserId,
        peerUserName,
        callType: resolvedCallType,
        role: "caller",
        status: "calling",
      };

      setActiveCall(nextCall);
      activeCallRef.current = nextCall;

      socket.emit("CALL_INVITE", {
        accessToken,
        roomId,
        targetUserId: peerUserId,
        callType: resolvedCallType,
      }, (ack) => {
        if (!ack || ack.status === "success") return;
        cleanupCallState();
      });

      return true;
    } catch (error) {
      console.error("Cannot start call", error);
      cleanupCallState();
      return false;
    }
  }, [cleanupCallState, getAccessToken, requestLocalMediaWithFallback]);

  const startGroupCall = useCallback(async ({ roomId, memberUserIds = [], roomName = "Group", callType = "audio" }) => {
    if (!roomId) return false;
    if (activeCallRef.current) return false;

    const accessToken = getAccessToken();
    if (!accessToken) return false;

    const normalizedMemberIds = Array.from(new Set((memberUserIds || []).map((id) => String(id || "").trim()).filter(Boolean)));
    const peerIds = normalizedMemberIds.filter((id) => id !== user?.id);
    if (!peerIds.length) return false;

    try {
      const { stream, resolvedCallType, hasVideoTrack } = await requestLocalMediaWithFallback(callType, {
        keepVideoModeOnFallback: callType === "video",
      });
      localStreamRef.current = stream;
      setLocalStreamState(stream);
      setIsMicEnabled(true);
      setIsCameraEnabled(Boolean(hasVideoTrack));

      const nextCall = {
        roomId,
        callType: resolvedCallType,
        role: "caller",
        status: "calling",
        isGroup: true,
        peerUserName: roomName,
        memberUserIds: normalizedMemberIds,
      };

      setActiveCall(nextCall);
      activeCallRef.current = nextCall;

      peerIds.forEach((peerUserId) => {
        socket.emit("CALL_INVITE", {
          accessToken,
          roomId,
          targetUserId: peerUserId,
          callType: resolvedCallType,
          isGroup: true,
          memberUserIds: normalizedMemberIds,
        });
      });

      return true;
    } catch (error) {
      console.error("Cannot start group call", error);
      cleanupCallState();
      return false;
    }
  }, [activeCallRef, cleanupCallState, getAccessToken, markGroupCallRoomActive, requestLocalMediaWithFallback, user?.id]);

  const reconnectGroupCall = useCallback(async ({ roomId, memberUserIds = [], roomName = "Group", callType = "audio" }) => {
    if (!roomId) return false;
    if (activeCallRef.current) return false;

    const accessToken = getAccessToken();
    if (!accessToken) return false;

    const normalizedMemberIds = Array.from(new Set((memberUserIds || []).map((id) => String(id || "").trim()).filter(Boolean)));
    const peerIds = normalizedMemberIds.filter((id) => id !== user?.id);
    if (!peerIds.length) return false;

    try {
      const { stream, resolvedCallType, hasVideoTrack } = await requestLocalMediaWithFallback(callType, {
        keepVideoModeOnFallback: callType === "video",
      });
      localStreamRef.current = stream;
      setLocalStreamState(stream);
      setIsMicEnabled(true);
      setIsCameraEnabled(Boolean(hasVideoTrack));

      const nextCall = {
        roomId,
        callType: resolvedCallType,
        role: "callee",
        status: "connecting",
        isGroup: true,
        peerUserName: roomName,
        memberUserIds: normalizedMemberIds,
      };

      setActiveCall(nextCall);
      activeCallRef.current = nextCall;

      markGroupCallRoomActive({
        roomId,
        callType: resolvedCallType,
        memberUserIds: normalizedMemberIds,
        roomName,
        startedByUserId: null,
      });

      socket.emit("CALL_GROUP_JOIN", {
        accessToken,
        roomId,
      });

      return true;
    } catch (error) {
      console.error("Cannot reconnect group call", error);
      cleanupCallState();
      return false;
    }
  }, [cleanupCallState, getAccessToken, markGroupCallRoomActive, requestLocalMediaWithFallback, user?.id]);

  const acceptIncomingCall = useCallback(async () => {
    if (!incomingCall) return false;

    const accessToken = getAccessToken();
    if (!accessToken) return false;

    try {
      const { stream, resolvedCallType, hasVideoTrack } = await requestLocalMediaWithFallback(incomingCall.callType, {
        keepVideoModeOnFallback: Boolean(incomingCall.isGroup && incomingCall.callType === "video"),
      });
      localStreamRef.current = stream;
      setLocalStreamState(stream);
      setIsMicEnabled(true);
      setIsCameraEnabled(Boolean(hasVideoTrack));

      const nextCall = {
        roomId: incomingCall.roomId,
        peerUserId: incomingCall.fromUserId,
        peerUserName: incomingCall.fromUserName,
        callType: resolvedCallType,
        role: "callee",
        status: "connecting",
        isGroup: Boolean(incomingCall.isGroup),
        memberUserIds: Array.isArray(incomingCall.memberUserIds) ? incomingCall.memberUserIds : [incomingCall.fromUserId, user?.id].filter(Boolean),
      };

      setActiveCall(nextCall);
      activeCallRef.current = nextCall;

      socket.emit("CALL_ACCEPT", {
        accessToken,
        roomId: incomingCall.roomId,
        toUserId: incomingCall.fromUserId,
        callType: resolvedCallType,
        isGroup: Boolean(incomingCall.isGroup),
        memberUserIds: Array.isArray(incomingCall.memberUserIds) ? incomingCall.memberUserIds : [incomingCall.fromUserId, user?.id].filter(Boolean),
      });

      if (incomingCall.isGroup) {
        markGroupCallRoomActive({
          roomId: incomingCall.roomId,
          callType: resolvedCallType,
          memberUserIds: incomingCall.memberUserIds || [],
          roomName: incomingCall.fromUserName || "Group",
          startedByUserId: incomingCall.fromUserId,
        });
      }

      setIncomingCall(null);
      return true;
    } catch (error) {
      console.error("Cannot accept call", error);

      socket.emit("CALL_REJECT", {
        accessToken,
        roomId: incomingCall.roomId,
        toUserId: incomingCall.fromUserId,
      });

      cleanupCallState();
      return false;
    }
  }, [cleanupCallState, getAccessToken, incomingCall, markGroupCallRoomActive, requestLocalMediaWithFallback, user?.id]);

  const rejectIncomingCall = useCallback(() => {
    if (!incomingCall) return;

    const accessToken = getAccessToken();
    if (accessToken) {
      socket.emit("CALL_REJECT", {
        accessToken,
        roomId: incomingCall.roomId,
        toUserId: incomingCall.fromUserId,
      });
    }

    setIncomingCall(null);
  }, [getAccessToken, incomingCall]);

  const endCall = useCallback(() => {
    const current = activeCallRef.current;
    const accessToken = getAccessToken();

    if (accessToken && current?.roomId) {
      if (current.isGroup) {
        socket.emit("CALL_GROUP_LEAVE", {
          accessToken,
          roomId: current.roomId,
        });
      } else {
        const peerIds = getCallPeerIds(current);
        peerIds.forEach((peerId) => {
          socket.emit("CALL_END", {
            accessToken,
            roomId: current.roomId,
            targetUserId: peerId,
          });
        });
      }
    }

    cleanupCallState();
  }, [cleanupCallState, getAccessToken, getCallPeerIds]);

  const toggleMic = useCallback(() => {
    const localStream = localStreamRef.current;
    if (!localStream) return;

    const audioTracks = localStream.getAudioTracks();
    if (!audioTracks.length) return;

    const nextState = !isMicEnabled;
    audioTracks.forEach((track) => {
      track.enabled = nextState;
    });

    setIsMicEnabled(nextState);

    const current = activeCallRef.current;
    const accessToken = getAccessToken();
    if (accessToken && current?.roomId) {
      const peerIds = getCallPeerIds(current);
      peerIds.forEach((peerId) => {
        socket.emit("CALL_SIGNAL", {
          accessToken,
          roomId: current.roomId,
          toUserId: peerId,
          signalType: "mic-state",
          signal: {
            enabled: nextState,
          },
        });
      });
    }
  }, [getAccessToken, getCallPeerIds, isMicEnabled]);

  const toggleCamera = useCallback(() => {
    const localStream = localStreamRef.current;
    if (!localStream) return;

    const videoTracks = localStream.getVideoTracks();
    if (!videoTracks.length) return;

    const nextState = !isCameraEnabled;
    videoTracks.forEach((track) => {
      track.enabled = nextState;
    });

    setIsCameraEnabled(nextState);

    const current = activeCallRef.current;
    const accessToken = getAccessToken();
    if (accessToken && current?.roomId) {
      const peerIds = getCallPeerIds(current);
      peerIds.forEach((peerId) => {
        socket.emit("CALL_SIGNAL", {
          accessToken,
          roomId: current.roomId,
          toUserId: peerId,
          signalType: "camera-state",
          signal: {
            enabled: nextState,
          },
        });
      });
    }
  }, [getAccessToken, getCallPeerIds, isCameraEnabled]);

  useEffect(() => {
    const shouldRing = Boolean(incomingCall) || (activeCall?.role === "caller" && activeCall?.status === "calling");

    if (shouldRing) {
      startRingtone();
    } else {
      stopRingtone();
    }
  }, [incomingCall, activeCall?.role, activeCall?.status, startRingtone, stopRingtone]);

  useEffect(() => {
    if (!user?.id) return;

    const requestActiveGroupMeetings = () => {
      const accessToken = getAccessToken();
      if (!accessToken) return;

      socket.emit("CALL_GROUP_MEETINGS", { accessToken }, (ack) => {
        if (!ack || ack.status !== "success") return;

        const meetings = ack?.data?.items || [];
        meetings.forEach((meeting) => {
          upsertParticipantNames(meeting?.participantProfiles || []);
          markGroupCallRoomActive({
            roomId: meeting.roomId,
            callType: meeting.callType || "audio",
            memberUserIds: meeting.memberUserIds || [],
            roomName: meeting.roomName || "Group",
            startedByUserId: meeting.startedByUserId || null,
          });
        });
      });
    };

    const handleIncoming = (payload) => {
      if (!payload?.roomId || !payload?.fromUserId) return;
      if (payload.fromUserId === user.id) return;
      if (activeCallRef.current) return;

      playIncomingAlert();

      setIncomingCall({
        roomId: payload.roomId,
        fromUserId: payload.fromUserId,
        fromUserName: payload.fromUserName || "Someone",
        callType: payload.callType || "audio",
        isGroup: Boolean(payload.isGroup),
        memberUserIds: Array.isArray(payload.memberUserIds) ? payload.memberUserIds : [payload.fromUserId, user.id],
      });

      if (payload.isGroup) {
        markGroupCallRoomActive({
          roomId: payload.roomId,
          callType: payload.callType || "audio",
          memberUserIds: Array.isArray(payload.memberUserIds) ? payload.memberUserIds : [payload.fromUserId, user.id],
          roomName: payload.roomName || payload.fromUserName || "Group",
          startedByUserId: payload.fromUserId,
        });
      }
    };

    const handleAccepted = async (payload) => {
      const current = activeCallRef.current;
      if (!current) return;
      if (current.role !== "caller") return;
      if (payload?.roomId !== current.roomId) return;
      if (!current.isGroup && payload?.fromUserId !== current.peerUserId) return;

      const resolvedCallType = current.isGroup
        ? current.callType
        : (payload?.callType || current.callType);

      try {
        if (current.isGroup) {
          await sendOfferToPeer({ roomId: current.roomId, peerUserId: payload.fromUserId });
        } else {
          await sendOfferToPeer({ roomId: current.roomId, peerUserId: current.peerUserId });
        }

        const next = {
          ...current,
          callType: resolvedCallType,
          status: "connected",
        };
        setActiveCall(next);
        activeCallRef.current = next;
      } catch (error) {
        console.error("Create offer failed", error);
        cleanupCallState();
      }
    };

    const handleParticipantJoined = async (payload) => {
      const current = activeCallRef.current;
      if (!current || !current.isGroup) return;
      if (payload?.roomId !== current.roomId) return;
      if (!payload?.userId || payload.userId === user?.id) return;

      if (payload?.userId) {
        upsertParticipantNames([{ userId: payload.userId, userName: payload.userName || payload.userId }]);
      }

      try {
        await sendOfferToPeer({ roomId: current.roomId, peerUserId: payload.userId });
      } catch (error) {
        console.error("Create offer for joined participant failed", error);
      }

      markGroupCallRoomActive({
        roomId: current.roomId,
        callType: payload.callType || current.callType,
        memberUserIds: payload.memberUserIds || current.memberUserIds || [],
        roomName: current.peerUserName || "Group",
        startedByUserId: null,
      });

      setActiveCall((prev) => {
        if (!prev || !prev.isGroup) return prev;
        const nextMembers = Array.from(new Set([...(prev.memberUserIds || []), ...(payload.memberUserIds || []), payload.userId]));
        const next = { ...prev, memberUserIds: nextMembers };
        activeCallRef.current = next;
        return next;
      });
    };

    const handleParticipantLeft = (payload) => {
      const current = activeCallRef.current;
      if (!current || !current.isGroup) return;
      if (payload?.roomId !== current.roomId) return;
      if (!payload?.userId) return;

      removeRemoteParticipant(payload.userId);
      closePeerConnectionForPeer(payload.userId);
    };

    const handleGroupMeetingState = (payload) => {
      if (!payload?.roomId) return;

      upsertParticipantNames(payload?.participantProfiles || []);

      markGroupCallRoomActive({
        roomId: payload.roomId,
        callType: payload.callType || "audio",
        memberUserIds: payload.memberUserIds || [],
        roomName: payload.roomName || "Group",
        startedByUserId: payload.startedByUserId || null,
      });
    };

    const handleGroupMeetingEnded = (payload) => {
      if (!payload?.roomId) return;

      setGroupCallRooms((prev) => {
        if (!prev[payload.roomId]) return prev;
        const next = { ...prev };
        delete next[payload.roomId];
        return next;
      });

      const current = activeCallRef.current;
      if (current?.isGroup && current?.roomId === payload.roomId) {
        cleanupCallState();
      }
    };

    const handleRejected = (payload) => {
      const current = activeCallRef.current;
      if (!current) return;
      if (payload?.roomId !== current.roomId) return;
      if (!current.isGroup && payload?.fromUserId !== current.peerUserId) return;

      if (current.isGroup && payload?.fromUserId) {
        removeRemoteParticipant(payload.fromUserId);
        closePeerConnectionForPeer(payload.fromUserId);
        return;
      }

      cleanupCallState();
    };

    const handleEnded = (payload) => {
      const current = activeCallRef.current;
      if (!current) return;
      if (payload?.roomId !== current.roomId) return;

      if (current.isGroup && payload?.fromUserId) {
        removeRemoteParticipant(payload.fromUserId);
        return;
      }

      if (payload?.fromUserId !== current.peerUserId) return;

      cleanupCallState();
    };

    const handleSignal = async (payload) => {
      const current = activeCallRef.current;
      if (!current) return;
      if (payload?.roomId !== current.roomId) return;
      if (!current.isGroup && payload?.fromUserId !== current.peerUserId) return;
      if (current.isGroup && !payload?.fromUserId) return;

      const signalPeerId = current.isGroup ? payload.fromUserId : current.peerUserId;

      try {
        const pc = createPeerConnection(signalPeerId, current.roomId);

        if (payload.signalType === "offer") {
          await pc.setRemoteDescription(new RTCSessionDescription(payload.signal));
          if (current.isGroup) {
            await flushPendingIceCandidatesForPeer(pc, signalPeerId);
          } else {
            await flushPendingIceCandidates(pc);
          }
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);

          const accessToken = getAccessToken();
          if (!accessToken) return;

          socket.emit("CALL_SIGNAL", {
            accessToken,
            roomId: current.roomId,
            toUserId: signalPeerId,
            signalType: "answer",
            signal: answer,
          });

          const next = { ...current, status: "connected" };
          setActiveCall(next);
          activeCallRef.current = next;
        }

        if (payload.signalType === "answer") {
          await pc.setRemoteDescription(new RTCSessionDescription(payload.signal));
          if (current.isGroup) {
            await flushPendingIceCandidatesForPeer(pc, signalPeerId);
          } else {
            await flushPendingIceCandidates(pc);
          }
          const next = { ...current, status: "connected" };
          setActiveCall(next);
          activeCallRef.current = next;
        }

        if (payload.signalType === "ice-candidate" && payload.signal) {
          if (pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(payload.signal));
          } else {
            if (current.isGroup) {
              const queued = pendingIceCandidatesByPeerRef.current.get(signalPeerId) || [];
              queued.push(payload.signal);
              pendingIceCandidatesByPeerRef.current.set(signalPeerId, queued);
            } else {
              pendingIceCandidatesRef.current.push(payload.signal);
            }
          }
        }

        if (payload.signalType === "camera-state") {
          const enabled = payload?.signal?.enabled;
          if (typeof enabled === "boolean") {
            if (current.isGroup) {
              setRemoteParticipants((prev) => prev.map((item) => (
                item.userId === signalPeerId ? { ...item, isCameraEnabled: enabled } : item
              )));
            }
            setIsPeerCameraEnabled(enabled);
          }
        }

        if (payload.signalType === "mic-state") {
          const enabled = payload?.signal?.enabled;
          if (typeof enabled === "boolean") {
            if (current.isGroup) {
              setRemoteParticipants((prev) => prev.map((item) => (
                item.userId === signalPeerId ? { ...item, isMicEnabled: enabled } : item
              )));
            }
            setIsPeerMicEnabled(enabled);
          }
        }
      } catch (error) {
        console.error("Call signal handling failed", error);
      }
    };

    socket.on("chat:call_incoming", handleIncoming);
    socket.on("chat:call_accepted", handleAccepted);
    socket.on("chat:call_rejected", handleRejected);
    socket.on("chat:call_ended", handleEnded);
    socket.on("chat:call_participant_joined", handleParticipantJoined);
    socket.on("chat:call_participant_left", handleParticipantLeft);
    socket.on("chat:group_meeting_state", handleGroupMeetingState);
    socket.on("chat:group_meeting_ended", handleGroupMeetingEnded);
    socket.on("chat:call_signal", handleSignal);
    socket.on("connect", requestActiveGroupMeetings);

    if (socket.connected) {
      requestActiveGroupMeetings();
    }

    return () => {
      socket.off("chat:call_incoming", handleIncoming);
      socket.off("chat:call_accepted", handleAccepted);
      socket.off("chat:call_rejected", handleRejected);
      socket.off("chat:call_ended", handleEnded);
      socket.off("chat:call_participant_joined", handleParticipantJoined);
      socket.off("chat:call_participant_left", handleParticipantLeft);
      socket.off("chat:group_meeting_state", handleGroupMeetingState);
      socket.off("chat:group_meeting_ended", handleGroupMeetingEnded);
      socket.off("chat:call_signal", handleSignal);
      socket.off("connect", requestActiveGroupMeetings);
    };
  }, [cleanupCallState, closePeerConnectionForPeer, createPeerConnection, flushPendingIceCandidates, flushPendingIceCandidatesForPeer, getAccessToken, markGroupCallRoomActive, playIncomingAlert, removeRemoteParticipant, sendOfferToPeer, upsertParticipantNames, user?.id]);

  useEffect(() => {
    return () => {
      cleanupCallState();

      if (ringtoneContextRef.current) {
        ringtoneContextRef.current.close().catch(() => {});
        ringtoneContextRef.current = null;
      }

      if (ringtoneAudioRef.current) {
        try {
          ringtoneAudioRef.current.pause();
          ringtoneAudioRef.current.src = "";
        } catch (_) {
          // ignore audio cleanup errors
        }
        ringtoneAudioRef.current = null;
      }
    };
  }, [cleanupCallState]);

  const value = useMemo(() => ({
    incomingCall,
    activeCall,
    localStream: localStreamState,
    remoteStream: remoteStreamState,
    remoteParticipants,
    groupCallRooms,
    isMicEnabled,
    isCameraEnabled,
    isPeerCameraEnabled,
    isPeerMicEnabled,
    hasOngoingCall: Boolean(incomingCall || activeCall),
    startCall,
    startGroupCall,
    reconnectGroupCall,
    acceptIncomingCall,
    rejectIncomingCall,
    endCall,
    toggleMic,
    toggleCamera,
  }), [incomingCall, activeCall, localStreamState, remoteStreamState, remoteParticipants, groupCallRooms, isMicEnabled, isCameraEnabled, isPeerCameraEnabled, isPeerMicEnabled, startCall, startGroupCall, reconnectGroupCall, acceptIncomingCall, rejectIncomingCall, endCall, toggleMic, toggleCamera]);

  return (
    <GlobalCallContext.Provider value={value}>
      {children}
    </GlobalCallContext.Provider>
  );
};

export const useGlobalCall = () => {
  const context = useContext(GlobalCallContext);
  if (!context) {
    throw new Error("useGlobalCall must be used within GlobalCallProvider");
  }

  return context;
};
