import { lazy, Suspense, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import io from "socket.io-client";
import { clearUnreadMessageCount, createNewChat } from "../../../apiCalls/chat";
import { createNewMessage, getAllMessages } from "../../../apiCalls/messages";
import { markChatRead, setAllChats, setOnlineUsers, setSelectedChat, updateChatFromMessage } from "../../../redux/userSlice";
import { Avatar, Icon } from "./shared";
import { displayName } from "./utils";

const EmojiPicker = lazy(() => import("emoji-picker-react"));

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

function Chat({ mobileChatOpen, setMobileChatOpen }) {
  const dispatch = useDispatch();
  const { user, allUsers, allChats, onlineUsers, selectedChat } = useSelector((state) => state.userReducer);
  const [messages, setMessages] = useState([]);
  const [loadedMessagesForChat, setLoadedMessagesForChat] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [forwardingMessage, setForwardingMessage] = useState(null);
  const [forwarding, setForwarding] = useState(false);
  const [typingChatId, setTypingChatId] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messageListRef = useRef(null);
  const messageInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const emojiComposerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const [pendingImage, setPendingImage] = useState(null);
  const socket = useMemo(() => io(
    import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL || "https://contact-chat-app.onrender.com",
    { autoConnect: false },
  ), []);

  const selectedContact = selectedChat?.members?.find((member) => member._id !== user?._id);
  const pendingImageData = pendingImage && pendingImage.chatId === selectedChat?._id ? pendingImage.data : "";
  const loadingMessages = Boolean(selectedChat?._id && loadedMessagesForChat !== selectedChat._id);
  const isContactTyping = String(typingChatId) === String(selectedChat?._id);

  const handleIncomingMessage = useEffectEvent((message) => {
    const isSelectedChat = String(selectedChat?._id) === String(message.chatId);
    const isIncoming = String(message.senderId) !== String(user?._id);

    dispatch(updateChatFromMessage({ message, incrementUnread: !isSelectedChat && isIncoming }));

    if (isSelectedChat) {
      setMessages((current) => current.some((item) => String(item._id) === String(message._id))
        ? current
        : [...current, message]);
      if (isIncoming) {
        clearUnreadMessageCount(message.chatId)
          .then(() => dispatch(markChatRead(message.chatId)))
          .catch(() => {});
      }
    }
  });

  const handleRemoteTyping = useEffectEvent(({ chatId, senderId }) => {
    if (String(chatId) === String(selectedChat?._id) && String(senderId) !== String(user?._id)) {
      setTypingChatId(chatId);
    }
  });

  const handleRemoteStopTyping = useEffectEvent(({ chatId }) => {
    if (String(chatId) === String(selectedChat?._id)) setTypingChatId(null);
  });

  useEffect(() => {
    if (!user?._id) return undefined;

    const joinRoom = () => socket.emit("join-room", user._id);
    const handleOnlineUsers = (userIds) => dispatch(setOnlineUsers(userIds));
    socket.on("connect", joinRoom);
    socket.on("receive-message", handleIncomingMessage);
    socket.on("online-users", handleOnlineUsers);
    socket.on("user-typing", handleRemoteTyping);
    socket.on("user-stop-typing", handleRemoteStopTyping);
    socket.connect();

    return () => {
      socket.off("connect", joinRoom);
      socket.off("receive-message", handleIncomingMessage);
      socket.off("online-users", handleOnlineUsers);
      socket.off("user-typing", handleRemoteTyping);
      socket.off("user-stop-typing", handleRemoteStopTyping);
      socket.disconnect();
    };
  }, [dispatch, socket, user?._id]);

  useEffect(() => {
    if (!showEmojiPicker) return undefined;

    const handlePointerDown = (event) => {
      if (!emojiComposerRef.current?.contains(event.target)) setShowEmojiPicker(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setShowEmojiPicker(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showEmojiPicker]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
      if (selectedChat?._id && user?._id) {
        socket.emit("stop-typing", {
          chatId: selectedChat._id,
          senderId: user._id,
          members: selectedChat.members.map((member) => member._id),
        });
      }
    };
  }, [selectedChat?.members, selectedChat?._id, socket, user?._id]);

  useEffect(() => {
    if (!selectedChat?._id || !user?._id) return undefined;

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
            if (active && initialLoad && error.response?.status !== 401) {
              toast.error(error.response?.data?.message || "Could not mark messages as read");
            }
          }
        }
        if (active) setMessages(nextMessages);
      } catch (error) {
        if (active && initialLoad && error.response?.status !== 401) {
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

  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages, loadingMessages]);

  function startReply(message) {
    setReplyingTo(message);
    messageInputRef.current?.focus();
  }

  function handleMessageInputChange(event) {
    const text = event.target.value;
    setMessageText(text);
    if (!selectedChat?._id || !user?._id) return;

    const typingPayload = {
      chatId: selectedChat._id,
      senderId: user._id,
      members: selectedChat.members.map((member) => member._id),
    };
    if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);

    if (!text.trim()) {
      socket.emit("stop-typing", typingPayload);
      return;
    }

    socket.emit("typing", typingPayload);
    typingTimeoutRef.current = window.setTimeout(() => {
      socket.emit("stop-typing", typingPayload);
      typingTimeoutRef.current = null;
    }, 1200);
  }

  function insertEmoji(emojiData) {
    const input = messageInputRef.current;
    const start = input?.selectionStart ?? messageText.length;
    const end = input?.selectionEnd ?? messageText.length;
    const emoji = emojiData.emoji;
    const nextText = `${messageText.slice(0, start)}${emoji}${messageText.slice(end)}`;

    setMessageText(nextText);
    setShowEmojiPicker(false);
    window.requestAnimationFrame(() => {
      if (!input) return;
      const cursorPosition = start + emoji.length;
      input.focus();
      input.setSelectionRange(cursorPosition, cursorPosition);
    });
  }

  function chooseImage(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type)) {
      toast.error("Choose a JPG, PNG, GIF or WebP image");
      return;
    }
    if (file.size > 1_000_000) {
      toast.error("Choose an image smaller than 1 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPendingImage({ chatId: selectedChat?._id, data: reader.result });
      else toast.error("Could not read the selected image");
    };
    reader.onerror = () => toast.error("Could not read the selected image");
    reader.readAsDataURL(file);
  }

  async function sendMessage(event) {
    event.preventDefault();
    const text = messageText.trim();
    if ((!text && !pendingImageData) || !selectedChat?._id || sending) return;

    setSending(true);
    setShowEmojiPicker(false);
    if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
    socket.emit("stop-typing", {
      chatId: selectedChat._id,
      senderId: user._id,
      members: selectedChat.members.map((member) => member._id),
    });
    try {
      const response = await createNewMessage({
        chatId: selectedChat._id,
        text,
        ...(pendingImageData ? { image: pendingImageData } : {}),
        ...(replyingTo ? { replyTo: replyingTo._id } : {}),
      });
      const sentMessage = response.message;

      socket.emit("send-message", {
        ...sentMessage,
        members: selectedChat.members.map((member) => member._id),
        read: false,
        createdAt: new Date().toISOString(),
      });
      setMessages((current) => [...current, sentMessage]);
      setMessageText("");
      setPendingImage(null);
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

  async function forwardMessageToContact(contact) {
    if (!forwardingMessage || forwarding) return;

    setForwarding(true);
    try {
      let destinationChat = allChats.find((chat) => chat.members?.some((member) => member._id === contact._id));
      if (!destinationChat) {
        destinationChat = (await createNewChat(contact._id)).chat;
      }

      const response = await createNewMessage({ chatId: destinationChat._id, forwardedFrom: forwardingMessage._id });
      const forwardedMessage = response.message;
      const updatedChat = { ...destinationChat, lastMessage: forwardedMessage, updatedAt: forwardedMessage.createdAt };
      dispatch(setAllChats([updatedChat, ...allChats.filter((chat) => chat._id !== updatedChat._id)]));

      if (selectedChat?._id === updatedChat._id) {
        dispatch(setSelectedChat(updatedChat));
        setMessages((current) => [...current, forwardedMessage]);
      }
      socket.emit("send-message", {
        ...forwardedMessage,
        members: destinationChat.members.map((member) => member._id),
      });

      setForwardingMessage(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Message could not be forwarded");
    } finally {
      setForwarding(false);
    }
  }
  return (
    <>
      <section className={`${mobileChatOpen ? "flex" : "hidden md:flex"} min-h-0 min-w-0 flex-col`}>
        {selectedChat && selectedContact ? (
          <>
            <div className="flex h-19 shrink-0 items-center gap-3 border-b border-sky-200/10 px-4 sm:px-6">
              <button type="button" className="flex h-9 w-9 items-center justify-center rounded-lg text-sky-100/70 hover:bg-sky-300/10 md:hidden" onClick={() => setMobileChatOpen(false)} aria-label="Back to conversations"><Icon name="back" /></button>
              <Avatar user={selectedContact} isOnline={onlineUsers.includes(String(selectedContact._id))} />
              <div className="min-w-0"><h2 className="truncate text-sm font-semibold">{displayName(selectedContact)}</h2><p className="truncate text-xs text-sky-100/45">{selectedContact.email}</p></div>
            </div>

            <div ref={messageListRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-5 sm:px-8">
              {loadingMessages ? <p className="m-auto text-sm text-sky-100/45">Loading messages…</p> : messages.length ? messages.map((message, index) => {
                const mine = message.senderId === user?._id;
                const dateInfo = getMessageDateInfo(message.createdAt);
                const previousDateInfo = index > 0 ? getMessageDateInfo(messages[index - 1].createdAt) : null;
                const showDateSeparator = !previousDateInfo || dateInfo.key !== previousDateInfo.key;

                return (
                  <div key={message._id} className="flex flex-col gap-3">
                    {showDateSeparator && <div className="flex justify-center py-1"><span className="rounded-lg border border-sky-200/10 bg-[#071629]/80 px-3 py-1 text-[11px] font-medium text-sky-100/65">{dateInfo.label}</span></div>}
                    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={`flex max-w-full items-end gap-1 ${mine ? "flex-row-reverse" : ""}`}>
                        <div className={`max-w-[75%] rounded-2xl px-4 py-3 sm:max-w-[70%] ${mine ? "rounded-br-md bg-sky-600/80 text-white" : "rounded-bl-md border border-sky-200/10 bg-[#102c49] text-sky-50"}`}>
                          {message.forwardedFrom && <p className="mb-1 flex items-center gap-1 text-[10px] italic text-sky-100/55"><Icon name="forward" className="h-3 w-3" />Forwarded</p>}
                          {message.replyTo && <div className={`mb-2 rounded-md border-l-2 px-2 py-1 text-left ${mine ? "border-sky-100/70 bg-sky-950/20" : "border-sky-300 bg-sky-950/50"}`}>
                            <p className="text-[10px] font-semibold">{String(message.replyTo.senderId) === String(user?._id) ? "You" : displayName(selectedContact)}</p>
                            <p className="line-clamp-2 text-xs text-sky-50/75">{message.replyTo.text || (message.replyTo.image ? "Image" : "")}</p>
                          </div>}
                          {message.image && <img src={message.image} alt={message.text || "Image shared in chat"} className="mb-2 max-h-80 max-w-full rounded-lg object-contain" loading="lazy" />}
                          {message.text && <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6">{message.text}</p>}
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
                  </div>
                );
              }) : <div className="m-auto max-w-xs text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-300/20 bg-sky-300/5 text-sky-200"><Icon name="chat" className="h-6 w-6" /></div><p className="mt-4 font-medium">Start the conversation</p><p className="mt-1 text-sm leading-6 text-sky-100/45">Send a message to {displayName(selectedContact)}.</p></div>}
            </div>

            {isContactTyping && <p className="px-5 py-2 text-xs font-medium text-emerald-300" aria-live="polite">Typing...</p>}
            <form onSubmit={sendMessage} className="flex shrink-0 flex-col gap-2 border-t border-sky-200/10 p-4 sm:px-6 sm:py-5">
              {replyingTo && <div className="flex items-center gap-3 rounded-lg border-l-2 border-sky-300 bg-sky-300/5 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-sky-200">Replying to {String(replyingTo.senderId) === String(user?._id) ? "your message" : displayName(selectedContact)}</p>
                  <p className="truncate text-xs text-sky-100/60">{replyingTo.text || (replyingTo.image ? "Image" : "")}</p>
                </div>
                <button type="button" onClick={() => setReplyingTo(null)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sky-100/60 hover:bg-sky-300/10 hover:text-white" aria-label="Cancel reply"><Icon name="close" className="h-4 w-4" /></button>
              </div>}
              {pendingImageData && <div className="flex items-center gap-3 rounded-lg border border-sky-200/10 bg-[#06182c]/60 p-2">
                <img src={pendingImageData} alt="Selected image preview" className="h-14 w-14 rounded-md object-cover" />
                <span className="flex-1 text-xs text-sky-100/60">Image ready to send</span>
                <button type="button" onClick={() => setPendingImage(null)} className="flex h-8 w-8 items-center justify-center rounded-lg text-sky-100/60 hover:bg-sky-300/10 hover:text-white" aria-label="Remove image"><Icon name="close" className="h-4 w-4" /></button>
              </div>}
              <div ref={emojiComposerRef} className="relative flex min-w-0 items-center gap-2">
                {showEmojiPicker && <div className="absolute bottom-full left-0 z-30 mb-2 overflow-hidden rounded-xl border border-sky-200/15 shadow-2xl">
                  <Suspense fallback={<div className="flex h-90 w-80 items-center justify-center bg-[#102c49] text-sm text-sky-100/60">Loading emojis…</div>}>
                    <EmojiPicker
                      theme="dark"
                      width="min(320px, calc(100vw - 32px))"
                      height={360}
                      previewConfig={{ showPreview: false }}
                      onEmojiClick={insertEmoji}
                    />
                  </Suspense>
                </div>}
                <input ref={imageInputRef} type="file" accept="image/*" onChange={chooseImage} className="hidden" />
                <button type="button" onClick={() => imageInputRef.current?.click()} disabled={sending} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-200/15 bg-[#06182c]/70 text-sky-100/60 transition hover:bg-sky-300/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40" aria-label="Attach image" title="Attach image"><Icon name="image" /></button>
                <button type="button" onClick={() => setShowEmojiPicker((current) => !current)} className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition ${showEmojiPicker ? "border-sky-300/40 bg-sky-300/15 text-sky-100" : "border-sky-200/15 bg-[#06182c]/70 text-sky-100/60 hover:bg-sky-300/10 hover:text-white"}`} aria-label="Emoji picker" aria-expanded={showEmojiPicker} title="Emoji picker"><Icon name="emojiPicker" /></button>
                <input ref={messageInputRef} value={messageText} onChange={handleMessageInputChange} placeholder={`Message ${displayName(selectedContact)}…`} maxLength={2000} className="h-12 min-w-0 flex-1 rounded-xl border border-sky-200/15 bg-[#06182c]/70 px-4 text-sm text-white outline-none placeholder:text-sky-100/35 focus:border-sky-300/45" />
                <button type="submit" disabled={(!messageText.trim() && !pendingImageData) || sending} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-200/25 bg-linear-to-br from-sky-500 to-blue-600 text-white shadow-[0_5px_20px_rgba(14,165,233,0.18)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Send message" title="Send message"><Icon name="send" /></button>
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

      {forwardingMessage && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !forwarding) setForwardingMessage(null); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="forward-dialog-title" className="w-full max-w-sm overflow-hidden rounded-xl border border-sky-200/15 bg-[#0a2039] shadow-2xl">
          <div className="flex items-start justify-between gap-4 border-b border-sky-200/10 px-4 py-4">
            <div className="min-w-0">
              <h2 id="forward-dialog-title" className="text-base font-semibold">Forward message</h2>
              <p className="mt-1 line-clamp-2 text-sm text-sky-100/55">{forwardingMessage.text || (forwardingMessage.image ? "Image" : "")}</p>
            </div>
            <button type="button" onClick={() => setForwardingMessage(null)} disabled={forwarding} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sky-100/60 hover:bg-sky-300/10 hover:text-white disabled:opacity-40" aria-label="Close forward dialog"><Icon name="close" className="h-4 w-4" /></button>
          </div>
          <div className="max-h-80 overflow-y-auto p-2">
            {allUsers.filter((contact) => contact._id !== user?._id).map((contact) => <button key={contact._id} type="button" onClick={() => forwardMessageToContact(contact)} disabled={forwarding} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-sky-300/10 disabled:opacity-50">
              <Avatar user={contact} isOnline={onlineUsers.includes(String(contact._id))} />
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{displayName(contact)}</span>
              <span className="text-xs text-sky-200">{forwarding ? "Sending…" : "Send"}</span>
            </button>)}
            {!allUsers.length && <p className="px-3 py-6 text-center text-sm text-sky-100/50">No contacts available.</p>}
          </div>
        </section>
      </div>}
    </>
  );
}

export default Chat;
