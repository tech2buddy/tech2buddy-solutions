// Device mockups with a stylised UI inside, used until real project screenshots exist.
import Image from "next/image";

function FakeUI({ accent, compact = false }: { accent: string; compact?: boolean }) {
  return (
    <div className="flex h-full flex-col gap-[6%] bg-white p-[6%]">
      <div className="flex items-center justify-between">
        <div className="h-[9px] w-[22%] rounded-full" style={{ background: accent }} />
        {!compact && (
          <div className="flex gap-1.5">
            {[0, 1, 2].map((k) => (
              <div key={k} className="h-[6px] w-6 rounded-full bg-black/10" />
            ))}
          </div>
        )}
      </div>
      <div className="rounded-xl p-[6%]" style={{ background: `${accent}14` }}>
        <div className="h-[10px] w-[60%] rounded-full bg-black/80" />
        <div className="mt-2 h-[7px] w-[80%] rounded-full bg-black/15" />
        <div className="mt-1.5 h-[7px] w-[55%] rounded-full bg-black/15" />
        <div className="mt-3 h-[14px] w-[30%] rounded-full" style={{ background: accent }} />
      </div>
      <div className={`grid flex-1 gap-[5%] ${compact ? "grid-cols-1" : "grid-cols-3"}`}>
        {(compact ? [0, 1] : [0, 1, 2]).map((k) => (
          <div key={k} className="flex flex-col justify-end rounded-xl bg-[#f5f5f7] p-[8%]">
            <div className="h-[7px] w-[70%] rounded-full bg-black/20" />
            <div className="mt-1.5 h-[10px] w-[40%] rounded-full" style={{ background: k === 0 ? accent : "rgba(0,0,0,.6)" }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Browser({ accent, image, className = "" }: { accent: string; image?: string; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-xl bg-white shadow-[0_30px_60px_-25px_rgba(0,0,0,0.35)] ring-1 ring-black/10 ${className}`}>
      <div className="flex h-7 items-center gap-1.5 border-b border-black/5 bg-[#f5f5f7] px-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 h-3.5 flex-1 rounded-md bg-white" />
      </div>
      <div className="relative aspect-[16/10]">
        {image ? <Image src={image} alt="" fill sizes="(min-width:1024px) 640px, 100vw" className="object-cover object-top" /> : <FakeUI accent={accent} />}
      </div>
    </div>
  );
}

export function Phone({ accent, className = "" }: { accent: string; className?: string }) {
  return (
    <div className={`rounded-[2.2rem] bg-[#1d1d1f] p-[6px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] ${className}`}>
      <div className="relative aspect-[9/19] overflow-hidden rounded-[1.8rem]">
        <div className="absolute left-1/2 top-2 z-10 h-4 w-[34%] -translate-x-1/2 rounded-full bg-[#1d1d1f]" />
        <div className="h-full pt-7">
          <FakeUI accent={accent} compact />
        </div>
      </div>
    </div>
  );
}
