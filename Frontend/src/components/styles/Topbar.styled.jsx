import styled from "styled-components";

export const TopbarContainer = styled.header`
  height: 72px;
  background: var(--sidebar);
  border-bottom: 1px solid var(--sidebar-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  gap: 20px;
  position: sticky;
  top: 0;
  z-index: 40;

  @media (max-width: 768px) {
    padding: 0 16px;
  }
`;

/* ================= LEFT ================= */

export const LeftSection = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

export const MobileMenuButton = styled.button`
  /* Ẩn trên desktop */
  display: none;
  background: none;
  border: none;
  color: var(--sidebar-foreground);
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s;

  &:hover {
    background: var(--sidebar-accent);
    color: var(--sidebar-primary);
  }

  /* Chỉ hiện nút hamburger trên mobile */
  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    justify-content: center;
    /* ensure touch target is large enough on phones */
    padding: 10px;
    min-width: 44px;
    min-height: 44px;
  }
`;

export const LogoWrapper = styled.div`
  width: 100px;

  img {
    width: 100%;
    height: auto;
    object-fit: contain;
  }
`;

/* ================= BREADCRUMB ================= */

export const PageTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const Breadcrumb = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--muted-foreground);
  font-size: 14px;

  @media (max-width: 480px) {
    display: none;
  }
`;

export const BreadcrumbItem = styled.span`
  color: ${(props) =>
    props.$isActive ? "var(--sidebar-foreground)" : "var(--muted-foreground)"};
  font-weight: ${(props) => (props.$isActive ? "600" : "400")};
`;

/* ================= RIGHT ================= */

export const RightSection = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

export const TimeDisplay = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--muted-foreground);
  font-size: 13px;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const Clock = styled.div`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--muted-foreground);
`;

/* ================= NOTIFICATION ================= */

export const NotificationButton = styled.button`
  position: relative;
  background: none;
  border: none;
  color: var(--sidebar-foreground);
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s;

  &:hover {
    background: var(--sidebar-accent);
    color: var(--sidebar-primary);
  }

  @media (max-width: 420px) {
    /* larger hit area on small phones */
    padding: 10px;
    min-width: 44px;
    min-height: 44px;
  }
`;

export const SidebarToggleButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--sidebar-foreground);
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s;

  &:hover {
    background: var(--sidebar-accent);
    color: var(--sidebar-primary);
  }

  @media (max-width: 768px) {
    display: none;
  }

  @media (max-width: 420px) {
    padding: 10px;
    min-width: 44px;
    min-height: 44px;
  }
`;

export const NotificationBadge = styled.div`
  position: absolute;
  top: 1px;
  right: 1px;

  min-width: 12px;
  height: 12px;
  padding: 0 2px;

  background: var(--sidebar-primary);
  color: var(--sidebar-primary-foreground);
  font-size: 8px;
  font-weight: 600;

  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;

  box-shadow: 0 0 0 2px var(--sidebar);
`;

/* ================= USER ================= */

export const UserProfile = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: var(--sidebar-accent);
  border-radius: 10px;
  border: 1px solid var(--sidebar-border);
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: var(--sidebar-accent);
    border-color: var(--sidebar-primary);
  }

  @media (max-width: 480px) {
    padding: 8px;
    gap: 0;
  }
`;

export const Avatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--sidebar-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--sidebar-primary-foreground);
  font-weight: 600;
  font-size: 14px;
`;

export const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;

  @media (max-width: 480px) {
    display: none;
  }
`;

export const UserName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: var(--sidebar-foreground);
`;

export const UserRole = styled.div`
  font-size: 11px;
  color: var(--muted-foreground);
  text-transform: capitalize;
`;

export const ChevronIcon = styled.div`
  color: var(--muted-foreground);
  display: flex;
  align-items: center;

  @media (max-width: 480px) {
    display: none;
  }
`;