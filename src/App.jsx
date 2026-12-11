
import { useRef, useState, useEffect } from "react";

import Navbar from "./components/Navbar";
import Window from "./components/Window";
import levels from "./data/levels";
import Footer from "./components/Footer";
import preview from "./assets/wireloop-preview.png";

import './App.css'

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(0);

  const handleNextLevel = () => {
    if (currentLevel < levels.length - 1) {
      setCurrentLevel(prev => prev + 1);
    } else {
      setGameStarted(false);
      setCurrentLevel(0);
    }
  };

  const handleSelectLevel = (index) => {
    setCurrentLevel(index);
    setGameStarted(true);
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2 w-full h-auto bg-linear-to-b from-gray-900 to-gray-950">
      <Navbar
        levels={levels}
        onSelectLevel={handleSelectLevel}
      />

      {gameStarted ? (
        <main className="w-[90%]  flex flex-col items-center justify-center">

          <Window
            key={currentLevel}
            level={levels[currentLevel]}
            onNextLevel={handleNextLevel}
          />

        </main>
      ) : (

        <main className="min-h-screen  w-full flex flex-col items-center justify-center gap-6 px-6 pt-32 pb-12 text-center">

          <div className=" grid grid-cols-1 md:grid-cols-2 gap-25 ">
            <div className="flex flex-col items-center justify-center gap-4">

              <h1 className="text-5xl font-bold text-white">
                WIRE<span className="text-cyan-400">LOOP</span>
              </h1>

              <p className="text-gray-400">
                Test your precision. Keep the loop steady!
              </p>

              <button
                onClick={() => {
                  setCurrentLevel(0);
                  setGameStarted(true);
                }}
                className="rounded-xl bg-cyan-400 px-8 py-3 font-bold text-gray-950 hover:bg-cyan-300 transition-all hover:scale-105"
              >
                PLAY NOW →
              </button>
            </div>


            <div className=" relative w-80 h-50 rounded-2xl p-2 bg-white/6 backdrop-blur-2xl border border-white/20 shadow-[0_8px_40px_rgba(16,185,129,0.12)] before:absolute before:inset-0 before:rounded-2xl before:bg-linear-to-br before:from-white/15 before:via-transparent before:to-emerald-400/10 before:pointer-events-none">

              <img
                src={preview}
                alt="WireLoop gameplay preview"
                className="relative w-80 h-45 object-cover rounded-xl
               opacity-85 border border-white/10 "
              />

              {/* Glass reflection */}
              <div className="absolute inset-3 rounded-xl bg-linear-to-br from-white/10 via-transparent to-transparent pointer-events-none" />

            </div>

          </div>



          {/* HOW TO PLAY */}
          <section className="mt-12 w-screen max-w-4xl">

            <h2 className="mb-2 text-2xl font-bold text-white">
              HOW TO <span className="text-emerald-400">PLAY</span>
            </h2>

            <p className="mb-8 text-sm text-gray-500">
              Three simple steps
            </p>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

              {/* Step 1 */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all hover:border-emerald-400/50 hover:-translate-y-1">
                <div className="mb-4 text-4xl">🖱️</div>
                <h3 className="mb-2 text-lg font-bold text-emerald-400">
                  01. GRAB
                </h3>
                <p className="text-sm leading-relaxed text-gray-400">
                  Click and hold the handle to grab the loop and start the game.
                </p>
              </div>

              {/* Step 2 */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all hover:border-emerald-400/50 hover:-translate-y-1">
                <div className="mb-4 text-4xl">〰️</div>
                <h3 className="mb-2 text-lg font-bold text-emerald-400">
                  02. NAVIGATE
                </h3>
                <p className="text-sm leading-relaxed text-gray-400">
                  Carefully move the loop along the wire. Don't let it touch the edges!
                </p>
              </div>

              {/* Step 3 */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition-all hover:border-emerald-400/50 hover:-translate-y-1">
                <div className="mb-4 text-4xl">🏆</div>
                <h3 className="mb-2 text-lg font-bold text-emerald-400">
                  03. COMPLETE
                </h3>
                <p className="text-sm leading-relaxed text-gray-400">
                  Reach the finish point without touching the wire. The faster you finish, the higher your score!
                </p>
              </div>

            </div>

            <p className="mt-8 text-xs text-gray-600">
              Tip: Precision matters more than speed. Good luck!
            </p>

          </section>

        </main>


      )}


      <Footer />
    </div>
  )
}

export default App
