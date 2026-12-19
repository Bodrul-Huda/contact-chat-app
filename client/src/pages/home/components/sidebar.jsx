import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import Search from "./search";
import UsersList from "./userList";
import { getAllUsers } from "../../../apiCalls/users";
import { createNewChat, getAllChats } from "../../../apiCalls/chat";
import { setAllChats, setAllUsers, setSelectedChat } from "../../../redux/userSlice";

import { displayName } from "./utils";

function Sidebar({ mobileChatOpen, onOpenChat }) {
  const dispatch = useDispatch();
  const { user, allUsers, allChats, onlineUsers, selectedChat } = useSelector((state) => state.userReducer);
  const [query, setQuery] = useState("");
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadWorkspace() {
      try {
        const [usersResponse, chatsResponse] = await Promise.all([getAllUsers(), getAllChats()]);
        if (!active) return;
        dispatch(setAllUsers(usersResponse.users || []));
        dispatch(setAllChats(chatsResponse.chats || []));
      } catch (error) {
        if (active) toast.error(error.response?.data?.message || "Could not load your conversations");
      } finally {
        if (active) setLoadingWorkspace(false);
      }
    }

    loadWorkspace();
    return () => {
      active = false;
    };
  }, [dispatch]);

  const filteredUsers = allUsers.filter((contact) => {
    const searchText = query.trim().toLowerCase();
    return !searchText || displayName(contact).toLowerCase().includes(searchText) || contact.email?.toLowerCase().includes(searchText);
  });

  const sortedChats = [...allChats].sort((first, second) => {
    return new Date(second.lastMessage?.createdAt || second.updatedAt) - new Date(first.lastMessage?.createdAt || first.updatedAt);
  });

  async function openContact(contact) {
    const existing = allChats.find((chat) => chat.members?.some((member) => member._id === contact._id));
    if (existing) {
      dispatch(setSelectedChat(existing));
      onOpenChat();
      return;
    }

    try {
      const response = await createNewChat(contact._id);
      dispatch(setAllChats([response.chat, ...allChats]));
      dispatch(setSelectedChat(response.chat));
      onOpenChat();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not start this conversation");
    }
  }

  function openChat(chat) {
    dispatch(setSelectedChat(chat));
    onOpenChat();
  }
  return (
    <aside className={`${mobileChatOpen ? "hidden md:flex" : "flex"} min-h-0 flex-col border-r border-sky-200/10`}>
      <div className="border-b border-sky-200/10 p-5 sm:p-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300/70">Workspace</p>
            <h1 className="mt-1 text-2xl font-semibold">Messages</h1>
          </div>
          <span className="rounded-full border border-sky-300/20 bg-sky-300/5 px-2.5 py-1 text-xs text-sky-100/65">{allChats.length} chats</span>
        </div>
        <Search value={query} onChange={setQuery} />
      </div>

      <UsersList
        query={query}
        loadingWorkspace={loadingWorkspace}
        allChats={allChats}
        allUsers={allUsers}
        onlineUsers={onlineUsers}
        filteredUsers={filteredUsers}
        sortedChats={sortedChats}
        selectedChat={selectedChat}
        user={user}
        openContact={openContact}
        openChat={openChat}
      />

      <div className="border-t border-sky-200/10 px-5 py-3 text-xs text-sky-100/35">Private conversations · {allUsers.length} people</div>
    </aside>
  );
}

export default Sidebar;