import { icons, initials } from "./utils";

export function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

export function Avatar({ user, isOnline = false }) {
  return (
    <span className="relative h-11 w-11 shrink-0">
      {user?.profilePicture ? (
        <img src={user.profilePicture} alt="" className="h-11 w-11 rounded-full border border-sky-200/30 object-cover" />
      ) : (
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-sky-200/20 bg-linear-to-br from-sky-400/20 to-blue-600/30 text-xs font-semibold text-sky-100">{initials(user)}</span>
      )}
      {isOnline && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#0a2039] bg-emerald-400" role="img" aria-label="Online" title="Online" />}
    </span>
  );
}
