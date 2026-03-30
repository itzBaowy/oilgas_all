import { SOCKET_INITIAL } from "@/messages/socket.io.message";
import { socket } from "@/socket";
import { useEffect, useRef, useState } from "react";

export const useSocket = (connect, events = {}) => {
  const [connected, setConnected] = useState(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (connect && !socket.connected) {
      socket.connect();
    }

    if (!initializedRef.current) {
      socket.on("connect", () => {
        console.log(SOCKET_INITIAL.CONNECT_SUCCESS, socket.id);
        setConnected(true);
      });

      socket.on("disconnect", () => {
        console.log(SOCKET_INITIAL.DISCONNECT);
        setConnected(false);
      });

      initializedRef.current = true;
    }

    Object.entries(events).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    return () => {
      Object.entries(events).forEach(([event, handler]) => {
        socket.off(event, handler);
      });
    };
  }, [connect]);

  const emit = (event, data) => {
    if (!socket.connected) {
      console.warn(SOCKET_INITIAL.NOT_EMIT);
      return;
    }
    socket.emit(event, data);
  };

  const disconnect = () => {
    if (socket.connected) {
      socket.disconnect();
    }
    setConnected(false);
    console.log(SOCKET_INITIAL.DISCONNECT);
  };

  return { socket, emit, disconnect, connected };
};
