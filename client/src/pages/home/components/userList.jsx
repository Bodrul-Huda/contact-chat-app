import { Avatar } from "./shared";
import { displayName } from "./utils";

function chatContact(chat, user) {
  return chat.members?.find((member) => member._id !== user?._id);
}

function UsersList({ query, loadingWorkspace, filteredUsers, sortedChats, selectedChat, user, onlineUsers, openContact, openChat }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3">
      {loadingWorkspace ? (
        <p className="px-3 py-6 text-sm text-sky-100/55">Loading your workspace…</p>
      ) : query.trim() ? (
        <>
          <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-100/45">People</p>
          {filteredUsers.length ? filteredUsers.map((contact) => (
            <button key={contact._id} type="button" onClick={() => openContact(contact)} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-sky-300/10">
              <Avatar user={contact} isOnline={onlineUsers.includes(String(contact._id))} />
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{displayName(contact)}</span><span className="block truncate text-xs text-sky-100/45">{contact.email}</span></span>
              <span className="text-xs text-sky-300">Message</span>
            </button>
          )) : <p className="px-3 py-5 text-sm text-sky-100/45">No people match that search.</p>}
        </>
      ) : (
        <>
          <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-100/45">Recent conversations</p>
          {sortedChats.length ? sortedChats.map((chat) => {
            const contact = chatContact(chat, user);
            if (!contact) return null;
            const active = selectedChat?._id === chat._id;
            const lastMessagePreview = chat.lastMessage
              ? `${chat.lastMessage.senderId === user?._id ? "You: " : ""}${chat.lastMessage.text || (chat.lastMessage.image ? "Image" : "")}`
              : contact.email;
            return (
              <button key={chat._id} type="button" onClick={() => openChat(chat)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${active ? "border border-sky-300/20 bg-sky-400/10" : "border border-transparent hover:bg-sky-300/7"}`}>
                <Avatar user={contact} isOnline={onlineUsers.includes(String(contact._id))} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{displayName(contact)}</span><span className="block truncate text-xs text-sky-100/45">{lastMessagePreview}</span></span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-[10px] text-sky-100/35">{chat.lastMessage?.createdAt ? new Date(chat.lastMessage.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : ""}</span>
                  {chat.unreadCount > 0 && <span className="min-w-5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-center text-[10px] font-semibold leading-4 text-white" aria-label={`${chat.unreadCount} unread messages`}>{chat.unreadCount > 99 ? "99+" : chat.unreadCount}</span>}
                </span>
              </button>
            );
          }) : <div className="px-3 py-6"><p className="text-sm text-sky-100/65">No conversations yet.</p><p className="mt-1 text-xs leading-5 text-sky-100/40">Search for someone above to start a conversation.</p></div>}
        </>
      )}
    </div>
  );
}

export default UsersList;