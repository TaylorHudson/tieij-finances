export function ProgressBar({
  valor,
  total,
  claro = false,
}: {
  valor: number
  total: number
  claro?: boolean
}) {
  const percentual = total > 0 ? Math.min(100, Math.round((valor / total) * 100)) : 0
  return (
    <div
      className={`h-[6px] w-full overflow-hidden rounded-full ${claro ? 'bg-white/[0.18]' : 'bg-app'}`}
      role="progressbar"
      aria-valuenow={percentual}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all ${claro ? 'bg-white' : 'gradiente-principal'}`}
        style={{ width: `${percentual}%` }}
      />
    </div>
  )
}
