export const icons = {
  search: "M21 21l-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  emojiPicker: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM8 10h.01M16 10h.01M8 14s1.5 2 4 2 4-2 4-2",
  image: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm0 12 5-5 4 4 3-3 4 4M8.5 9.5h.01",
  send: "m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13",
  reply: "M9 17l-5-5 5-5M4 12h10a6 6 0 0 1 6 6v1",
  forward: "M15 17l5-5-5-5M20 12H10a6 6 0 0 0-6 6v1",
  close: "M18 6 6 18M6 6l12 12",
  user: "M20 21a8 8 0 0 0-16 0m8-10a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z",
  logout: "M10 17l5-5-5-5m5 5H3m9-9h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6",
  back: "m15 18-6-6 6-6M9 12h12",
  chat: "M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z",
};

export function initials(user) {
  return (user?.username || user?.email || "?").slice(0, 2).toUpperCase();
}

export function displayName(user) {
  return user?.username || user?.email || "Unknown contact";
}
