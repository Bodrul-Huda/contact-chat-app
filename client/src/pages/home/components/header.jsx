import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { setUser } from "../../../redux/userSlice";
import { Avatar, Icon } from "./shared";
import { displayName } from "./utils";

function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.userReducer);

  function logout() {
    localStorage.removeItem("token");
    dispatch(setUser(null));
    navigate("/login", { replace: true });
  }
  return (
    <header className="mb-4 flex h-16 shrink-0 items-center justify-between rounded-2xl border border-sky-300/15 bg-[#0b2440]/85 px-4 shadow-[0_8px_30px_rgba(0,0,0,0.16)] backdrop-blur-xl sm:px-6">
      <Link to="/" className="flex items-center gap-3" aria-label="Connect home">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-300/35 bg-sky-400/10 text-sky-200">
          <Icon name="chat" />
        </span>
        <span className="text-lg font-semibold tracking-wide">Connect</span>
      </Link>
      <div className="flex items-center gap-2 sm:gap-3">
        <Link to="/profile" className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition hover:bg-sky-300/10" aria-label="Open profile">
          <Avatar user={user} />
          <span className="hidden max-w-36 truncate text-sm text-sky-50 sm:block">{displayName(user)}</span>
          <Icon name="user" className="hidden h-4 w-4 text-sky-200 sm:block" />
        </Link>
        <button type="button" onClick={logout} className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-200/15 text-sky-100/70 transition hover:border-rose-300/40 hover:bg-rose-400/10 hover:text-rose-100" aria-label="Log out" title="Log out">
          <Icon name="logout" />
        </button>
      </div>
    </header>
  );
}

export default Header;