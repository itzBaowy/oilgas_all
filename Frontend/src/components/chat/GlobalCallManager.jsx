import React, { useEffect, useState } from "react";
import { Camera, CameraOff, Maximize2, Mic, MicOff, Minimize2, Phone, PhoneOff, Video } from "lucide-react";
import { useUserStore } from "@/store/UserStore";
import { router } from "@/routes/route";
import { useGlobalCall } from "@/context/GlobalCallContext";

const callStatusLabel = (status) => {
  if (status === "calling") return "Calling...";
  if (status === "connecting") return "Connecting...";
  return "Connected";
};

const GlobalCallManager = () => {
  const user = useUserStore((state) => state.user);
  const {
    incomingCall,
    activeCall,
    localStream,
    remoteStream,
    remoteParticipants,
    isMicEnabled,
    isCameraEnabled,
    isPeerCameraEnabled,
    isPeerMicEnabled,
    acceptIncomingCall,
    rejectIncomingCall,
    endCall,
    toggleMic,
    toggleCamera,
  } = useGlobalCall();

  const [isExpanded, setIsExpanded] = useState(false);
  const localVideoRef = React.useRef(null);
  const remoteVideoRef = React.useRef(null);
  const remoteAudioRef = React.useRef(null);

  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream || null;
      if (localStream) {
        localVideoRef.current.play().catch(() => {});
      }
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream || null;
      if (remoteStream) {
        remoteVideoRef.current.play().catch(() => {});
      }
    }

    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = remoteStream || null;
      if (remoteStream) {
        remoteAudioRef.current.play().catch(() => {});
      }
    }
  }, [remoteStream]);

  const handleOpenChat = () => {
    if (!incomingCall || !user?.role) return;

    sessionStorage.setItem(
      "pendingIncomingCall",
      JSON.stringify({
        roomId: incomingCall.roomId,
        fromUserId: incomingCall.fromUserId,
        fromUserName: incomingCall.fromUserName,
        callType: incomingCall.callType,
      })
    );

    router.navigate(`/${user.role.toLowerCase()}/chat-realtime`);
  };

  const participantTiles = activeCall?.isGroup
    ? (remoteParticipants || []).map((participant) => ({
      key: participant.userId,
      name: participant.userName || participant.userId,
      stream: participant.stream,
      isCameraEnabled: participant.isCameraEnabled !== false,
      isMicEnabled: participant.isMicEnabled !== false,
    }))
    : [{
      key: activeCall?.peerUserId || "remote",
      name: activeCall?.peerUserName || "Peer",
      stream: remoteStream,
      isCameraEnabled: isPeerCameraEnabled,
      isMicEnabled: isPeerMicEnabled,
    }];

  const gridTemplateColumns = participantTiles.length <= 1
    ? "1fr"
    : participantTiles.length <= 4
      ? "1fr 1fr"
      : "1fr 1fr 1fr";

  return (
    <>
      {incomingCall && !activeCall && (
        <div
          style={{
            position: "fixed",
            right: 20,
            bottom: 20,
            zIndex: 4000,
            width: 340,
            background: "var(--background)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            boxShadow: "0 12px 30px rgba(0,0,0,0.2)",
            padding: 12,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--foreground)" }}>
            Incoming {incomingCall.callType === "video" ? "video" : "audio"} call
          </div>
          <div style={{ marginTop: 4, fontSize: 13, color: "var(--muted-foreground)" }}>
            {incomingCall.fromUserName || "Someone"} is calling
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handleOpenChat}
              style={{
                border: "1px solid var(--border)",
                borderRadius: 9999,
                padding: "6px 12px",
                cursor: "pointer",
                background: "var(--background)",
                color: "var(--foreground)",
                fontWeight: 700,
              }}
            >
              Open Chat
            </button>
            <button
              type="button"
              onClick={acceptIncomingCall}
              style={{
                border: "none",
                borderRadius: 9999,
                padding: "6px 12px",
                cursor: "pointer",
                background: "#10b981",
                color: "white",
                fontWeight: 700,
              }}
            >
              Accept
            </button>
            <button
              type="button"
              onClick={rejectIncomingCall}
              style={{
                border: "none",
                borderRadius: 9999,
                padding: "6px 12px",
                cursor: "pointer",
                background: "#ef4444",
                color: "white",
                fontWeight: 700,
              }}
            >
              Reject
            </button>
          </div>
        </div>
      )}

      {activeCall && (
        <div
          style={{
            position: "fixed",
            right: isExpanded ? 12 : 20,
            bottom: isExpanded ? 12 : incomingCall ? 190 : 20,
            zIndex: 3999,
            top: isExpanded ? 12 : "auto",
            width: isExpanded ? "min(1100px, calc(100vw - 24px))" : 420,
            maxWidth: "calc(100vw - 24px)",
            maxHeight: isExpanded ? "calc(100vh - 24px)" : "none",
            border: "1px solid var(--border)",
            borderRadius: 14,
            background: "var(--background)",
            boxShadow: "0 14px 28px rgba(0,0,0,0.15)",
            padding: 12,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <audio ref={remoteAudioRef} autoPlay playsInline />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--foreground)", fontWeight: 700, fontSize: 14 }}>
              {activeCall.callType === "video" ? <Video size={16} /> : <Phone size={16} />}
              {activeCall.callType === "video" ? "Video Call" : "Voice Call"}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {activeCall.callType === "video" && (
                <button
                  type="button"
                  onClick={() => setIsExpanded((prev) => !prev)}
                  style={{
                    border: "1px solid var(--border)",
                    borderRadius: 9999,
                    padding: "6px 10px",
                    background: "var(--background)",
                    color: "var(--foreground)",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>
              )}
              <div style={{ color: "var(--muted-foreground)", fontSize: 12 }}>{callStatusLabel(activeCall.status)}</div>
            </div>
          </div>

          {activeCall.callType === "video" ? (
            <div
              style={{
                display: "grid",
                gridTemplateColumns,
                gap: 10,
                alignItems: "stretch",
              }}
            >
              {participantTiles.map((participant) => (
                <div
                  key={participant.key}
                  style={{
                    position: "relative",
                    minHeight: isExpanded ? 320 : 190,
                    borderRadius: 10,
                    overflow: "hidden",
                    background: "#0f172a",
                  }}
                >
                  <video
                    autoPlay
                    playsInline
                    ref={(node) => {
                      if (!node) return;
                      node.srcObject = participant.stream || null;
                      if (participant.stream) {
                        node.play().catch(() => {});
                      }
                    }}
                    style={{
                      width: "100%",
                      height: "100%",
                      minHeight: isExpanded ? 320 : 190,
                      objectFit: "cover",
                      display: "block",
                      opacity: participant.stream && participant.isCameraEnabled ? 1 : 0,
                    }}
                  />
                  {!participant.stream && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#cbd5e1",
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      Waiting for {participant.name} video...
                    </div>
                  )}
                  {participant.stream && !participant.isCameraEnabled && (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        color: "#cbd5e1",
                        background: "linear-gradient(180deg, rgba(15,23,42,0.75) 0%, rgba(2,6,23,0.9) 100%)",
                      }}
                    >
                      <CameraOff size={28} />
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{participant.name} turned off camera</span>
                    </div>
                  )}
                  <div
                    style={{
                      position: "absolute",
                      left: 8,
                      bottom: 8,
                      borderRadius: 9999,
                      padding: "3px 8px",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "white",
                      background: "rgba(15, 23, 42, 0.75)",
                    }}
                  >
                    {participant.name}
                  </div>
                  {!participant.isMicEnabled && (
                    <div
                      style={{
                        position: "absolute",
                        right: 8,
                        top: 8,
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: "rgba(239,68,68,0.9)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                      }}
                      title="Muted"
                    >
                      <MicOff size={14} />
                    </div>
                  )}
                </div>
              ))}

              <div
                style={{
                  position: "relative",
                  minHeight: isExpanded ? 320 : 190,
                  borderRadius: 10,
                  overflow: "hidden",
                  background: "#0f172a",
                }}
              >
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{
                    width: "100%",
                    height: "100%",
                    minHeight: isExpanded ? 320 : 190,
                    objectFit: "cover",
                    display: "block",
                    opacity: localStream && isCameraEnabled ? 1 : 0,
                  }}
                />
                {!localStream && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#cbd5e1",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    Waiting for your camera...
                  </div>
                )}
                {localStream && !isCameraEnabled && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      color: "#cbd5e1",
                      background: "linear-gradient(180deg, rgba(15,23,42,0.75) 0%, rgba(2,6,23,0.9) 100%)",
                    }}
                  >
                    <CameraOff size={28} />
                    <span style={{ fontSize: 12, fontWeight: 700 }}>Webcam is off</span>
                  </div>
                )}
                <div
                  style={{
                    position: "absolute",
                    left: 8,
                    bottom: 8,
                    borderRadius: 9999,
                    padding: "3px 8px",
                    fontSize: 11,
                    fontWeight: 700,
                    color: "white",
                    background: "rgba(15, 23, 42, 0.75)",
                  }}
                >
                  {user?.fullName || "You"}
                </div>
                {!isMicEnabled && (
                  <div
                    style={{
                      position: "absolute",
                      right: 8,
                      top: 8,
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "rgba(239,68,68,0.9)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                    }}
                    title="Muted"
                  >
                    <MicOff size={14} />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              style={{
                width: "100%",
                padding: 24,
                borderRadius: 10,
                background: "var(--secondary)",
                textAlign: "center",
                color: "var(--foreground)",
                fontSize: 14,
              }}
            >
              Voice call in progress
            </div>
          )}

          <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              onClick={toggleMic}
              disabled={!localStream}
              style={{
                border: "1px solid var(--border)",
                borderRadius: 9999,
                padding: "8px 14px",
                background: "var(--background)",
                color: "var(--foreground)",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                cursor: localStream ? "pointer" : "not-allowed",
                fontWeight: 700,
                opacity: localStream ? 1 : 0.6,
              }}
            >
              {isMicEnabled ? <Mic size={16} /> : <MicOff size={16} />}
              {isMicEnabled ? "Mute" : "Unmute"}
            </button>

            {activeCall.callType === "video" && (
              <button
                type="button"
                onClick={toggleCamera}
                disabled={!localStream || localStream.getVideoTracks().length === 0}
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: 9999,
                  padding: "8px 14px",
                  background: "var(--background)",
                  color: "var(--foreground)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  cursor: localStream && localStream.getVideoTracks().length > 0 ? "pointer" : "not-allowed",
                  fontWeight: 700,
                  opacity: localStream && localStream.getVideoTracks().length > 0 ? 1 : 0.6,
                }}
              >
                {isCameraEnabled ? <Camera size={16} /> : <CameraOff size={16} />}
              </button>
            )}

            <button
              type="button"
              onClick={endCall}
              style={{
                border: "none",
                borderRadius: 9999,
                padding: "8px 14px",
                cursor: "pointer",
                background: "#ef4444",
                color: "white",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <PhoneOff size={18} />
              End Call
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalCallManager;
