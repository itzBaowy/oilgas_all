import { useEffect, useRef } from "react";
import { useMusicStore } from "@/store/MusicStore";

/**
 * useBackgroundMusic
 * Mount một lần duy nhất ở App.jsx.
 * - Tự động phát nhạc nền loops sau user interaction đầu tiên.
 * - Đồng bộ trạng thái mute từ MusicStore (Zustand).
 */
export function useBackgroundMusic(src = "/bg-music.mp3") {
  const audioRef = useRef(null);
  const isMuted = useMusicStore((s) => s.isMuted);
  const startedRef = useRef(false);

  // Khởi tạo Audio element 1 lần duy nhất
  useEffect(() => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.3; // 30% — nhẹ nhàng, không làm phiền
    audio.muted = useMusicStore.getState().isMuted;
    audioRef.current = audio;

    // Browser autoplay policy: cần user interaction trước khi play
    const tryPlay = () => {
      if (startedRef.current) return;
      if (useMusicStore.getState().isMuted) return;
      audio.play().then(() => {
        startedRef.current = true;
      }).catch(() => {
        // Bị block → đợi interaction tiếp theo
      });
    };

    document.addEventListener("click", tryPlay);
    document.addEventListener("keydown", tryPlay);

    return () => {
      audio.pause();
      audio.src = "";
      document.removeEventListener("click", tryPlay);
      document.removeEventListener("keydown", tryPlay);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  // Sync muted state → audio element mỗi khi MusicStore thay đổi
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;

      if (isMuted) {
        audioRef.current.pause();
        startedRef.current = false;
        return;
      }

      audioRef.current.play().then(() => {
        startedRef.current = true;
      }).catch(() => {
        // Có thể vẫn bị browser chặn nếu chưa có interaction.
      });
    }
  }, [isMuted]);
}
