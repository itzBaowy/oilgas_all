import styled from "styled-components";

/* ================= Overlay ================= */

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: hsl(var(--background) / 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

/* ================= Modal ================= */

export const ModalContent = styled.div`
  background: hsl(var(--card));
  border-radius: 16px;
  width: 90%;
  max-width: 700px;
  max-height: 80vh;
  overflow: hidden;
  border: 1px solid hsl(var(--border));
  box-shadow: 0 20px 60px hsl(var(--foreground) / 0.15);
`;

/* ================= Header ================= */

export const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid hsl(var(--border));
`;

export const ModalTitle = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: hsl(var(--foreground));
  margin: 0;
  display: flex;
  align-items: center;
`;

export const CloseButton = styled.button`
  background: transparent;
  border: none;
  color: hsl(var(--muted-foreground));
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.2s;

  &:hover {
    background: hsl(var(--muted));
    color: hsl(var(--foreground));
  }
`;

/* ================= Body ================= */

export const ModalBody = styled.div`
  padding: 24px;
  overflow-y: auto;
  max-height: calc(80vh - 88px);

  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: hsl(var(--muted));
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: hsl(var(--muted-foreground) / 0.4);
    border-radius: 4px;

    &:hover {
      background: hsl(var(--muted-foreground) / 0.6);
    }
  }
`;

/* ================= Admin Message ================= */

export const AdminMessage = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;

  svg {
    color: hsl(var(--warning));
    margin-bottom: 24px;
    filter: drop-shadow(0 0 20px hsl(var(--warning) / 0.4));
  }

  h3 {
    font-size: 28px;
    font-weight: 700;
    color: hsl(var(--warning));
    margin: 0 0 12px 0;
  }

  p {
    font-size: 16px;
    color: hsl(var(--muted-foreground));
    margin: 0;
    font-weight: 500;
  }
`;

/* ================= Categories ================= */

export const CategorySection = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const CategoryTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: hsl(var(--primary));
  margin: 0 0 12px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid hsl(var(--primary) / 0.3);
`;

/* ================= Permissions ================= */

export const PermissionList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 8px;
`;

export const PermissionItem = styled.li`
  padding: 10px 14px;
  background: hsl(var(--muted));
  border: 1px solid hsl(var(--border));
  border-radius: 8px;
  color: hsl(var(--foreground));
  font-size: 13px;
  transition: all 0.2s;

  &:hover {
    background: hsl(var(--accent));
    border-color: hsl(var(--primary) / 0.5);
  }
`;