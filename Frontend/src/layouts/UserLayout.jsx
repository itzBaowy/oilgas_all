import { useState } from "react";
import styled from "styled-components";
import { useUserStore } from "../store/UserStore";
import Sidebar from "../components/common/Sidebar";
import Topbar from "../components/common/Topbar";

//BẠN KHÔNG CÓ QUYỀN CHỈNH SỬA FILE NÀY - LIÊN HỆ LEADER NẾU CÓ VẤN ĐỀ
const UserCommonLayout = ({ children }) => {
  const user = useUserStore.getState().user;

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <LayoutContainer>
      <MainContent>
        <Topbar
          onMenuClick={toggleMobileMenu}
          onToggleSidebar={toggleSidebar}
          isSidebarCollapsed={isSidebarCollapsed}
          user={user}
          isLogo={true}
        />
        <ContentArea>{children}</ContentArea>
      </MainContent>
    </LayoutContainer>
  );
};

import React from "react";
import { Outlet } from "react-router";

export default function UserLayout() {
  return (
    <UserCommonLayout>
      <Outlet />
    </UserCommonLayout>
  );
}

const LayoutContainer = styled.div`
  display: flex;
  min-height: 100vh;
background: var(--background);
color: var(--foreground); 
 font-family: "Lexend", sans-serif;
`;

const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  @media (max-width: 768px) {
    margin-left: 0;
  }
`;

const ContentArea = styled.div`
  flex: 1;
  padding: 5px;
  overflow-y: auto;

  @media (max-width: 768px) {
    padding: 16px;
  }
`;
