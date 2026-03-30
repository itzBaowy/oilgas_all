import { useEffect, useState } from "react";
import styled from "styled-components";
import { useUserStore } from "../store/UserStore";
import Sidebar from "../components/common/Sidebar";
import Topbar from "../components/common/Topbar";
import { useGetUserInfo } from "@/hooks/AuthHooks/useGetUserInfo";
import Spinner from "@/components/common/Spinner";
import { useAppStore } from "@/store/AppStore";
import { useLocation } from "react-router-dom";
//BẠN KHÔNG CÓ QUYỀN CHỈNH SỬA FILE NÀY - LIÊN HỆ LEADER NẾU CÓ VẤN ĐỀ
const CommonLayout = ({ children }) => {
  const { loading, getInfo } = useGetUserInfo();
  const { appReady, setAppReady } = useAppStore();
  const location = useLocation();

  const [menuItem, setMenuItem] = useState("Dashboard");

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const init = async () => {
      await getInfo();
      setTimeout(() => setAppReady(true), 2000);
    };
    init();
  }, []);

  const user = useUserStore((state) => state.user);

  if (!appReady || loading || !user) {
    return (
      <LoadingOverlay>
        <Spinner />
        <p>Loading system data...</p>
      </LoadingOverlay>
    );
  }

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };
  const isChatPage = location.pathname.includes("chat-realtime");
  return (
    <LayoutContainer>
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileMenuOpen}
        onToggle={toggleSidebar}
        onMobileClose={() => setIsMobileMenuOpen(false)}
        setMenuItem={setMenuItem}
        permissions={user.permissions}
      />
      <MainContent $isCollapsed={isSidebarCollapsed} $isChatPage={isChatPage}>
        <Topbar
          onMenuClick={toggleMobileMenu}
          onToggleSidebar={toggleSidebar}
          isSidebarCollapsed={isSidebarCollapsed}
          activeItem={menuItem}
          user={user}
        />
        <ContentArea $isNoPadding={isChatPage}>{children}</ContentArea>
      </MainContent>
    </LayoutContainer>
  );
};

export default CommonLayout;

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
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  /* SỬA ĐOẠN NÀY */
  /* Khi đóng sidebar, cho margin-left nhỏ lại (bằng chiều rộng sidebar thu nhỏ) */
  margin-left: ${(props) => (props.$isCollapsed ? "70px" : "260px")};
  
  /* Đảm bảo nội dung không bao giờ vượt quá chiều rộng màn hình */
  width: ${(props) => (props.$isCollapsed ? "calc(100% - 70px)" : "calc(100% - 260px)")};
  min-height: 100vh;
  height: ${(props) => (props.$isChatPage ? "100vh" : "auto")};
  overflow: ${(props) => (props.$isChatPage ? "hidden" : "visible")};
  background: var(--background);

  @media (max-width: 768px) {
    margin-left: 0;
    width: 100%;
  }
`;

const ContentArea = styled.div`
  flex: 1;
  padding: ${(props) => (props.$isNoPadding ? "0" : "24px")};
  overflow-y: ${(props) => (props.$isNoPadding ? "hidden" : "auto")};
  display: ${(props) => (props.$isNoPadding ? "flex" : "block")};
  flex-direction: column;
  height: auto; 
  min-height: 0; /* Add this to ensure it can shrink properly in flex container */

  @media (max-width: 768px) {
    padding: ${(props) => (props.$isNoPadding ? "0" : "12px")};
  }
`;

const LoadingOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
background: var(--background);
color: var(--foreground);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  color: white;
  flex-direction: column;
  gap: 15px;
`;
