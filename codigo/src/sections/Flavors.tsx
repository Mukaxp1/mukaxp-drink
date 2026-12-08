import { Button } from '@/components/ui/button'
import { FLAVORS, flavorOf, setState, useStore } from '@/three/store'
import { cn } from '@/lib/utils'

export function Flavors() {
  const id = useStore((s) => s.flavor)
  const f = flavorOf(id)
  return (
    <section id="sabores" aria-labelledby="fl-title" className="relative flex min-h-[100svh] flex-col justify-center py-24">
      <span data-st="flavor" aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px" />
      <div className="wrap grid lg:grid-cols-2 lg:gap-x-6 max-lg:pt-[48svh]">
        <div className="lg:col-start-2">
          <h2 id="fl-title" className="h2 max-w-[11ch]">Quatro sabores, a mesma lata.</h2>
          <p className="lede mt-4 max-w-[40ch] text-graphite">Escolha um sabor e a lata troca de rótulo. Arraste a lata para ver o verso. Todos têm a mesma fórmula e zero açúcar.</p>
          <div role="radiogroup" aria-label="Sabor" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {FLAVORS.map((x) => (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={x.id === id}
                onClick={() => setState({ flavor: x.id })}
                className={cn(
                  'flex min-h-14 items-center gap-3 rounded-2xl border-2 px-3 text-left text-[15px] font-bold transition-[border-color,transform,background-color] duration-200 hover:-translate-y-0.5 cursor-pointer',
                  x.id === id ? 'border-ink bg-cream' : 'border-ink/15 hover:border-ink/40'
                )}
              >
                <span aria-hidden className="size-6 shrink-0 rounded-full shadow-[inset_0_-3px_0_rgba(0,0,0,.25)]" style={{ background: x.base }} />
                {x.name}
              </button>
            ))}
          </div>
          <div className="mt-8 border-t-2 border-ink/15 pt-6" aria-live="polite">
            <p className="h3">{f.name}</p>
            <p className="mt-2 max-w-[44ch] text-[16px] leading-relaxed text-graphite">{f.note}</p>
          </div>
          <Button asChild className="mt-8"><a href="#comprar">Comprar {f.name}</a></Button>
        </div>
      </div>
    </section>
  )
}
