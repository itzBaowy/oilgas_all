import { useEffect } from "react";
import { CheckCircle, Clock, MapPin, Monitor, Chrome } from "lucide-react";
import { useSecurityStore } from "@/store/SecurityStore";
import { useRecentLoginActivity } from "@/hooks/AuthHooks/useChangePassword";
import { formatDateTime } from "@/utils/FormatDate";
import * as S from "./styles/Security.styled";

const RecentLog = () => {
  const security = useSecurityStore((state) => state.security);
  const { getRecentLoginActivity, loading } = useRecentLoginActivity();

  const recentLoginActivity = security?.recentLoginActivity || [];

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        await getRecentLoginActivity();
      } catch (error) {
        console.error("Failed to fetch recent login activity:", error);
      }
    };
    
    fetchActivity();
  }, [getRecentLoginActivity]);

  return (
    <S.ActivitySection>
      <S.SectionHeader>
        <S.SectionIcon>
          <CheckCircle />
        </S.SectionIcon>
        <S.SectionTitle>Recent Login Activity</S.SectionTitle>
      </S.SectionHeader>

      <S.ActivityList>
        {loading ? (
          <S.ActivityItem>
            <S.ActivityInfo>
              <div className="text-gray-400">Loading...</div>
            </S.ActivityInfo>
          </S.ActivityItem>
        ) : recentLoginActivity.length > 0 ? (
          recentLoginActivity.map((login) => (
            <S.ActivityItem key={login.id}>
              <S.ActivityInfo>
                <S.ActivityIcon>
                  <CheckCircle />
                </S.ActivityIcon>
                <S.ActivityDetails>
                  <S.ActivityLocation>
                    <MapPin size={14} className="mr-1" />
                    {login.location || "Unknown Location"}
                    <span className="mx-2 text-gray-500">•</span>
                    <Monitor size={14} className="mr-1" />
                    {login.device || "Unknown Device"}
                    <span className="mx-2 text-gray-500">•</span>
                    <Chrome size={14} className="mr-1" />
                    {login.browser || "Unknown Browser"}
                  </S.ActivityLocation>
                  <S.ActivityTime>
                    <Clock size={12} className="mr-1" />
                    {formatDateTime(login.loginAt)}
                  </S.ActivityTime>
                </S.ActivityDetails>
              </S.ActivityInfo>
            </S.ActivityItem>
          ))
        ) : (
          <S.ActivityItem>
            <S.ActivityInfo>
              <div className="text-gray-400 text-sm">
                No recent login activity
              </div>
            </S.ActivityInfo>
          </S.ActivityItem>
        )}
      </S.ActivityList>
    </S.ActivitySection>
  );
};

export default RecentLog;
