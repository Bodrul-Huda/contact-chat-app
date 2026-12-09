import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useDispatch } from "react-redux";
import { signupUser } from "../../apiCalls/auth";
import { hideLoader, showLoader } from "../../redux/loaderSlice";

const Signup = () => {
  const dispatch = useDispatch();
  const [user, setUser] = useState({ username: "", email: "", password: "" });

  async function onFormSubmit(event) {
    event.preventDefault();
    dispatch(showLoader());

    try {
      const response = await signupUser(user);
      if (response?.success) {
        toast.success(response.message);
         window.location.href = "/login";
      } else {
        toast.error(
          response?.message ||
            "Unable to create your account. Please try again."
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to create your account. Please try again."
      );
    } finally {
      dispatch(hideLoader());
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-[#071629] via-[#0c3150] to-[#07172c] px-4 py-10">
      <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-sky-500/20 blur-[130px]" />
      <div className="absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-cyan-400/20 blur-[130px]" />

      <div className="relative z-10 isolate w-full max-w-lg overflow-hidden rounded-[3rem] border-2 border-sky-400/60 bg-linear-to-br from-sky-400/20 via-blue-500/15 to-cyan-300/20 px-7 py-10 shadow-[0_0_40px_rgba(14,165,233,0.15),inset_0_0_30px_rgba(255,255,255,0.04)] backdrop-blur-2xl sm:px-12 sm:py-12">
        <div className="pointer-events-none absolute -right-10 -top-14 z-0 h-40 w-24 rotate-45 bg-linear-to-b from-white/25 via-sky-200/10 to-transparent blur-xl" />
        <div className="pointer-events-none absolute -bottom-14 -left-10 z-0 h-40 w-24 rotate-45 bg-linear-to-t from-white/20 via-sky-200/10 to-transparent blur-xl" />

        <div className="relative z-10 mb-8 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-sky-400 bg-sky-400/10 shadow-[0_0_25px_rgba(56,189,248,0.2)]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="h-10 w-10 text-sky-300"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 20.25a6.75 6.75 0 0 1 13.5 0v.75H3v-.75Z"
              />
            </svg>
          </div>

          <h1 className="text-3xl font-bold tracking-wide text-white sm:text-4xl">
            Create Account
          </h1>
          <p className="mt-3 text-sm tracking-wide text-sky-100/70">
            Join the conversation
          </p>
        </div>

        <form className="relative z-10 space-y-5" onSubmit={onFormSubmit}>
          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 24 24"
              className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-sky-200"
              aria-hidden="true"
            >
              <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.14 0-7.5 2.24-7.5 5v1h15v-1c0-2.76-3.36-5-7.5-5Z" />
            </svg>
            <input
              type="text"
              placeholder="Username"
              aria-label="Username"
              autoComplete="username"
              required
              value={user.username}
              onChange={(event) =>
                setUser({ ...user, username: event.target.value })
              }
              className="w-full border border-sky-300/20 bg-[#062c55]/75 py-5 pl-14 pr-5 text-white placeholder-sky-100/60 outline-none transition duration-300 focus:border-sky-300 focus:bg-[#073765]/90 focus:shadow-[0_0_15px_rgba(56,189,248,0.15)]"
            />
          </div>

          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 24 24"
              className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-sky-200"
              aria-hidden="true"
            >
              <path d="M1.5 6.75A2.25 2.25 0 0 1 3.75 4.5h16.5a2.25 2.25 0 0 1 2.25 2.25v10.5a2.25 2.25 0 0 1-2.25 2.25H3.75a2.25 2.25 0 0 1-2.25-2.25V6.75Zm2.25-.75a.75.75 0 0 0-.75.75v.31l9 5.4 9-5.4v-.31a.75.75 0 0 0-.75-.75H3.75Zm17.25 2.81-8.61 5.17a.75.75 0 0 1-.78 0L3 8.81v8.44c0 .41.34.75.75.75h16.5a.75.75 0 0 0 .75-.75V8.81Z" />
            </svg>
            <input
              type="email"
              placeholder="Email Address"
              aria-label="Email Address"
              autoComplete="email"
              required
              value={user.email}
              onChange={(event) => setUser({ ...user, email: event.target.value })}
              className="w-full border border-sky-300/20 bg-[#062c55]/75 py-5 pl-14 pr-5 text-white placeholder-sky-100/60 outline-none transition duration-300 focus:border-sky-300 focus:bg-[#073765]/90 focus:shadow-[0_0_15px_rgba(56,189,248,0.15)]"
            />
          </div>

          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 24 24"
              className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-sky-200"
              aria-hidden="true"
            >
              <path d="M17 8h-1V6a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2ZM10 6a2 2 0 1 1 4 0v2h-4V6Zm3 9.73V17a1 1 0 0 1-2 0v-1.27a2 2 0 1 1 2 0Z" />
            </svg>
            <input
              type="password"
              placeholder="Password (at least 8 characters)"
              aria-label="Password"
              autoComplete="new-password"
              minLength={8}
              required
              value={user.password}
              onChange={(event) =>
                setUser({ ...user, password: event.target.value })
              }
              className="w-full border border-sky-300/20 bg-[#062c55]/75 py-5 pl-14 pr-5 text-white placeholder-sky-100/60 outline-none transition duration-300 focus:border-sky-300 focus:bg-[#073765]/90 focus:shadow-[0_0_15px_rgba(56,189,248,0.15)]"
            />
          </div>

          <button
            type="submit"
            className="mt-5 w-full rounded-xl border border-sky-300/30 bg-linear-to-r from-[#06356c] via-[#0873b9] to-[#0785c7] py-5 text-lg font-bold tracking-[0.15em] text-white shadow-[0_5px_25px_rgba(14,165,233,0.2)] transition duration-300 hover:scale-[1.01] hover:shadow-[0_5px_30px_rgba(56,189,248,0.35)] active:scale-[0.99]"
          >
            SIGN UP
          </button>
        </form>

        <div className="relative z-10 mt-8 border-t border-sky-200/20 pt-6 text-center">
          <p className="text-sm text-sky-100/75">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-white underline decoration-sky-400 underline-offset-4 transition hover:text-sky-300"
            >
              Log in
            </Link>
          </p>
        </div>
      </div>

      <p className="absolute bottom-4 text-xs tracking-wider text-sky-100/40">
        © 2026 Connect. All rights reserved.
      </p>
    </div>
  );
};

export default Signup;