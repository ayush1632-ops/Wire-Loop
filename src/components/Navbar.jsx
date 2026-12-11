
import { useState } from "react";

function Navbar({ levels, onSelectLevel }) {
  const [showLevels, setShowLevels] = useState(false);

  return (
    <nav className="fixed top-5 z-50 w-[90%] h-[7%]
                    flex items-center justify-between
                    px-6 py-4 rounded-3xl
                    bg-white/5 backdrop-blur-xl
                    border border-white/10
                    shadow-lg shadow-black/20">

      {/* Logo */}
      <a href="/" className="text-2xl font-black tracking-wider text-white">
        WIRE<span className="text-emerald-400">LOOP</span>
      </a>

      {/* Navigation links */}
      {/* <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">

        <a href="/" className="hover:text-emerald-400 transition-colors">
          Home
        </a>

        <a href="/how-to-play" className="hover:text-emerald-400 transition-colors">
          How to Play
        </a>

        <a href="/levels" className="hover:text-emerald-400 transition-colors">
          Levels
        </a>

      </div> */}

      {/* Levels dropdown */}
      <div className="relative">

        <button
          onClick={() => setShowLevels(prev => !prev)}
          className="px-5 py-1.5 rounded-xl
                     bg-emerald-400 text-gray-950
                     font-bold text-md
                     hover:bg-emerald-300
                     hover:scale-105
                     transition-all"
        >
          LEVELS {showLevels ? "▲" : "▼"}
        </button>

        {showLevels && (
          <div className="absolute right-0 top-14 w-64 max-h-80
                          overflow-y-auto rounded-2xl
                          border border-white/10
                          bg-gray-900/95 backdrop-blur-xl
                          shadow-xl p-2">

            {levels.map((level, index) => (
              <button
                key={level.id}
                onClick={() => {
                  onSelectLevel(index);
                  setShowLevels(false);
                }}
                className="w-full flex items-center justify-between
                           rounded-xl px-4 py-3
                           text-white hover:bg-emerald-400/20
                           transition-colors"
              >
                <span className="font-medium">{level.name}</span>

                <span className="text-xs text-emerald-400">
                  {level.difficulty}
                </span>
              </button>
            ))}
            <div className="px-4 py-3 text-sm text-gray-400">
              more levels coming soon...
            </div>
          </div>

        )}
        

      </div>

    </nav>
  );
}

export default Navbar;
