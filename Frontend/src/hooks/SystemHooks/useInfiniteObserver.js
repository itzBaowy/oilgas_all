import { useCallback, useRef } from "react";

export const useInfiniteObserver = (fetchNextPage, hasNextPage, rootRef) => {
  const observer = useRef(null);

  const loaderRef = useCallback(
    (node) => {
      if (observer.current) observer.current.disconnect();

      if (node && hasNextPage) {
        observer.current = new IntersectionObserver(
          (entries) => {
            if (entries[0].isIntersecting) {
              fetchNextPage();
            }
          },
          {
            root: rootRef.current,
            threshold: 0.1,
            rootMargin: "100px",
          },
        );
        observer.current.observe(node);
      }
    },
    [fetchNextPage, hasNextPage, rootRef],
  );

  return loaderRef;
};
