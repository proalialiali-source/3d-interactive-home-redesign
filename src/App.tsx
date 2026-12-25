import { useCallback, useEffect, useState } from "react";
import type { NavTarget } from "./types";
import { StoreProvider, useStore } from "./lib/store";
import { TRACK_MAP } from "./data/courses";
import NeuralGridCanvas from "./components/NeuralGridCanvas";
import Intro3D from "./components/Intro3D";
import Onboarding from "./components/Onboarding";
import Navbar, { MobileNav } from "./components/Navbar";
import Ticker from "./components/Ticker";
import CommandPalette from "./components/CommandPalette";
import HomeHub from "./components/HomeHub";
import CourseWorkspace from "./components/CourseWorkspace";
import ToolsDirectory from "./components/ToolsDirectory";
import DevLab from "./components/DevLab";
import Roadmaps from "./components/Roadmaps";
import Certificates from "./components/Certificates";

type Route = NavTarget & { nonce: number };

function Shell({ route }: { route: Route }) {
  const { data, update } = useStore();
  const [intro, setIntro] = useState(() => !data.introSeen);
  const [onboarding, setOnboarding] = useState(false);
  const [palette, setPalette] = useState(false);

  const needsSetup = !intro && !data.onboarded;

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // e.code keeps the shortcut working on Arabic keyboard layouts
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyK") {
        e.preventDefault();
        if (!intro && !needsSetup && !onboarding && !document.querySelector("[aria-modal='true']:not([aria-label='البحث السريع'])")) setPalette((p) => !p);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [intro, needsSetup, onboarding]);

  const finishIntro = () => {
    setIntro(false);
    update(() => ({ introSeen: true }));
    window.scrollTo(0, 0);
  };

  const track = route.trackId ? TRACK_MAP[route.trackId] : undefined;

  return (
    <>
      {data.grid && !intro && <NeuralGridCanvas />}
      <div className="relative z-10 flex min-h-screen flex-col" inert={intro}>
        <Navbar view={route.view} onSearch={() => setPalette(true)} onReplay={() => setIntro(true)} onChangePath={() => setOnboarding(true)} />
        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 pb-32 pt-6 sm:px-6 lg:px-10 lg:pb-20 xl:px-12">
          <div key={route.view === "course" ? `course-${route.trackId}-${route.nonce}` : route.view} className="view-enter">
            {route.view === "home" && <HomeHub paused={intro} />}
            {route.view === "course" && track && <CourseWorkspace track={track} lessonId={route.lessonId} />}
            {route.view === "tools" && <ToolsDirectory key={route.nonce} focusId={route.toolId} />}
            {route.view === "lab" && <DevLab labId={route.labId} />}
            {route.view === "roadmaps" && <Roadmaps roadmapId={route.roadmapId} />}
            {route.view === "certs" && <Certificates key={route.nonce} focusTrack={route.trackId} />}
          </div>
        </main>
        <Ticker />
        <MobileNav view={route.view} />
      </div>
      {intro && <Intro3D onDone={finishIntro} />}
      {(needsSetup || onboarding) && !intro && <Onboarding onClose={() => setOnboarding(false)} />}
      {palette && <CommandPalette onClose={() => setPalette(false)} />}
    </>
  );
}

export default function App() {
  const [route, setRoute] = useState<Route>({ view: "home", nonce: 0 });
  const navigate = useCallback((t: NavTarget) => {
    setRoute((r) => ({ ...t, nonce: r.nonce + 1 }));
    window.scrollTo(0, 0);
  }, []);

  return (
    <StoreProvider onNavigate={navigate}>
      <Shell route={route} />
    </StoreProvider>
  );
}
