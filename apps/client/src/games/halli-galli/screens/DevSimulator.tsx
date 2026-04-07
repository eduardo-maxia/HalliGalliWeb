import { useLayoutEffect } from "react";
import { HalliGalliApp as App } from "../HalliGalliApp";

function BotApp({ label }: { label: string }) {
  return (
    <div className="flex flex-col h-full border border-surface-600 rounded-lg overflow-hidden bg-surface-900 shadow-xl relative">
      <div className="bg-surface-800 text-xs font-bold text-white/50 p-2 text-center border-b border-surface-700">
        {label}
      </div>
      <div className="flex-1 relative overflow-auto scale-[0.8] transform origin-top w-[125%] h-[125%] -mb-[25%] -mr-[25%]">
        <App />
      </div>
    </div>
  );
}

function HostApp({ label }: { label: string }) {
  return (
    <div className="flex flex-col h-full border-2 border-primary-500 rounded-lg overflow-hidden bg-surface-900 shadow-xl relative ring-4 ring-primary-500/20">
      <div className="bg-primary-900 text-xs font-bold text-primary-200 p-2 text-center border-b border-primary-700">
        {label} (Host)
      </div>
      <div className="flex-1 relative">
        <App />
      </div>
    </div>
  );
}

export function DevSimulator() {
  useLayoutEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    }
  }, []);

  return (
    <div className="fixed inset-0 bg-surface-950 flex flex-col p-4 w-screen h-screen">
      <div className="text-center mb-4">
        <h1 className="text-xl font-black text-white">Dev Simulator</h1>
        <p className="text-xs text-white/40">Powered by isolated Zustand context stores</p>
      </div>

      <div className="flex-1 grid grid-cols-3 gap-6 h-full max-h-full min-h-0">
        <HostApp label="Tab 1" />
        <BotApp label="Tab 2" />
        <BotApp label="Tab 3" />
      </div>
    </div>
  );
}
