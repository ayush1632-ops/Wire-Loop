
function Footer() {
  return (
    <footer className="w-[90%] mt-16 border-t border-white/10 bg-gray-950/60">
      <div className="max-w-6xl  px-6 py-8">

        <div className="flex flex-col md:flex-row items-center justify-between gap-6">

          {/* Logo */}
          <div className="text-center md:text-left">
            <h2 className="text-2xl font-bold tracking-wider text-white">
              WIRE<span className="text-emerald-400">LOOP</span>
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Test your precision. Challenge your patience.
            </p>
          </div>
          <div>
            
          </div>

          

          {/* Social / Credit */}
          <div className="text-center md:text-right">
            <p className="text-gray-500 text-sm">
              Made by AY
            </p>
            <p className="text-gray-600 text-xs mt-1">
              A little challenge for your steady hands.
            </p>
            <p className="text-gray-600 text-xs mt-1">
              Can you complete every level?
            </p>
          </div>

        </div>

        <div className="border-t border-white/10 mt-7 pt-5 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-600">
          <p>© {new Date().getFullYear()} WireLoop. All rights reserved.</p>
          
        </div>

      </div>
    </footer>
  );
}

export default Footer;
