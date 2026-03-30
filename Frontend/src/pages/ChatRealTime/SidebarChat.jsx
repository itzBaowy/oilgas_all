import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Plus, Bell, Users, X } from "lucide-react";
import * as S from "./styles/SideBarChat.styled";
import { getAvatarImageSrc } from "@/utils/avatarConstants";

const formatTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
};

const SidebarChat = ({
  onSelectConversation,
  selectedId,
  conversations,
  activeTab,
  onChangeTab,
  searchKeyword,
  onSearchKeywordChange,
  userSearchOpen,
  onToggleUserSearch,
  userSearchKeyword,
  onUserSearchKeywordChange,
  userSearchMode,
  onUserSearchModeChange,
  groupName,
  onGroupNameChange,
  selectedGroupUsers,
  userSearchResults,
  userSearchLoading,
  onPickUser,
  onCreateGroupChat,
  isCreatingGroup,
  activeMeetingRoomIds,
}) => {
  const selectedGroupUserIds = new Set((selectedGroupUsers || []).map((item) => item.id));
  const activeMeetingSet = new Set(activeMeetingRoomIds || []);

  return (
    <S.SidebarContainer>
      <S.Header>
        <S.Title>Messages</S.Title>
        <S.IconButton onClick={onToggleUserSearch}>
          <Plus size={20} />
        </S.IconButton>
      </S.Header>

      {userSearchOpen && (
        <S.UserSearchPanel>
          <S.UserSearchHeader>
            <S.UserSearchTitle>Find user by email</S.UserSearchTitle>
            <S.IconButton onClick={onToggleUserSearch}>
              <X size={16} />
            </S.IconButton>
          </S.UserSearchHeader>
          <S.UserSearchForm>
            <S.UserSearchInput
              type="text"
              placeholder="Receiver Email"
              value={userSearchKeyword}
              onChange={(event) => onUserSearchKeywordChange(event.target.value)}
            />
          </S.UserSearchForm>

          <S.ModeToggleRow>
            <S.ModeToggleButton
              type="button"
              $active={userSearchMode === "direct"}
              onClick={() => onUserSearchModeChange("direct")}
            >
              Direct
            </S.ModeToggleButton>
            <S.ModeToggleButton
              type="button"
              $active={userSearchMode === "group"}
              onClick={() => onUserSearchModeChange("group")}
            >
              Group
            </S.ModeToggleButton>
          </S.ModeToggleRow>

          {userSearchMode === "group" && (
            <>
              <S.GroupNameInput
                type="text"
                placeholder="Group name"
                value={groupName}
                onChange={(event) => onGroupNameChange(event.target.value)}
              />

              {!!selectedGroupUsers?.length && (
                <S.SelectedMembersRow>
                  {selectedGroupUsers.map((item) => (
                    <S.SelectedMemberChip key={item.id}>
                      {item.fullName || item.email}
                    </S.SelectedMemberChip>
                  ))}
                </S.SelectedMembersRow>
              )}
            </>
          )}

          <S.UserSearchResultList>
            {userSearchResults.map((item) => (
              <S.UserSearchItem key={item.id} onClick={() => onPickUser(item)}>
                <Avatar className="h-8 w-8 border border-border">
                  <AvatarImage
                    src={item.avatarCloudId ? getAvatarImageSrc(item.avatarCloudId) : `https://i.pravatar.cc/150?u=${item.id}`}
                  />
                  <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                    {(item.fullName || item.email).substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <S.UserSearchInfo>
                  <S.UserSearchName>{item.fullName || "Unknown"}</S.UserSearchName>
                  <S.UserSearchEmail>{item.email}</S.UserSearchEmail>
                </S.UserSearchInfo>
                {userSearchMode === "group" && (
                  <S.SelectMark $selected={selectedGroupUserIds.has(item.id)}>
                    {selectedGroupUserIds.has(item.id) ? "Selected" : "Select"}
                  </S.SelectMark>
                )}
              </S.UserSearchItem>
            ))}
            {userSearchLoading && userSearchKeyword.trim().length > 0 && (
              <S.UserSearchEmpty>Searching users...</S.UserSearchEmpty>
            )}
            {!userSearchLoading && userSearchKeyword.trim().length > 0 && userSearchResults.length === 0 && (
              <S.UserSearchEmpty>No users found</S.UserSearchEmpty>
            )}
          </S.UserSearchResultList>

          {userSearchMode === "group" && (
            <S.CreateGroupButton
              type="button"
              disabled={isCreatingGroup}
              onClick={onCreateGroupChat}
            >
              {isCreatingGroup ? "Creating group..." : "Create Group"}
            </S.CreateGroupButton>
          )}
        </S.UserSearchPanel>
      )}

      <S.SearchContainer>
        <S.SearchWrapper>
          <S.SearchIconWrapper>
            <Search size={18} />
          </S.SearchIconWrapper>
          <S.SearchInput
            type="text"
            placeholder="Search conversations..."
            value={searchKeyword}
            onChange={(event) => onSearchKeywordChange(event.target.value)}
          />
        </S.SearchWrapper>
      </S.SearchContainer>

      <S.TabsContainer>
        <S.TabButton
          onClick={() => onChangeTab("All")}
          $active={activeTab === "All"}
          $primary={true}
        >
          All
        </S.TabButton>
        <S.TabButton
          onClick={() => onChangeTab("Unread")}
          $active={activeTab === "Unread"}
        >
          <Bell size={14} />
          <span>Unread</span>
        </S.TabButton>
        <S.TabButton
          onClick={() => onChangeTab("Groups")}
          $active={activeTab === "Groups"}
        >
          <Users size={14} />
          <span>Groups</span>
        </S.TabButton>
      </S.TabsContainer>

      <S.ConversationList>
        {conversations.map((chat) => (
          <S.ChatItem
            key={chat.id}
            onClick={() => onSelectConversation(chat)}
            $isSelected={selectedId === chat.id}
          >
            <S.AvatarWrapper>
              <Avatar className="h-10 w-10 border border-border">
                <AvatarImage src={chat.avatarCloudId ? getAvatarImageSrc(chat.avatarCloudId) : `https://i.pravatar.cc/150?u=${chat.id}`} />
                <AvatarFallback className="bg-muted text-muted-foreground">
                  {chat.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {!chat.isGroup && (
                <S.OnlineStatus $online={chat.status === "online"} />
              )}
              {chat.isGroup && !chat.status && (
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-muted border-2 border-background rounded-full flex items-center justify-center">
                  <span className="text-[8px] font-bold text-muted-foreground">4</span>
                </div>
              )}
            </S.AvatarWrapper>

            <S.ChatContent>
              <S.ChatHeader>
                <div>
                  <S.ChatName $hasUnread={chat.unread > 0}>
                    {chat.name}
                  </S.ChatName>
                  {chat.isGroup && activeMeetingSet.has(chat.id) && (
                    <S.MeetingBadge>In meeting</S.MeetingBadge>
                  )}
                </div>
                <S.ChatTime $hasUnread={chat.unread > 0}>
                  {formatTime(chat.lastMessageAt)}
                </S.ChatTime>
              </S.ChatHeader>
              <S.ChatFooter>
                <S.ChatMessage
                  $isTyping={false}
                  $hasUnread={chat.unread > 0}
                >
                  {chat.lastMessage?.content || "Start a new conversation"}
                </S.ChatMessage>
                {chat.unread > 0 && (
                  <S.UnreadBadge>
                    {chat.unread}
                  </S.UnreadBadge>
                )}
              </S.ChatFooter>
            </S.ChatContent>
          </S.ChatItem>
        ))}
      </S.ConversationList>
    </S.SidebarContainer>
  );
};

export default SidebarChat;