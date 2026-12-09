

import { Link } from "react-router-dom";
import { loginUser } from './../../apiCalls/auth';
import { toast } from 'react-hot-toast';
import { useDispatch } from "react-redux";
import { hideLoader, showLoader } from "../../redux/loaderSlice";
import { useState } from "react";

const Login = () => {
    const dispatch = useDispatch();
    const [user, setUser] =useState({
        email: '',
        password: ''
    });

    async function onFormSubmit(event){
        event.preventDefault();
      dispatch(showLoader());
        try{
        const response = await loginUser(user);

        if(response.success && response.token){
                toast.success(response.message);
                localStorage.setItem('token', response.token);
                window.location.href = "/";
            }else{
          toast.error(response.message || 'Unable to log in. Please try again.');
            }
        }catch(error){
        toast.error(error.response?.data?.message || error.message || 'Unable to log in. Please try again.');
      }finally{
        dispatch(hideLoader());
        }
    }







  


return (
  <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#071629] via-[#0c3150] to-[#07172c] px-4 py-10">

    {/* Background lighting */}
    <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-sky-500/20 blur-[130px]" />
    <div className="absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-cyan-400/20 blur-[130px]" />

    {/* Glass Card */}
    <div className="relative z-10 w-full max-w-lg rounded-[3rem] border-2 border-sky-400/60 bg-gradient-to-br from-sky-400/20 via-blue-500/15 to-cyan-300/20 px-7 py-12 shadow-[0_0_40px_rgba(14,165,233,0.15),inset_0_0_30px_rgba(255,255,255,0.04)] backdrop-blur-2xl sm:px-12 sm:py-14">

      {/* Header */}
      <div className="mb-10 text-center">

        {/* Chat Icon */}
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-sky-400 bg-sky-400/10 shadow-[0_0_25px_rgba(56,189,248,0.2)]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="h-12 w-12 text-sky-300"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7.5 8.25h9m-9 3h6m-10.5 8.25 2.25-3.75A8.25 8.25 0 1 1 20.25 12a8.25 8.25 0 0 1-8.25 8.25c-1.8 0-3.47-.58-4.82-1.57L3 19.5Z"
            />
          </svg>
        </div>

        <h1 className="text-3xl font-bold tracking-wide text-white sm:text-4xl">
          Welcome Back
        </h1>

        <p className="mt-3 text-sm tracking-wide text-sky-100/70">
          Sign in to continue your conversations
        </p>
      </div>

      {/* Login Form */}
      <form className="space-y-5" onSubmit={ onFormSubmit }>

        {/* Email */}
        <div className="relative">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            viewBox="0 0 24 24"
            className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-sky-200"
          >
            <path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.14 0-7.5 2.24-7.5 5v1h15v-1c0-2.76-3.36-5-7.5-5Z" />
          </svg>

          <input
            type="email"
            placeholder="Email Address"
            
            value={user.email}
            onChange={ (e) => setUser({...user, email: e.target.value})}
            className="w-full border border-sky-300/20 bg-[#062c55]/75 py-5 pl-14 pr-5 text-white placeholder-sky-100/60 outline-none transition duration-300 focus:border-sky-300 focus:bg-[#073765]/90 focus:shadow-[0_0_15px_rgba(56,189,248,0.15)]"
          />
        </div>

        {/* Password */}
        <div className="relative">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            viewBox="0 0 24 24"
            className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-sky-200"
          >
            <path d="M17 8h-1V6a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2ZM10 6a2 2 0 1 1 4 0v2h-4V6Zm3 9.73V17a1 1 0 0 1-2 0v-1.27a2 2 0 1 1 2 0Z" />
          </svg>

          <input
            type="password"
            placeholder="Password"
            value={user.password}
            onChange={ (e) => setUser({...user, password: e.target.value})}
            className="w-full border border-sky-300/20 bg-[#062c55]/75 py-5 pl-14 pr-5 text-white placeholder-sky-100/60 outline-none transition duration-300 focus:border-sky-300 focus:bg-[#073765]/90 focus:shadow-[0_0_15px_rgba(56,189,248,0.15)]"
          />
        </div>

        {/* Remember / Forgot */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 py-2 text-sm">

          <label className="flex cursor-pointer items-center gap-2 text-sky-100/80">
            <input
              type="checkbox"
              className="h-4 w-4 cursor-pointer accent-sky-400"
            />
            Remember me
          </label>

          <Link
            to="/forgot-password"
            className="italic text-sky-200 transition hover:text-white"
          >
            Forgot Password?
          </Link>
        </div>

        {/* Login Button */}
        <button
          type="submit"
          className="mt-5 w-full rounded-xl border border-sky-300/30 bg-gradient-to-r from-[#06356c] via-[#0873b9] to-[#0785c7] py-5 text-lg font-bold tracking-[0.15em] text-white shadow-[0_5px_25px_rgba(14,165,233,0.2)] transition duration-300 hover:scale-[1.01] hover:shadow-[0_5px_30px_rgba(56,189,248,0.35)] active:scale-[0.99]"
        >
          LOGIN
        </button>

      </form>

      {/* Signup */}
      <div className="mt-9 border-t border-sky-200/20 pt-7 text-center">
        <p className="text-sm text-sky-100/75">
          Don't have an account yet?{" "}
          <Link
            to="/signup"
            className="font-semibold text-white underline decoration-sky-400 underline-offset-4 transition hover:text-sky-300"
          >
            Sign up
          </Link>
        </p>
      </div>

    </div>

    {/* Footer */}
    <p className="absolute bottom-4 text-xs tracking-wider text-sky-100/40">
      © 2026 Connect. All rights reserved.
    </p>

  </div>
);

}


export default Login;