import { useEffect, useRef } from "react";

/**
 * useSecretCode
 *
 * Listens for multiple secret key sequences simultaneously and fires the
 * matching callback the instant the user completes any registered sequence.
 *
 * @param {Array<{ sequence: string[], onMatch: () => void }>} codes
 *   An array of objects, each describing one secret code:
 *     - `sequence`  – ordered array of KeyboardEvent.key values
 *                     (e.g. ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", " "])
 *     - `onMatch`   – callback fired when the sequence is fully matched
 *
 * Design notes
 * ─────────────
 * • One shared rolling buffer is kept in a ref so keystroke history never
 *   triggers React re-renders.
 * • The buffer never grows past the longest registered sequence, keeping
 *   memory usage constant regardless of how long the user types.
 * • Each keydown event checks all registered sequences — O(n × m) per
 *   keystroke where n = number of codes and m = max sequence length.
 * • On a match the buffer is cleared immediately to prevent the same sequence
 *   from matching twice without re-typing it.
 * • The event listener is removed on component unmount, preventing memory
 *   leaks in long-lived global layouts like App.jsx.
 */
const useSecretCode = (codes) => {
  // Shared rolling buffer — stored in a ref to avoid causing re-renders
  const bufferRef = useRef([]);

  // Stable ref to the codes array so the effect never needs to re-run
  // even when the caller passes a new inline array on each render.
  const codesRef = useRef(codes);
  
  useEffect(() => {
    codesRef.current = codes;
  }, [codes]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeCodes = codesRef.current;
      if (!activeCodes?.length) return;

      // Size the buffer to the longest registered sequence
      const maxLen = Math.max(...activeCodes.map((c) => c.sequence.length));

      // Append the new key and trim to maxLen
      bufferRef.current = [...bufferRef.current, e.key].slice(-maxLen);

      // Check every registered sequence for an exact tail-match
      for (const { sequence, onMatch } of activeCodes) {
        const len = sequence.length;
        const tail = bufferRef.current.slice(-len);

        if (tail.length === len && tail.every((k, i) => k === sequence[i])) {
          bufferRef.current = []; // clear immediately — no duplicate triggers
          onMatch?.();
          break; // only one sequence can win per keystroke
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    // Cleanup on unmount — prevents stacked listeners / memory leaks
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [codes]); // stable empty deps — handler always reads from codesRef.current
};

export default useSecretCode;
