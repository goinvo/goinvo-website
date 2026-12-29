/**
 * The live tool, loaded in the page (lazily, as the reader nears it). On small screens the tool is
 * too dense to use inside a frame, so phones get a cover that opens it in its own tab instead.
 */
export function SubplotEmbed({ url, poster }: { url: string; poster: string }) {
  return (
    <>
      {/* Phones: open the tool in a tab of its own. */}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open Subplot in a new tab"
        className="no-underline w-full h-[520px] flex md:hidden flex-col items-center justify-center rounded-xl border border-white/15 bg-black/30"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={poster} alt="" className="sp-invert w-[70%] aspect-square" />
        <span className="sp-btn mt-8">Open Subplot</span>
        <span className="mt-3 text-[13px] text-[#9a9da1]">Runs in your browser. Nothing is uploaded.</span>
      </a>
      {/* Larger screens: the tool itself, set on the page like an object: soft corners, a hairline and a faint glow. */}
      <div className="hidden md:block h-[760px] rounded-xl overflow-hidden border border-white/15 bg-[#0b0c0d] shadow-[0_0_80px_rgba(255,255,255,0.06),0_40px_80px_-30px_rgba(0,0,0,0.9)]">
        <iframe
          src={url}
          title="Subplot, live"
          loading="lazy"
          allow="clipboard-write"
          className="block w-full h-full border-0"
        />
      </div>
    </>
  )
}
