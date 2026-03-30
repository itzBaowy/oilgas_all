import styled from "styled-components";

export const SidebarContainer = styled.div`
  width: 320px;
  height: 100%;
  background-color: var(--background);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  overflow: hidden;

  @media (max-width: 768px) {
    width: 100%;
    border-right: none;
  }
`;

export const Header = styled.div`
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
`;

export const Title = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--foreground);
`;

export const IconButton = styled.button`
  color: var(--muted-foreground);
  transition: color 0.15s;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: var(--foreground);
  }
`;

export const SearchContainer = styled.div`
  padding: 0 16px 16px 16px;
  flex-shrink: 0;
`;

export const UserSearchPanel = styled.div`
  padding: 0 16px 12px 16px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 12px;
`;

export const UserSearchHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
`;

export const UserSearchTitle = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--foreground);
`;

export const UserSearchForm = styled.form`
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
`;

export const ModeToggleRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
`;

export const ModeToggleButton = styled.button`
  flex: 1;
  border: 1px solid var(--border);
  border-radius: 9999px;
  padding: 6px 10px;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  background: ${(props) => (props.$active ? "var(--primary)" : "var(--background)")};
  color: ${(props) => (props.$active ? "var(--primary-foreground)" : "var(--foreground)")};
`;

export const GroupNameInput = styled.input`
  width: 100%;
  background-color: var(--secondary);
  color: var(--foreground);
  border-radius: 0.5rem;
  padding: 8px 10px;
  border: 1px solid var(--border);
  margin-bottom: 8px;

  &:focus {
    outline: none;
    border-color: var(--primary);
  }
`;

export const SelectedMembersRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
`;

export const SelectedMemberChip = styled.div`
  border-radius: 9999px;
  background: var(--secondary);
  color: var(--foreground);
  font-size: 0.6875rem;
  font-weight: 700;
  padding: 4px 8px;
`;

export const UserSearchInput = styled.input`
  flex: 1;
  background-color: var(--secondary);
  color: var(--foreground);
  border-radius: 0.5rem;
  padding: 8px 10px;
  border: 1px solid var(--border);

  &:focus {
    outline: none;
    border-color: var(--primary);
  }
`;

export const UserSearchSubmit = styled.button`
  border: none;
  border-radius: 0.5rem;
  padding: 8px 12px;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  background-color: var(--primary);
  color: var(--primary-foreground);

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const UserSearchResultList = styled.div`
  max-height: 200px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const UserSearchItem = styled.button`
  width: 100%;
  border: 1px solid var(--border);
  background: var(--background);
  border-radius: 0.5rem;
  padding: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  text-align: left;

  &:hover {
    background: var(--accent);
  }
`;

export const SelectMark = styled.span`
  margin-left: auto;
  font-size: 0.6875rem;
  font-weight: 700;
  border-radius: 9999px;
  padding: 2px 8px;
  border: 1px solid ${(props) => (props.$selected ? "var(--primary)" : "var(--border)")};
  color: ${(props) => (props.$selected ? "var(--primary)" : "var(--muted-foreground)")};
`;

export const UserSearchInfo = styled.div`
  min-width: 0;
`;

export const UserSearchName = styled.div`
  font-size: 0.8125rem;
  color: var(--foreground);
  font-weight: 600;
`;

export const UserSearchEmail = styled.div`
  font-size: 0.75rem;
  color: var(--muted-foreground);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const UserSearchEmpty = styled.div`
  font-size: 0.8125rem;
  color: var(--muted-foreground);
  padding: 6px 2px;
`;

export const CreateGroupButton = styled.button`
  width: 100%;
  border: none;
  border-radius: 0.5rem;
  padding: 9px 12px;
  margin-top: 10px;
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  background-color: var(--primary);
  color: var(--primary-foreground);

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

export const SearchWrapper = styled.div`
  position: relative;
`;

export const SearchInput = styled.input`
  width: 100%;
  background-color: var(--secondary);
  color: var(--foreground);
  border-radius: 0.5rem;
  padding: 8px 16px 8px 40px;
  border: 1px solid var(--border);
  transition: border-color 0.15s;

  &::placeholder {
    color: var(--muted-foreground);
  }

  &:focus {
    outline: none;
    border-color: var(--primary);
  }
`;

export const SearchIconWrapper = styled.div`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted-foreground);
  pointer-events: none;
  display: flex;
`;

export const TabsContainer = styled.div`
  padding: 0 16px 16px 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
`;

export const TabButton = styled.button`
  padding: 6px 16px;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  gap: 4px;
  border: none;
  cursor: pointer;

  ${(props) =>
    props.$active
      ? `
      background-color: ${props.$primary ? 'var(--primary)' : 'var(--secondary)'};
      color: ${props.$primary ? 'var(--primary-foreground)' : 'var(--foreground)'};
    `
      : `
      background-color: transparent;
      color: var(--muted-foreground);
      &:hover {
        color: var(--foreground);
      }
    `}
`;

export const ConversationList = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;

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

export const ChatItem = styled.div`
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  transition: background-color 0.15s;
  border-left: 4px solid ${(props) => (props.$isSelected ? "var(--primary)" : "transparent")};
  background-color: ${(props) =>
    props.$isSelected ? "var(--secondary)" : "transparent"};

  &:hover {
    background-color: ${(props) =>
      props.$isSelected ? "var(--secondary)" : "var(--accent)"};
  }
`;

export const AvatarWrapper = styled.div`
  position: relative;
  flex-shrink: 0;
  margin-right: 12px;
`;

export const ChatContent = styled.div`
  flex: 1;
  min-width: 0;
`;

export const ChatHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 4px;
`;

export const ChatName = styled.h3`
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${(props) => (props.$hasUnread ? "var(--foreground)" : "var(--foreground)")};
`;

export const MeetingBadge = styled.div`
  margin-top: 2px;
  font-size: 0.6875rem;
  font-weight: 700;
  color: #16a34a;
`;

export const ChatTime = styled.span`
  font-size: 0.75rem;
  flex-shrink: 0;
  margin-left: 8px;
  color: ${(props) => (props.$hasUnread ? "var(--foreground)" : "var(--muted-foreground)")};
`;

export const PresenceText = styled.div`
  font-size: 0.6875rem;
  margin-top: 1px;
  color: ${(props) => (props.$online ? "#16a34a" : "var(--muted-foreground)")};
  font-weight: 600;
`;

export const ChatFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

export const ChatMessage = styled.p`
  font-size: 0.875rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-right: 8px;
  color: ${(props) =>
    props.$isTyping || props.$hasUnread ? "var(--primary)" : "var(--muted-foreground)"};
`;

export const UnreadBadge = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  background-color: var(--primary);
  color: var(--primary-foreground);
  font-size: 0.75rem;
  font-weight: 700;
  border-radius: 9999px;
`;

export const OnlineStatus = styled.div`
  position: absolute;
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  background-color: ${(props) => (props.$online ? "#22c55e" : "#9ca3af")};
  border: 2px solid var(--background);
  border-radius: 50%;
`;
