
import { useRef, useState, useEffect } from "react";

function Window({ level, onNextLevel }) {
  const areaRef = useRef(null);
  const pathRef = useRef(null);

  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const lastPositionRef = useRef(null);
  const wirePointsRef = useRef([]);

  const startTimeRef = useRef(0);

  const [loopPos, setLoopPos] = useState(null);
  const [gameStatus, setGameStatus] = useState("ready");
  const [isDragging, setIsDragging] = useState(false);
  const [pathEndpoints, setPathEndpoints] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(0);

  // SCORE: 100 initially, decreases by 1 every second
  const score = Math.max(0, 100 - Math.floor(elapsedMs / 1000));

  // FORMAT TIMER: MM:SS:MS
  const minutes = Math.floor(elapsedMs / 60000);
  const seconds = Math.floor((elapsedMs % 60000) / 1000);
  const milliseconds = Math.floor(elapsedMs % 1000);

  const formattedTime =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}:` +
    `${String(milliseconds).padStart(3, "0")}`;

  // PRECISE TIMER
  useEffect(() => {
    if (gameStatus !== "playing") return;

    let animationId;

    const updateTimer = () => {
      const elapsed = performance.now() - startTimeRef.current;
      setElapsedMs(elapsed);

      animationId = requestAnimationFrame(updateTimer);
    };

    animationId = requestAnimationFrame(updateTimer);

    return () => cancelAnimationFrame(animationId);
  }, [gameStatus]);

  // CACHE POINTS ALONG THE WIRE

  useEffect(() => {
    setPathEndpoints(null);

    const path = pathRef.current;
    if (!path) return;

    const length = path.getTotalLength();

    // Automatically detect actual SVG endpoints
    const start = path.getPointAtLength(0);
    const end = path.getPointAtLength(length);

    setPathEndpoints({
      start: { x: start.x, y: start.y },
      end: { x: end.x, y: end.y }
    });

    // Cache wire points for collision detection
    const points = [];

    for (let i = 0; i <= length; i += 5) {
      points.push(getScreenPoint(i));
    }

    points.push(getScreenPoint(length));

    wirePointsRef.current = points;
  }, [level]);


  // GET A POINT ON THE SVG WIRE IN GAME-AREA COORDINATES
  function getScreenPoint(distance) {
    const path = pathRef.current;
    const svg = path.ownerSVGElement;
    const area = areaRef.current;

    const pathPoint = path.getPointAtLength(distance);
    const point = svg.createSVGPoint();

    point.x = pathPoint.x;
    point.y = pathPoint.y;

    const screenPoint = point.matrixTransform(
      svg.getScreenCTM()
    );

    const rect = area.getBoundingClientRect();

    return {
      x: screenPoint.x - rect.left,
      y: screenPoint.y - rect.top,
    };
  }

  // FIND SHORTEST DISTANCE FROM RING TO WIRE
  function getNearestWireDistance(x, y) {
    let minDistance = Infinity;

    for (const point of wirePointsRef.current) {
      const distance = Math.hypot(
        x - point.x,
        y - point.y
      );

      if (distance < minDistance) {
        minDistance = distance;
      }
    }

    return minDistance;
  }

  // CHECK WHETHER HANDLE IS TOUCHED
  function isHandleTouched(pointer, ring) {
    const dx = Math.abs(pointer.x - ring.x);
    const dy = pointer.y - ring.y;

    return dx <= 25 && dy >= 30 && dy <= 85;
  }

  // FREEZE TIMER AT THE EXACT END TIME
  function finishGame(status) {
    const finalTime = performance.now() - startTimeRef.current;

    setElapsedMs(finalTime);
    setGameStatus(status);
    setIsDragging(false);
    lastPositionRef.current = null;
  }

  // POINTER DOWN
  function handlePointerDown(e) {
    if (gameStatus === "won" || gameStatus === "lost") return;

    const rect = areaRef.current.getBoundingClientRect();

    const pointer = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    // FIRST PICKUP: RING MUST BE AT START
    // FIRST PICKUP: RING MUST BE AT START
    if (gameStatus === "ready") {
      const startPoint = getScreenPoint(0);
      if (!isHandleTouched(pointer, startPoint)) return;

      setLoopPos(startPoint);
      lastPositionRef.current = startPoint;

      dragOffsetRef.current = {
        x: pointer.x - startPoint.x,
        y: pointer.y - startPoint.y,
      };

      // START STOPWATCH
      startTimeRef.current = performance.now();
      setElapsedMs(0);

      setGameStatus("playing");
      setIsDragging(true);

      areaRef.current.setPointerCapture(e.pointerId);
      return;
    }

    // PICK UP HANDLE AGAIN AFTER RELEASING
    if (gameStatus === "playing" && loopPos && !isDragging) {
      if (!isHandleTouched(pointer, loopPos)) return;

      dragOffsetRef.current = {
        x: pointer.x - loopPos.x,
        y: pointer.y - loopPos.y,
      };

      lastPositionRef.current = loopPos;

      setIsDragging(true);
      areaRef.current.setPointerCapture(e.pointerId);
    }
  }

  // POINTER MOVE
  function handlePointerMove(e) {
    if (!isDragging || gameStatus !== "playing") return;

    const rect = areaRef.current.getBoundingClientRect();

    const pointer = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    const current = {
      x: pointer.x - dragOffsetRef.current.x,
      y: pointer.y - dragOffsetRef.current.y,
    };

    const previous = lastPositionRef.current;

    if (!previous) return;

    const distance = Math.hypot(
      current.x - previous.x,
      current.y - previous.y
    );

    // INTERMEDIATE COLLISION CHECKS
    const steps = Math.max(1, Math.ceil(distance / 8));

    for (let i = 1; i <= steps; i++) {
      const x = previous.x + ((current.x - previous.x) * i) / steps;
      const y = previous.y + ((current.y - previous.y) * i) / steps;

      if (getNearestWireDistance(x, y) > 11) {
        setLoopPos({ x, y });
        finishGame("lost");
        return;
      }
    }

    // UPDATE POSITION
    lastPositionRef.current = current;
    setLoopPos(current);

    // CHECK FINISH
    const finishPoint = getScreenPoint(
      pathRef.current.getTotalLength()
    );

    const finishDistance = Math.hypot(
      current.x - finishPoint.x,
      current.y - finishPoint.y
    );

    if (finishDistance < 22) {
      finishGame("won");
    }
  }

  // POINTER UP
  function handlePointerUp() {
    setIsDragging(false);
    lastPositionRef.current = null;
  }

  // RETRY / RESTART
  function handleRetry() {
    setLoopPos(null);
    setGameStatus("ready");
    setIsDragging(false);
    lastPositionRef.current = null;

    startTimeRef.current = 0;
    setElapsedMs(0);
  }

  return (
    <div className="flex mt-25 rounded-3xl p-1 border-3 border-amber-500 justify-center w-[90%] h-auto bg-green-500">

      <div className="w-full min-h-75 rounded-3xl border border-white/10 bg-[#101923] p-6 md:p-8 shadow-2xl">

        {/* GAME HEADER */}
        <div className="flex items-center justify-between mb-8">

          <div>
            <p className="text-emerald-400 text-xs tracking-[3px] font-bold">
              CURRENT CHALLENGE {level.difficulty}
            </p>

            <h2 className="text-white text-2xl font-bold mt-1">
              {level.name} {level.difficulty}
            </h2>
          </div>

          <div className="flex gap-6 items-center">

            {/* TIMER */}
            <div className="text-center">
              <p className="text-gray-500 text-xs">TIME</p>

              <p className="text-white text-xl font-mono font-bold tabular-nums">
                {formattedTime}
              </p>
            </div>

            {/* SCORE */}
            <div className="text-center">
              <p className="text-gray-500 text-xs">SCORE</p>

              <p className="text-emerald-400 text-xl font-bold tabular-nums">
                {String(score).padStart(3, "0")}
              </p>
            </div>

          </div>
        </div>

        {/* WIRE GAME AREA */}
        <div
          ref={areaRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full h-87.5 rounded-2xl border border-white/10 bg-[#080F17] overflow-hidden touch-none select-none"
        >

          {/* GRID BACKGROUND */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(#38e6c0 1px, transparent 1px),
                linear-gradient(90deg, #38e6c0 1px, transparent 1px)
              `,
              backgroundSize: "40px 40px",
            }}
          />

          {/* SVG WIRE */}
          <svg
            viewBox="0 0 1200 450"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >

            {/* WIRE GLOW */}
            <path
              d={level.path}
              fill="none"
              stroke="#38e6c0"
              strokeWidth="16"
              strokeLinecap="round"
              opacity="0.12"
            />

            {/* MAIN WIRE */}
            <path
              ref={pathRef}
              d={level.path}
              fill="none"
              stroke="#38e6c0"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* START POINT */}
            {pathEndpoints && (
              <circle
                cx={pathEndpoints.start.x}
                cy={pathEndpoints.start.y}
                r="13"
                fill="#38e6c0"
              />
            )}

            {/* FINISH POINT */}
            {pathEndpoints && (
              <circle
                cx={pathEndpoints.end.x}
                cy={pathEndpoints.end.y}
                r="13"
                fill="#facc15"
              />
            )}

          </svg>

          {/* METAL LOOP AND HANDLE */}
          <svg
            width="80"
            height="100"
            viewBox="0 0 80 100"
            className="absolute z-10 pointer-events-none overflow-visible"
            style={{
              left: loopPos
                ? `${loopPos.x - 40}px`
                : pathEndpoints
                  ? `calc(${(pathEndpoints.start.x / 1200) * 100}% - 40px)`
                  : "-100px",

              top: loopPos
                ? `${loopPos.y - 25}px`
                : pathEndpoints
                  ? `calc(${(pathEndpoints.start.y / 450) * 100}% - 25px)`
                  : "-100px",
            }}
          >

            {/* METAL RING */}
            <circle
              cx="40"
              cy="25"
              r="17"
              fill="none"
              stroke="#9ca3af"
              strokeWidth="6"
            />

            {/* METALLIC HIGHLIGHT */}
            <path
              d="M 29 12 A 17 17 0 0 1 52 13"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* CONNECTOR */}
            <path
              d="M 40 42 L 40 58"
              stroke="#9ca3af"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* INSULATED HANDLE */}
            <rect
              x="31"
              y="55"
              width="18"
              height="40"
              rx="7"
              fill="#374151"
              stroke="#9ca3af"
              strokeWidth="2"
            />

            {/* HANDLE GRIP */}
            <path
              d="M 34 65 H 46 M 34 73 H 46 M 34 81 H 46"
              stroke="#6b7280"
              strokeWidth="2"
              strokeLinecap="round"
            />

          </svg>


          {/* START LABEL */}
          {pathEndpoints && (
            <div
              className="absolute text-emerald-400 text-xs font-bold pointer-events-none"
              style={{
                left: `${(pathEndpoints.start.x / 1200) * 100}%`,
                top: `${(pathEndpoints.start.y / 450) * 100}%`,
                transform: "translate(-50%, 14px)",
              }}
            >
              START
            </div>
          )}

          {/* FINISH LABEL */}
          {pathEndpoints && (
            <div
              className="absolute text-yellow-400 text-xs font-bold pointer-events-none"
              style={{
                left: `${(pathEndpoints.end.x / 1200) * 100}%`,
                top: `${(pathEndpoints.end.y / 450) * 100}%`,
                transform: "translate(-50%, -140%)",
              }}
            >
              FINISH
            </div>
          )}

          {/* GAME MESSAGE */}
          {gameStatus !== "playing" && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">

              {/* READY MESSAGE */}
              {gameStatus === "ready" && (
                <div className="bg-black/70 backdrop-blur-sm rounded-xl px-6 py-4 text-center">
                  <p className="text-white font-bold">
                    Grab the handle to start!
                  </p>
                </div>
              )}

              {/* WIN MESSAGE */}
              {gameStatus === "won" && (
                <div className="w-auto flex items-center justify-center bg-black/80 pointer-events-auto">
                  <div className="w-auto h-auto rounded-2xl border border-cyan-400/30 bg-gray-900 p-8 text-center shadow-2xl">

                    <h2 className="mb-2 text-3xl font-bold text-emerald-400">
                      LEVEL COMPLETED!
                    </h2>

                    <p className="mb-6 text-gray-400">
                      Great job! You completed this level.
                    </p>

                    {/* RESULTS */}
                    <div className="mb-3 grid grid-cols-2 gap-2">

                      <div className="rounded-xl bg-gray-800 p-4">
                        <p className="text-xs text-gray-400">TIME TAKEN</p>

                        <p className="mt-2 text-xl md:text-2xl font-mono font-bold text-white tabular-nums">
                          {formattedTime}
                        </p>
                      </div>

                      <div className="rounded-xl bg-gray-800 p-4">
                        <p className="text-xs text-gray-400">FINAL SCORE</p>

                        <p className="mt-2 text-2xl font-bold text-cyan-400">
                          {score}
                        </p>
                      </div>

                    </div>

                    <button
                      onClick={onNextLevel}
                      className="w-full rounded-xl bg-cyan-400 px-6 py-3 font-bold text-gray-950 transition hover:bg-cyan-300"
                    >
                      NEXT LEVEL →
                    </button>

                  </div>
                </div>
              )}

              {/* LOSS MESSAGE */}
              {gameStatus === "lost" && (
                <div className="w-auto flex flex-col items-center justify-center gap-5 bg-black/80 rounded-xl p-8 pointer-events-auto">

                  <h2 className="text-3xl font-bold text-red-400">
                    GAME OVER!
                  </h2>

                  <p className="text-gray-400 text-sm">
                    Time: {formattedTime}
                  </p>

                  <button
                    onClick={handleRetry}
                    className="rounded-lg bg-cyan-400 px-6 py-3 text-sm font-bold text-gray-950 hover:bg-cyan-500"
                  >
                    RETRY
                  </button>

                </div>
              )}

            </div>
          )}

        </div>

        {/* BOTTOM INSTRUCTIONS */}
        <div className=" flex flex-wrap justify-between items-center gap-3 mt-6">

          <p className="text-gray-500 text-xs tracking-wider">
            FOLLOW THE WIRE • AVOID CONTACT
          </p>

          <div className="flex items-center gap-3">

            <p className="text-emerald-400 text-xs font-bold">
              {gameStatus === "ready" && "READY TO PLAY"}
              {gameStatus === "playing" && "GAME IN PROGRESS"}
              {gameStatus === "won" && "SUCCESS"}
              {gameStatus === "lost" && "GAME OVER"}
            </p>

            <button
              onClick={handleRetry}
              className="rounded-lg bg-cyan-400 px-4 py-2 text-sm font-bold text-gray-950 hover:bg-cyan-300"
            >
              RESTART
            </button>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Window;
