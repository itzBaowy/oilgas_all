import styled from "styled-components";

export const PageContainer = styled.div`
  display: flex;
  height: 100%;
  width: 100%;
  background-color: var(--background);
  color: var(--foreground);
  font-family: ui-sans-serif, system-ui, sans-serif;
  overflow: hidden;
`;

export const SidebarWrapper = styled.div`
  flex-shrink: 0;
  height: 100%;
  display: flex;
  flex-direction: column;

  @media (max-width: 768px) {
    width: 100%;
    display: ${(props) => (props.$isOpen ? "flex" : "none")};
    border-right: none;
  }
`;

export const MainChatArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  min-width: 0;
  height: 100%;
  overflow: hidden;
  background-color: var(--background);

  @media (max-width: 768px) {
    width: 100%;
    height: 100%;
    display: ${(props) => (props.$isOpen ? "flex" : "none")};
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 50;
  }
`;

export const Header = styled.div`
  height: 64px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background-color: var(--background);
  z-index: 10;
  flex-shrink: 0;
`;

export const HeaderUserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const BackButton = styled.button`
  display: none;
  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    cursor: pointer;
    color: var(--foreground);
    margin-right: 8px;
    padding: 4px;
  }
`;

export const UserDetails = styled.div`
  display: flex;
  flex-direction: column;
`;

export const UserName = styled.h2`
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--foreground);
  line-height: 1.25;
`;

export const UserStatus = styled.span`
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  color: var(--muted-foreground);
`;

export const ActionButton = styled.button`
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 0;
  transition: color 0.15s;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: var(--foreground);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

export const CallIncomingBanner = styled.div`
  margin: 12px 16px 0 16px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--secondary);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

export const CallIncomingText = styled.div`
  font-size: 0.875rem;
  color: var(--foreground);
  font-weight: 600;
`;

export const CallIncomingActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const baseCallButton = `
  border: none;
  border-radius: 9999px;
  padding: 6px 12px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
`;

export const CallAcceptButton = styled.button`
  ${baseCallButton}
  background: #10b981;
  color: white;
`;

export const CallRejectButton = styled.button`
  ${baseCallButton}
  background: #ef4444;
  color: white;
`;

export const CallOverlay = styled.div`
  position: absolute;
  top: 74px;
  left: 16px;
  right: 16px;
  z-index: 30;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--background);
  box-shadow: 0 14px 28px rgba(0, 0, 0, 0.15);
  padding: 12px;
`;

export const CallHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
`;

export const CallTitle = styled.div`
  font-size: 0.875rem;
  color: var(--foreground);
  font-weight: 700;
`;

export const CallStatus = styled.div`
  font-size: 0.75rem;
  color: var(--muted-foreground);
`;

export const CallVideos = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
`;

export const RemoteVideo = styled.video`
  flex: 1;
  height: 190px;
  background: #0f172a;
  border-radius: 10px;
  object-fit: cover;
`;

export const LocalVideo = styled.video`
  width: 130px;
  height: 95px;
  background: #0f172a;
  border-radius: 10px;
  object-fit: cover;
`;

export const AudioCallPlaceholder = styled.div`
  width: 100%;
  padding: 24px;
  border-radius: 10px;
  background: var(--secondary);
  text-align: center;
  color: var(--foreground);
  font-size: 0.875rem;
`;

export const CallControls = styled.div`
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const CallMicButton = styled.button`
  border: 1px solid var(--border);
  border-radius: 9999px;
  padding: 8px 14px;
  background: var(--background);
  color: var(--foreground);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-weight: 700;

  &:hover:not(:disabled) {
    background: var(--secondary);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const CallEndButton = styled.button`
  border: none;
  border-radius: 9999px;
  padding: 8px 14px;
  background: #ef4444;
  color: white;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-weight: 700;
`;

export const MessagesArea = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  background-color: var(--background);

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background-color: var(--border);
    border-radius: 20px;
  }
`;

export const ScrollDownButton = styled.button`
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 88px;
  width: 40px;
  height: 40px;
  border-radius: 9999px;
  border: 1px solid var(--border);
  background-color: var(--background);
  color: var(--foreground);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 12;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);

  &:hover {
    background-color: var(--secondary);
  }

  @media (max-width: 768px) {
    bottom: 84px;
  }
`;

export const ScrollDownDot = styled.span`
  position: absolute;
  top: 7px;
  right: 7px;
  width: 8px;
  height: 8px;
  border-radius: 9999px;
  background-color: #ef4444;
`;

export const DateDivider = styled.div`
  display: flex;
  justify-content: center;
  margin: 16px 0;
`;

export const DateLabel = styled.span`
  font-size: 0.75rem;
  color: var(--muted-foreground);
  font-weight: 500;
  background-color: var(--secondary);
  padding: 4px 12px;
  border-radius: 9999px;
`;

export const LoadingState = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 10px;
`;

export const LoadingSpinner = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  border: 3px solid var(--border);
  border-top-color: var(--primary);
  animation: spin 0.8s linear infinite;

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;

export const LoadingText = styled.p`
  font-size: 0.875rem;
  color: var(--muted-foreground);
`;

export const MessageGroup = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  justify-content: ${(props) => (props.$isMe ? "flex-end" : "flex-start")};
`;

export const MessageContentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: ${(props) => (props.$isMe ? "flex-end" : "flex-start")};
  max-width: 75%;

  @media (max-width: 768px) {
    max-width: 85%;
  }
`;

export const SenderName = styled.span`
  font-size: 0.75rem;
  color: ${(props) => (props.$isMe ? "var(--muted-foreground)" : "var(--primary)")};
  font-weight: 500;
  margin-bottom: 4px;
  margin-left: ${(props) => (props.$isMe ? "0" : "4px")};
  margin-right: ${(props) => (props.$isMe ? "4px" : "0")};
`;

export const MessageBubble = styled.div`
  padding: 10px 16px;
  border-radius: 16px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  max-width: 100%;
  word-wrap: break-word;

  ${(props) =>
    props.$isMe
      ? `
      background-color: #a855f7;
      color: white;
      border-top-right-radius: 4px;
    `
      : `
      background-color: var(--secondary);
      color: var(--foreground);
      border: 1px solid var(--border);
      border-top-left-radius: 4px;
    `}
`;

export const MessageStatus = styled.span`
  margin-top: 4px;
  font-size: 0.6875rem;
  color: var(--muted-foreground);
`;

export const ImageAttachment = styled.img`
  border-radius: 12px;
  width: 100%;
  object-fit: cover;
  max-height: 256px;
  display: block;
`;

export const InputArea = styled.div`
  padding: 16px;
  background-color: var(--background);
  border-top: 1px solid var(--border);
  flex-shrink: 0;
`;

export const InputWrapper = styled.div`
  background-color: var(--secondary);
  border: 1px solid var(--border);
  border-radius: 9999px;
  display: flex;
  align-items: center;
  padding: 8px 16px;
  width: 100%;
  max-width: 56rem;
  margin: 0 auto;
`;

export const EmojiPickerWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

export const InputButton = styled.button`
  padding: 8px;
  color: var(--muted-foreground);
  border-radius: 9999px;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;

  &:hover {
    color: var(--foreground);
    background-color: var(--accent);
  }

  ${(props) => props.$active && `
    color: var(--foreground);
    background-color: var(--accent);
  `}
`;

export const EmojiPickerPanel = styled.div`
  position: absolute;
  bottom: calc(100% + 10px);
  left: 0;
  width: min(360px, calc(100vw - 48px));
  max-height: 300px;
  overflow-y: auto;
  padding: 10px;
  border-radius: 14px;
  border: 1px solid var(--border);
  background: var(--background);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
  z-index: 20;
`;

export const EmojiGroup = styled.div`
  &:not(:last-child) {
    margin-bottom: 12px;
  }
`;

export const EmojiGroupTitle = styled.div`
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--muted-foreground);
  margin-bottom: 6px;
`;

export const EmojiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 4px;
`;

export const EmojiItem = styled.button`
  border: none;
  background: transparent;
  border-radius: 8px;
  font-size: 1.15rem;
  line-height: 1;
  height: 30px;
  cursor: pointer;

  &:hover {
    background: var(--secondary);
  }
`;

export const EmojiLoadingText = styled.p`
  font-size: 0.8125rem;
  color: var(--muted-foreground);
  text-align: center;
  padding: 8px 0;
`;

export const EmojiEmptyText = styled.p`
  font-size: 0.8125rem;
  color: var(--muted-foreground);
  text-align: center;
  padding: 8px 0;
`;

export const MessageInput = styled.input`
  flex: 1;
  background: transparent;
  border: none;
  padding: 0 16px;
  color: var(--foreground);
  font-size: 0.9375rem;

  &:focus {
    outline: none;
  }

  &::placeholder {
    color: var(--muted-foreground);
  }
`;

export const SendButton = styled.button`
  padding: 10px;
  background-color: #a855f7;
  color: white;
  border-radius: 9999px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 8px;
  transition: opacity 0.15s;

  &:hover {
    opacity: 0.9;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const EmptyState = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--background);
  color: var(--muted-foreground);
  text-align: center;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const EmptyStateContent = styled.div``;

export const EmptyStateIcon = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: var(--secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px auto;
  color: var(--muted-foreground);
`;
