import { useInfiniteQuery } from "@tanstack/react-query";
import { GetNotifications } from "@/services/System/notificationService";

export const useNotificationInfiniteQuery = (userId) => {
  return useInfiniteQuery({
    queryKey: ["notifications", userId],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await GetNotifications({
        page: pageParam,
        pageSize: 5,
      });

      return res.data.data;
    },
    getNextPageParam: (lastPage) => {
      const { page, totalPage } = lastPage;

      if (page < totalPage) return page + 1;
      return undefined;
    },
    enabled: !!userId,
    staleTime: 1000 * 30,
    cacheTime: 1000 * 60 * 5,
  });
};
