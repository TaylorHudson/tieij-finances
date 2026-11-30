import { BatteryFull, Signal, Wifi } from 'lucide-react'

export function StatusBar({ claro = false, compacta = false }: { claro?: boolean; compacta?: boolean }) {
  return (
    <div
      className={`flex h-[46px] shrink-0 items-center justify-between px-5 font-semibold ${compacta ? 'text-[12px]' : 'text-[13px]'} ${claro ? 'text-white' : 'text-ink'}`}
    >
      <span>9:41</span>
      <span className="flex items-center gap-[6px]" aria-hidden>
        <Signal className="size-[15px]" />
        <Wifi className="size-[15px]" />
        <BatteryFull className="size-[15px]" />
      </span>
    </div>
  )
}
