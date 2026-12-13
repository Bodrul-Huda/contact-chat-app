import { useState } from "react";
import Header from "./components/header";
import Sidebar from "./components/sidebar";
import Chat from "./components/chat";

function Home() {
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  return (
    <main className="h-dvh overflow-hidden bg-[#071629] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-48 top-0 h-136 w-136 rounded-full bg-sky-500/10 blur-[150px]" />
        <div className="absolute -right-52 bottom-0 h-144 w-xl rounded-full bg-cyan-400/10 blur-[160px]" />
      </div>

      <div className="relative mx-auto flex h-full min-h-0 max-w-[1600px] flex-col px-3 py-3 sm:px-6 sm:py-5">
        <Header />

        <section className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-sky-300/15 bg-[#0a2039]/90 shadow-[0_20px_70px_rgba(0,0,0,0.28)] backdrop-blur-xl md:grid-cols-[310px_minmax(0,1fr)] lg:grid-cols-[350px_minmax(0,1fr)]">
          <Sidebar mobileChatOpen={mobileChatOpen} onOpenChat={() => setMobileChatOpen(true)} />
          <Chat mobileChatOpen={mobileChatOpen} setMobileChatOpen={setMobileChatOpen} />
        </section>
      </div>
    </main>
  );
}

export default Home;
