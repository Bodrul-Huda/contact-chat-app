import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { updateUserProfile, uploadProfilePic } from "../../apiCalls/users";
import { setUser } from "../../redux/userSlice";

const iconPath = {
  back: "m15 18-6-6 6-6M9 12h12",
  camera: "M14 5h-4l-2 2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2-2Zm-2 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  check: "m5 12 4 4L19 6",
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={iconPath[name]} />
    </svg>
  );
}

function Profile() {
  const user = useSelector((state) => state.userReducer.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [username, setUsername] = useState(user?.username || "");
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || "");
  const [saving, setSaving] = useState(false);

  const hasChanges = username.trim() !== user?.username || profilePicture !== (user?.profilePicture || "");

  function choosePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Choose a valid image file");
      event.target.value = "";
      return;
    }
    if (file.size > 1_000_000) {
      toast.error("Choose an image smaller than 1 MB");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setProfilePicture(reader.result);
      else toast.error("Could not read the selected image");
    };
    reader.onerror = () => toast.error("Could not read the selected image");
    reader.readAsDataURL(file);
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (!username.trim()) {
      toast.error("Username is required");
      return;
    }

    setSaving(true);
    try {
      const currentPicture = user?.profilePicture || "";
      const pictureChanged = profilePicture !== currentPicture;
      let updatedUser = user;

      if (pictureChanged && profilePicture.startsWith("data:image/")) {
        const uploadResponse = await uploadProfilePic(profilePicture);
        updatedUser = uploadResponse.user;
      }

      const updates = {};
      if (username.trim() !== user?.username) updates.username = username.trim();
      if (pictureChanged && !profilePicture) updates.profilePicture = "";

      if (Object.keys(updates).length) {
        const response = await updateUserProfile(updates);
        updatedUser = response.user;
      }

      dispatch(setUser(updatedUser));
      setUsername(updatedUser.username);
      setProfilePicture(updatedUser.profilePicture || "");
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update your profile");
    } finally {
      setSaving(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    dispatch(setUser(null));
    navigate("/login", { replace: true });
  }

  const createdAt = user?.createdAt
    ? new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric", year: "numeric" }).format(new Date(user.createdAt))
    : "Not available";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#071629] px-4 py-5 text-white sm:px-8 sm:py-8">
      <div className="pointer-events-none absolute -left-48 top-0 h-136 w-136 rounded-full bg-sky-500/10 blur-[150px]" />
      <div className="pointer-events-none absolute -right-48 bottom-0 h-144 w-xl rounded-full bg-cyan-400/10 blur-[160px]" />

      <div className="relative mx-auto max-w-5xl">
        <header className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 rounded-lg py-2 pr-3 text-sm text-sky-100/70 transition hover:text-white">
            <Icon name="back" className="h-4 w-4" /> Back to messages
          </Link>
          <button type="button" onClick={logout} className="rounded-lg border border-sky-200/15 px-3 py-2 text-sm text-sky-100/70 transition hover:border-rose-300/40 hover:bg-rose-400/10 hover:text-rose-100">Log out</button>
        </header>

        <div className="mt-8 border-b border-sky-200/10 pb-6 sm:mt-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-300/70">Account</p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Profile settings</h1>
          <p className="mt-2 text-sm text-sky-100/55">Manage the details people see when they connect with you.</p>
        </div>

        <form onSubmit={saveProfile} className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.8fr)]">
          <section className="rounded-2xl border border-sky-300/20 bg-linear-to-br from-sky-400/10 via-[#0b2440]/90 to-[#0b2440]/85 p-5 shadow-[0_18px_55px_rgba(0,0,0,0.2)] backdrop-blur-xl sm:p-8">
            <h2 className="text-lg font-semibold">Public details</h2>
            <p className="mt-1 text-sm text-sky-100/50">Update your name and profile photo.</p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <div className="relative">
                {profilePicture ? (
                  <img src={profilePicture} alt="Profile preview" className="h-24 w-24 rounded-full border-2 border-sky-200/50 object-cover shadow-[0_0_25px_rgba(56,189,248,0.18)]" />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-sky-200/30 bg-linear-to-br from-sky-400/20 to-blue-700/40 text-2xl font-semibold text-sky-100">{(username || user?.email || "?").slice(0, 2).toUpperCase()}</div>
                )}
                <button type="button" onClick={() => fileInput.current?.click()} className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border border-sky-100/35 bg-[#0b3152] text-sky-100 shadow-lg transition hover:bg-sky-700" aria-label="Choose profile photo" title="Choose profile photo"><Icon name="camera" className="h-4 w-4" /></button>
                <input ref={fileInput} type="file" accept="image/*" onChange={choosePhoto} className="hidden" />
              </div>
              <div>
                <p className="font-medium">Profile photo</p>
                <p className="mt-1 text-xs text-sky-100/45">JPG, PNG, GIF or WebP. Maximum 1 MB.</p>
                {profilePicture && <button type="button" onClick={() => setProfilePicture("")} className="mt-2 text-xs font-medium text-sky-300 underline decoration-sky-300/40 underline-offset-4 hover:text-white">Remove photo</button>}
              </div>
            </div>

            <label className="mt-8 block">
              <span className="mb-2 block text-sm font-medium text-sky-50/85">Username</span>
              <input value={username} onChange={(event) => setUsername(event.target.value)} required maxLength={40} autoComplete="nickname" className="h-12 w-full rounded-xl border border-sky-200/15 bg-[#06182c]/75 px-4 text-sm text-white outline-none transition placeholder:text-sky-100/35 focus:border-sky-300/50 focus:bg-[#082340]" />
            </label>

            <label className="mt-5 block">
              <span className="mb-2 block text-sm font-medium text-sky-50/85">Email address</span>
              <input value={user?.email || ""} readOnly className="h-12 w-full cursor-not-allowed rounded-xl border border-sky-200/10 bg-[#06182c]/40 px-4 text-sm text-sky-100/45 outline-none" />
              <span className="mt-2 block text-xs text-sky-100/35">Your email address is used to sign in and cannot be changed here.</span>
            </label>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-sky-200/10 pt-6">
              <button type="submit" disabled={!hasChanges || saving} className="inline-flex h-11 items-center gap-2 rounded-xl border border-sky-200/25 bg-linear-to-r from-[#0873b9] to-[#0785c7] px-5 text-sm font-semibold text-white shadow-[0_5px_20px_rgba(14,165,233,0.16)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
                <Icon name="check" className="h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
              </button>
              {hasChanges && <button type="button" onClick={() => { setUsername(user?.username || ""); setProfilePicture(user?.profilePicture || ""); if (fileInput.current) fileInput.current.value = ""; }} className="h-11 rounded-xl px-4 text-sm text-sky-100/60 transition hover:bg-sky-200/5 hover:text-white">Discard</button>}
            </div>
          </section>

          <aside className="rounded-2xl border border-sky-300/15 bg-[#0b2440]/75 p-5 backdrop-blur-xl sm:p-6">
            <h2 className="text-base font-semibold">Account information</h2>
            <dl className="mt-5 divide-y divide-sky-200/10">
              <div className="py-4"><dt className="text-xs uppercase tracking-[0.12em] text-sky-100/40">Member since</dt><dd className="mt-1 text-sm text-sky-50/85">{createdAt}</dd></div>
              <div className="py-4"><dt className="text-xs uppercase tracking-[0.12em] text-sky-100/40">Account email</dt><dd className="mt-1 break-all text-sm text-sky-50/85">{user?.email || "Not available"}</dd></div>
              <div className="py-4"><dt className="text-xs uppercase tracking-[0.12em] text-sky-100/40">Profile status</dt><dd className="mt-2 inline-flex items-center gap-2 text-sm text-emerald-200"><span className="h-2 w-2 rounded-full bg-emerald-300" /> Active</dd></div>
            </dl>
            <Link to="/" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-sky-300 transition hover:text-white">Return to messages <span aria-hidden="true">→</span></Link>
          </aside>
        </form>
      </div>
    </main>
  );
}

export default Profile;