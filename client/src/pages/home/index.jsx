import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { clearUnreadMessageCount, createNewChat, getAllChats } from "../../apiCalls/chat";
import { createNewMessage, getAllMessages } from "../../apiCalls/messages";
import { getAllUsers } from "../../apiCalls/users";
import { markChatRead, setAllChats, setAllUsers, setSelectedChat, setUser } from "../../redux/userSlice";

const icons = {
  search: "M21 21l-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  send: "m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13",
  reply: "M9 17l-5-5 5-5M4 12h10a6 6 0 0 1 6 6v1",
  forward: "M15 17l5-5-5-5M20 12H10a6 6 0 0 0-6 6v1",
  close: "M18 6 6 18M6 6l12 12",
  user: "M20 21a8 8 0 0 0-16 0m8-10a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z",
  logout: "M10 17l5-5-5-5m5 5H3m9-9h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6",
  back: "m15 18-6-6 6-6M9 12h12",
  chat: "M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

function initials(user) {
  return (user?.username || user?.email || "?").slice(0, 2).toUpperCase();
}

function displayName(user) {
  return user?.username || user?.email || "Unknown contact";
}

function getMessageDateInfo(timestamp) {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  let label = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric", year: "numeric" }).format(date);
  if (date.toDateString() === today.toDateString()) label = "Today";
  else if (date.toDateString() === yesterday.toDateString()) label = "Yesterday";

  return { key: date.toDateString(), label };
}

function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, allUsers, allChats, selectedChat } = useSelector((state) => state.userReducer);
  const [query, setQuery] = useState("");
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState([]);
  const [loadedMessagesForChat, setLoadedMessagesForChat] = useState(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(true);
  const [sending, setSending] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [forwardingMessage, setForwardingMessage] = useState(null);
  const [forwarding, setForwarding] = useState(false);
  const messageListRef = useRef(null);
  const messageInputRef = useRef(null);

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

  useEffect(() => {
    if (!selectedChat?._id) {
      return undefined;
    }

    let active = true;
    let initialLoad = true;
    const loadMessages = async () => {
      try {
        let nextMessages = (await getAllMessages(selectedChat._id)).messages || [];
        const hasUnreadIncoming = nextMessages.some((message) => String(message.senderId) !== String(user?._id) && !message.read);
        if (hasUnreadIncoming) {
          try {
            await clearUnreadMessageCount(selectedChat._id);
            nextMessages = nextMessages.map((message) => String(message.senderId) !== String(user?._id)
              ? { ...message, delivered: true, read: true }
              : message);
            if (active) dispatch(markChatRead(selectedChat._id));
          } catch (error) {
            if (active && initialLoad) toast.error(error.response?.data?.message || "Could not mark messages as read");
          }
        }
        if (active) setMessages(nextMessages);
      } catch (error) {
        if (active && initialLoad) {
          setMessages([]);
          toast.error(error.response?.data?.message || "Could not load messages");
        }
      } finally {
        if (active && initialLoad) setLoadedMessagesForChat(selectedChat._id);
        initialLoad = false;
      }
    };

    loadMessages();
    const pollId = window.setInterval(loadMessages, 5000);

    return () => {
      active = false;
      window.clearInterval(pollId);
    };
  }, [dispatch, selectedChat?._id, user?._id]);

  const filteredUsers = allUsers.filter((contact) => {
    const searchText = query.trim().toLowerCase();
    return !searchText || displayName(contact).toLowerCase().includes(searchText) || contact.email?.toLowerCase().includes(searchText);
  });

  const sortedChats = [...allChats].sort((first, second) => {
    return new Date(second.lastMessage?.createdAt || second.updatedAt) - new Date(first.lastMessage?.createdAt || first.updatedAt);
  });

  const selectedContact = selectedChat?.members?.find((member) => member._id !== user?._id);
  const loadingMessages = Boolean(selectedChat?._id && loadedMessagesForChat !== selectedChat._id);

  useEffect(() => {
    const messageList = messageListRef.current;
    if (messageList) messageList.scrollTop = messageList.scrollHeight;
  }, [messages, loadingMessages]);

  async function openContact(contact) {
    const existing = allChats.find((chat) => chat.members?.some((member) => member._id === contact._id));
    if (existing) {
      setReplyingTo(null);
      dispatch(setSelectedChat(existing));
      setMobileChatOpen(true);
      return;
    }

    try {
      const response = await createNewChat(contact._id);
      setReplyingTo(null);
      dispatch(setAllChats([response.chat, ...allChats]));
      dispatch(setSelectedChat(response.chat));
      setMobileChatOpen(true);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not start this conversation");
    }
  }

  async function sendMessage(event) {
    event.preventDefault();
    const text = messageText.trim();
    if (!text || !selectedChat?._id || sending) return;

    setSending(true);
    try {
      const response = await createNewMessage({
        chatId: selectedChat._id,
        text,
        ...(replyingTo ? { replyTo: replyingTo._id } : {}),
      });
      const sentMessage = response.message;
      setMessages((current) => [...current, sentMessage]);
      setMessageText("");
      setReplyingTo(null);
      const updatedChat = { ...selectedChat, lastMessage: sentMessage, updatedAt: sentMessage.createdAt };
      dispatch(setSelectedChat(updatedChat));
      dispatch(setAllChats([updatedChat, ...allChats.filter((chat) => chat._id !== updatedChat._id)]));
    } catch (error) {
      toast.error(error.response?.data?.message || "Message could not be sent");
    } finally {
      setSending(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    dispatch(setUser(null));
    navigate("/login", { replace: true });
  }

  function chatContact(chat) {
    return chat.members?.find((member) => member._id !== user?._id);
  }

  function startReply(message) {
    setReplyingTo(message);
    messageInputRef.current?.focus();
  }

  async function forwardMessageToContact(contact) {
    if (!forwardingMessage || forwarding) return;

    setForwarding(true);
    try {
      let destinationChat = allChats.find((chat) => chat.members?.some((member) => member._id === contact._id));
      if (!destinationChat) {
        const chatResponse = await createNewChat(contact._id);
        destinationChat = chatResponse.chat;
      }

      const response = await createNewMessage({
        chatId: destinationChat._id,
        forwardedFrom: forwardingMessage._id,
      });
      const forwardedMessage = response.message;
      const updatedChat = { ...destinationChat, lastMessage: forwardedMessage, updatedAt: forwardedMessage.createdAt };
      dispatch(setAllChats([updatedChat, ...allChats.filter((chat) => chat._id !== updatedChat._id)]));

      if (selectedChat?._id === updatedChat._id) {
        dispatch(setSelectedChat(updatedChat));
        setMessages((current) => [...current, forwardedMessage]);
      }

      setForwardingMessage(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Message could not be forwarded");
    } finally {
      setForwarding(false);
    }
  }

  return (
    <main className="h-dvh overflow-hidden bg-[#071629] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-48 top-0 h-136 w-136 rounded-full bg-sky-500/10 blur-[150px]" />
        <div className="absolute -right-52 bottom-0 h-144 w-xl rounded-full bg-cyan-400/10 blur-[160px]" />
      </div>

      <div className="relative mx-auto flex h-full min-h-0 max-w-[1600px] flex-col px-3 py-3 sm:px-6 sm:py-5">
        <header className="mb-4 flex h-16 shrink-0 items-center justify-between rounded-2xl border border-sky-300/15 bg-[#0b2440]/85 px-4 shadow-[0_8px_30px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:px-6">
          <Link to="/" className="flex items-center gap-3" aria-label="Connect home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-300/35 bg-sky-400/10 text-sky-200">
              <Icon name="chat" />
            </span>
            <span className="text-lg font-semibold tracking-wide">Connect</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/profile" className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition hover:bg-sky-300/10" aria-label="Open profile">
              {user?.profilePicture ? (
                <img src={user.profilePicture} alt="" className="h-9 w-9 rounded-full border border-sky-200/50 object-cover" />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-200/40 bg-sky-400/15 text-xs font-bold text-sky-100">{initials(user)}</span>
              )}
              <span className="hidden max-w-36 truncate text-sm text-sky-50 sm:block">{displayName(user)}</span>
              <Icon name="user" className="hidden h-4 w-4 text-sky-200 sm:block" />
            </Link>
            <button type="button" onClick={logout} className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200/15 text-sky-100/70 transition hover:border-rose-300/40 hover:bg-rose-400/10 hover:text-rose-100" aria-label="Log out" title="Log out">
              <Icon name="logout" />
            </button>
          </div>
        </header>

        <section className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-sky-300/15 bg-[#0a2039]/90 shadow-[0_20px_70px_rgba(0,0,0,0.28)] backdrop-blur-xl md:grid-cols-[310px_minmax(0,1fr)] lg:grid-cols-[350px_minmax(0,1fr)]">
          <aside className={`${mobileChatOpen ? "hidden md:flex" : "flex"} min-h-0 flex-col border-r border-sky-200/10`}>
            <div className="border-b border-sky-200/10 p-5 sm:p-6">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300/70">Workspace</p>
                  <h1 className="mt-1 text-2xl font-semibold">Messages</h1>
                </div>
                <span className="rounded-full border border-sky-300/20 bg-sky-300/5 px-2.5 py-1 text-xs text-sky-100/65">{allChats.length} chats</span>
              </div>
              <label className="mt-5 flex h-11 items-center gap-3 rounded-xl border border-sky-200/15 bg-[#06182c]/70 px-3 text-sky-200/70 focus-within:border-sky-300/50">
                <Icon name="search" className="h-4.5 w-4.5 shrink-0" />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-sky-100/40" />
              </label>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              {loadingWorkspace ? (
                <p className="px-3 py-6 text-sm text-sky-100/55">Loading your workspace…</p>
              ) : query.trim() ? (
                <>
                  <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-100/45">People</p>
                  {filteredUsers.length ? filteredUsers.map((contact) => (
                    <button key={contact._id} type="button" onClick={() => openContact(contact)} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-sky-300/10">
                      <Avatar user={contact} />
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{displayName(contact)}</span><span className="block truncate text-xs text-sky-100/45">{contact.email}</span></span>
                      <span className="text-xs text-sky-300">Message</span>
                    </button>
                  )) : <p className="px-3 py-5 text-sm text-sky-100/45">No people match that search.</p>}
                </>
              ) : (
                <>
                  <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-100/45">Recent conversations</p>
                  {sortedChats.length ? sortedChats.map((chat) => {
                    const contact = chatContact(chat);
                    if (!contact) return null;
                    const active = selectedChat?._id === chat._id;
                    const lastMessagePreview = chat.lastMessage
                      ? `${chat.lastMessage.senderId === user?._id ? "You: " : ""}${chat.lastMessage.text || ""}`
                      : contact.email;
                    return (
                      <button key={chat._id} type="button" onClick={() => { setReplyingTo(null); dispatch(setSelectedChat(chat)); setMobileChatOpen(true); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${active ? "border border-sky-300/20 bg-sky-400/10" : "border border-transparent hover:bg-sky-300/7"}`}>
                        <Avatar user={contact} />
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
            <div className="border-t border-sky-200/10 px-5 py-3 text-xs text-sky-100/35">Private conversations · {allUsers.length} people</div>
          </aside>

          <section className={`${mobileChatOpen ? "flex" : "hidden md:flex"} min-h-0 min-w-0 flex-col`}>
            {selectedChat && selectedContact ? (
              <>
                <div className="flex h-19 shrink-0 items-center gap-3 border-b border-sky-200/10 px-4 sm:px-6">
                  <button type="button" className="flex h-9 w-9 items-center justify-center rounded-lg text-sky-100/70 hover:bg-sky-300/10 md:hidden" onClick={() => setMobileChatOpen(false)} aria-label="Back to conversations"><Icon name="back" /></button>
                  <Avatar user={selectedContact} />
                  <div className="min-w-0"><h2 className="truncate text-sm font-semibold">{displayName(selectedContact)}</h2><p className="truncate text-xs text-sky-100/45">{selectedContact.email}</p></div>
                </div>

                <div ref={messageListRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-5 sm:px-8">
                  {loadingMessages ? <p className="m-auto text-sm text-sky-100/45">Loading messages…</p> : messages.length ? messages.map((message, index) => {
                    const mine = message.senderId === user?._id;
                    const dateInfo = getMessageDateInfo(message.createdAt);
                    const previousDateInfo = index > 0 ? getMessageDateInfo(messages[index - 1].createdAt) : null;
                    const showDateSeparator = !previousDateInfo || dateInfo.key !== previousDateInfo.key;

                    return <div key={message._id} className="flex flex-col gap-3">
                      {showDateSeparator && <div className="flex justify-center py-1"><span className="rounded-lg border border-sky-200/10 bg-[#071629]/80 px-3 py-1 text-[11px] font-medium text-sky-100/65">{dateInfo.label}</span></div>}
                      <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div className={`flex max-w-full items-end gap-1 ${mine ? "flex-row-reverse" : ""}`}>
                          <div className={`max-w-[75%] rounded-2xl px-4 py-3 sm:max-w-[70%] ${mine ? "rounded-br-md bg-sky-600/80 text-white" : "rounded-bl-md border border-sky-200/10 bg-[#102c49] text-sky-50"}`}>
                            {message.forwardedFrom && <p className="mb-1 flex items-center gap-1 text-[10px] italic text-sky-100/55"><Icon name="forward" className="h-3 w-3" />Forwarded</p>}
                            {message.replyTo && <div className={`mb-2 rounded-md border-l-2 px-2 py-1 text-left ${mine ? "border-sky-100/70 bg-sky-950/20" : "border-sky-300 bg-sky-950/50"}`}>
                              <p className="text-[10px] font-semibold">{String(message.replyTo.senderId) === String(user?._id) ? "You" : displayName(selectedContact)}</p>
                              <p className="line-clamp-2 text-xs text-sky-50/75">{message.replyTo.text}</p>
                            </div>}
                            <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6">{message.text}</p>
                            <p className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${mine ? "text-sky-100/60" : "text-sky-100/35"}`}>
                              {new Date(message.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                              {mine && <span title={message.read ? "Seen" : message.delivered ? "Delivered" : "Sent"} aria-label={message.read ? "Seen" : message.delivered ? "Delivered" : "Sent"} className={message.read ? "text-cyan-300" : "text-sky-100/45"}>
                                <svg className="h-3.5 w-5" viewBox="0 0 24 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="m2 8 4 4 8-9" />
                                  {message.delivered && <path d="m9 8 4 4 8-9" />}
                                </svg>
                              </span>}
                            </p>
                          </div>
                          <div className="flex shrink-0 gap-1 pb-1">
                            <button type="button" onClick={() => startReply(message)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200/10 bg-[#071629]/70 text-sky-100/65 transition hover:bg-sky-300/15 hover:text-white" aria-label="Reply to message" title="Reply"><Icon name="reply" className="h-4 w-4" /></button>
                            <button type="button" onClick={() => setForwardingMessage(message)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200/10 bg-[#071629]/70 text-sky-100/65 transition hover:bg-sky-300/15 hover:text-white" aria-label="Forward message" title="Forward"><Icon name="forward" className="h-4 w-4" /></button>
                          </div>
                        </div>
                      </div>
                    </div>;
                  }) : <div className="m-auto max-w-xs text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-300/20 bg-sky-300/5 text-sky-200"><Icon name="chat" className="h-6 w-6" /></div><p className="mt-4 font-medium">Start the conversation</p><p className="mt-1 text-sm leading-6 text-sky-100/45">Send a message to {displayName(selectedContact)}.</p></div>}
                </div>

                <form onSubmit={sendMessage} className="flex shrink-0 flex-col gap-2 border-t border-sky-200/10 p-4 sm:px-6 sm:py-5">
                  {replyingTo && <div className="flex items-center gap-3 rounded-lg border-l-2 border-sky-300 bg-sky-300/5 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-sky-200">Replying to {String(replyingTo.senderId) === String(user?._id) ? "your message" : displayName(selectedContact)}</p>
                      <p className="truncate text-xs text-sky-100/60">{replyingTo.text}</p>
                    </div>
                    <button type="button" onClick={() => setReplyingTo(null)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sky-100/60 hover:bg-sky-300/10 hover:text-white" aria-label="Cancel reply"><Icon name="close" className="h-4 w-4" /></button>
                  </div>}
                  <div className="flex items-center gap-3">
                    <input ref={messageInputRef} value={messageText} onChange={(event) => setMessageText(event.target.value)} placeholder={`Message ${displayName(selectedContact)}…`} maxLength={2000} className="h-12 min-w-0 flex-1 rounded-xl border border-sky-200/15 bg-[#06182c]/70 px-4 text-sm text-white outline-none placeholder:text-sky-100/35 focus:border-sky-300/45" />
                    <button type="submit" disabled={!messageText.trim() || sending} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-200/25 bg-linear-to-br from-sky-500 to-blue-600 text-white shadow-[0_5px_20px_rgba(14,165,233,0.18)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Send message" title="Send message"><Icon name="send" /></button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-300/25 bg-sky-400/10 text-sky-200"><Icon name="chat" className="h-7 w-7" /></div>
                <h2 className="mt-5 text-xl font-semibold">Your conversations, together</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-sky-100/50">Choose a recent conversation or search for someone to start a new one.</p>
              </div>
            )}
          </section>
        </section>
      </div>
      {forwardingMessage && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !forwarding) setForwardingMessage(null); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="forward-dialog-title" className="w-full max-w-sm overflow-hidden rounded-xl border border-sky-200/15 bg-[#0a2039] shadow-2xl">
          <div className="flex items-start justify-between gap-4 border-b border-sky-200/10 px-4 py-4">
            <div className="min-w-0">
              <h2 id="forward-dialog-title" className="text-base font-semibold">Forward message</h2>
              <p className="mt-1 line-clamp-2 text-sm text-sky-100/55">{forwardingMessage.text}</p>
            </div>
            <button type="button" onClick={() => setForwardingMessage(null)} disabled={forwarding} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sky-100/60 hover:bg-sky-300/10 hover:text-white disabled:opacity-40" aria-label="Close forward dialog"><Icon name="close" className="h-4 w-4" /></button>
          </div>
          <div className="max-h-80 overflow-y-auto p-2">
            {allUsers.filter((contact) => contact._id !== user?._id).map((contact) => <button key={contact._id} type="button" onClick={() => forwardMessageToContact(contact)} disabled={forwarding} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-sky-300/10 disabled:opacity-50">
              <Avatar user={contact} />
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{displayName(contact)}</span>
              <span className="text-xs text-sky-200">{forwarding ? "Sending…" : "Send"}</span>
            </button>)}
            {!allUsers.length && <p className="px-3 py-6 text-center text-sm text-sky-100/50">No contacts available.</p>}
          </div>
        </section>
      </div>}
    </main>
  );
}

function Avatar({ user }) {
  return user?.profilePicture ? (
    <img src={user.profilePicture} alt="" className="h-11 w-11 shrink-0 rounded-full border border-sky-200/30 object-cover" />
  ) : (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-sky-200/20 bg-linear-to-br from-sky-400/20 to-blue-600/30 text-xs font-semibold text-sky-100">{initials(user)}</span>
  );
}

export default Home;