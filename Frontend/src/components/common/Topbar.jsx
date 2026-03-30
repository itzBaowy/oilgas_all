import React, { useEffect, useRef, useState } from "react";
import { Menu, Bell, ChevronDown, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import * as S from "../styles/Topbar.styled";
import { DropdownMenuShortcuts } from "../ProfileDropdown";
import { AvatarName } from "../Avatar";
import Logo from "/OilRigLogo.png";
import { NotificationDrawer } from "../NotificationDrawer";
import { CountUnreadNotifications } from "@/hooks/SystemHooks/useCountUnread";
import ClockDisplay from "./Clock";
import {
  useNotificationSignalStore,
  useNotificationStore,
} from "@/store/NotificationStore";
import { fireConfettiFromRef } from "@/Effects/fireConfetti";
import { NotificationDetail } from "./NotificationDetail";
import { SendMessageDialog } from "./SendMessageDialog";
import { AIChatDialog } from "./AIChatDialog";

const Topbar = ({ onMenuClick, isLogo, activeItem, user}) => {  const [openAiChat, setOpenAiChat] = useState(false);
  const refreshFlag = useNotificationSignalStore((s) => s.refreshFlag);
  const open = useNotificationStore((s) => s.openNotificationStack);
  const setOpenNotifications = useNotificationStore(
    (s) => s.setOpenNotifications,
  );
  const openDialog = useNotificationStore((s) => s.openDialog);
  const setOpenDialog = useNotificationStore(
    (s) => s.setOpenNotificationDialog,
  );
  const openSendMessage = useNotificationStore((s) => s.openSendMessage);
  const setOpenSendMessage = useNotificationStore((s) => s.setOpenSendMessage);

  const { data, refetch } = CountUnreadNotifications(user.id);
  const bellRef = useRef(null);

  useEffect(() => {
    refetch();

    if (bellRef && refreshFlag !== 0) {
      fireConfettiFromRef(bellRef);
    }
  }, [refreshFlag, bellRef]);

  return (
    <>
      <S.TopbarContainer>
        <S.LeftSection>
          <S.MobileMenuButton onClick={onMenuClick}>
            <Menu size={24} />
          </S.MobileMenuButton>
          {isLogo ? (
            <S.LogoWrapper>
              <img src={Logo} alt="OilRigLogo" />
            </S.LogoWrapper>
          ) : (
            <S.PageTitle>
              <S.Breadcrumb>
                <S.BreadcrumbItem $isActive>{activeItem}</S.BreadcrumbItem>
              </S.Breadcrumb>
            </S.PageTitle>
          )}
        </S.LeftSection>

        <S.RightSection>
          <ClockDisplay />
          <NotificationDrawer
            open={open}
            onClose={() => setOpenNotifications(false)}
            unRead={data}
          >
            <S.NotificationButton
              ref={bellRef}
              onClick={(e) => {
                e.preventDefault();
                setOpenNotifications(true);
              }}
            >
              <Bell size={24} />
              {data !== 0 && <S.NotificationBadge>{data}</S.NotificationBadge>}
            </S.NotificationButton>
          </NotificationDrawer>

          <S.NotificationButton
            onClick={(event) => {
              event.preventDefault();
              setOpenAiChat(true);
            }}
            title="AI Assistant"
          >
            <Sparkles size={22} />
          </S.NotificationButton>

          <DropdownMenuShortcuts>
            <S.UserProfile>
              <S.Avatar>
                <AvatarName
                  name={user.fullName}
                  avatarCloudId={user.avatarCloudId}
                  size="default"
                />
              </S.Avatar>
              <S.UserInfo>
                <S.UserName>{user.fullName}</S.UserName>
                <S.UserRole>{user.role}</S.UserRole>
              </S.UserInfo>
              <S.ChevronIcon>
                <ChevronDown size={16} />
              </S.ChevronIcon>
            </S.UserProfile>
          </DropdownMenuShortcuts>
        </S.RightSection>
      </S.TopbarContainer>
      <NotificationDetail
        open={openDialog}
        close={() => {
          setOpenDialog(false);
          setOpenNotifications(true);
        }}
      />
      <SendMessageDialog
        open={openSendMessage}
        closeDialog={() => setOpenSendMessage(false)}
        back={() => {
          setOpenSendMessage(false);
          setOpenNotifications(true);
        }}
      />
      <AIChatDialog
        open={openAiChat}
        closeDialog={() => setOpenAiChat(false)}
      />
    </>
  );
};

export default Topbar;
