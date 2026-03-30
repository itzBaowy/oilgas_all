import { useUserStore } from "./../../store/UserStore";
import { Outlet } from "react-router-dom";
import { useState } from "react";
import ProfileNavbar from "@/components/profile/ProfileNavbar";
import * as S from "@/components/profile/styles/UserOverview.styled";

export default function Profile() {
  const user = useUserStore((state) => state.user);
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <S.ProfileContainer>
      <S.ProfileWrapper>
        <ProfileNavbar activeTab={activeTab} onTabChange={setActiveTab} />
        <S.ProfileContent>
          <Outlet context={{ user }} />
        </S.ProfileContent>
      </S.ProfileWrapper>
    </S.ProfileContainer>
  );
}
