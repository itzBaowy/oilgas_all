import styled from "styled-components";

export const SidebarContainer = styled.aside`
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  background: var(--sidebar);
  border-right: 1px solid var(--sidebar-border);
  width: ${(props) => (props.$isCollapsed ? "70px" : "260px")};
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  cursor: pointer;
  z-index: 50;

  @media (max-width: 768px) {
    /* Reset tất cả desktop styles */
    width: 260px !important;
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
    transform: translateX(${(props) => (props.$isMobileOpen ? "0" : "-100%")});
    z-index: 1000;
    box-shadow: ${(props) =>
      props.$isMobileOpen ? "4px 0 24px rgba(0,0,0,0.35)" : "none"};
  }
`;

export const LogoSection = styled.div`
  height: 72px;
  display: flex;
  align-items: center;
  padding: 0 ${(props) => (props.$isCollapsed ? "0" : "20px")};
  justify-content: ${(props) => (props.$isCollapsed ? "center" : "flex-start")};
  border-bottom: 1px solid var(--sidebar-border);
  gap: 12px;
  overflow: hidden;

  @media (max-width: 768px) {
    padding: 0 20px;
    justify-content: flex-start;
  }
`;

export const LogoIcon = styled.div`
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #ff8c42 0%, #ff6b35 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
`;

export const LogoImage = styled.img`
  width: 80px;
  height: auto;
  object-fit: contain;
  opacity: ${(props) => (props.$isCollapsed ? "0" : "1")};
  transition: opacity 0.2s;

  @media (max-width: 768px) {
    opacity: 1;
  }
`;

export const SidebarMenu = styled.nav`
  padding: 20px 0;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;

  &::-webkit-scrollbar { width: 5px; }
  &::-webkit-scrollbar-track { background: var(--sidebar); }
  &::-webkit-scrollbar-thumb {
    background: var(--sidebar-border);
    border-radius: 5px;
  }
`;

export const MenuItemWrapper = styled.div`
  margin-bottom: 4px;
  display: flex;
  flex-direction: column;
`;

export const MenuButton = styled.div`
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: ${(props) =>
    props.$isActive ? "var(--sidebar-primary)" : "var(--sidebar-foreground)"};
  cursor: pointer;
  transition: all 0.2s;
  gap: 12px;
  background: ${(props) =>
    props.$isActive ? "var(--sidebar-accent)" : "transparent"};
  position: relative;
  border-radius: ${(props) => (props.$isCollapsed ? "100%" : "25px")};
  margin: ${(props) => (props.$isCollapsed ? "0 10px" : "0")};

  &:hover {
    background: var(--sidebar-accent);
    color: var(--sidebar-primary);
  }

  svg {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }

  ${(props) =>
    props.$isCollapsed &&
    `
    justify-content: center;
    padding: 12px 0;
    & > span { display: none; }
    & > .chevron-icon { display: none; }
  `}

  @media (max-width: 768px) {
    border-radius: 25px !important;
    margin: 0 !important;
    padding: 12px 20px !important;
    justify-content: flex-start !important;
  }
`;

export const CategoryLabel = styled.div`
  font-size: 11px;
  font-weight: 600;
  color: var(--muted-foreground);
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 0 20px;
  margin-bottom: 8px;
  opacity: ${(props) => (props.$isCollapsed ? "0" : "1")};
  transition: opacity 0.2s;
  white-space: nowrap;

  @media (max-width: 768px) {
    opacity: 1 !important;
  }
`;

export const SubMenuContainer = styled.div`
  background: var(--sidebar-accent);
  overflow: hidden;
  max-height: ${(props) => (props.$isOpen ? "500px" : "0")};
  transition: max-height 0.3s ease-in-out;
`;

export const SubMenuItem = styled.div`
  display: flex;
  align-items: center;
  padding: 12px 20px 12px 52px;
  font-size: 13px;
  gap: 12px;
  color: ${(props) =>
    props.$isActive ? "var(--sidebar-primary)" : "var(--sidebar-foreground)"};
  cursor: pointer;
  transition: all 0.2s;
  background: ${(props) =>
    props.$isActive ? "var(--sidebar-accent)" : "transparent"};
  border-radius: 25px;

  &:hover {
    background: var(--sidebar-accent);
    color: var(--sidebar-primary);
  }

  svg {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }
`;

export const MenuText = styled.span`
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  opacity: ${(props) => (props.$isCollapsed ? "0" : "1")};
  transition: opacity 0.2s;

  @media (max-width: 768px) {
    opacity: 1 !important;
  }
`;

export const MobileOverlay = styled.div`
  display: none;

  @media (max-width: 768px) {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 999;
    opacity: ${(props) => (props.$isOpen ? "1" : "0")};
    pointer-events: ${(props) => (props.$isOpen ? "all" : "none")};
    transition: opacity 0.3s;
  }
`;