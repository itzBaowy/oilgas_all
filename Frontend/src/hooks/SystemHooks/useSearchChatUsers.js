import { searchChatUsersByEmailService } from "@/services/Chat/ChatRoomService";
import { useQuery } from "@tanstack/react-query";

export const useSearchChatUsers = (email) => {
    const keyword = String(email || "").trim();

    return useQuery({
        queryKey: ["ChatUsersSearch", keyword],
        queryFn: async () => {
            const res = await searchChatUsersByEmailService(keyword);
            return res?.data?.data || { items: [], totalItem: 0 };
        },
        enabled: keyword.length >= 3,
    });
};
