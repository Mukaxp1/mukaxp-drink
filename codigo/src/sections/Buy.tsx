import { Button } from '@/components/ui/button'
import { FLAVORS, flavorOf, setState, useStore } from '@/three/store'
import { cn } from '@/lib/utils'

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const PACKS = [
  { id: 'lata', name: 'Lata avulsa', cans: 1, price: 9.9 },
  { id: 'pack', name: 'Pack com 6', cans: 6, price: 54.9 },
  { id: 'caixa', name: 'Caixa com 12', cans: 12, price: 99.9 },
]

export function Buy() {
  const id = useStore((s) => s.flavor)
  const f = flavorOf(id)
  const order = (p: (typeof PACKS)[number]) => {
    const text = `Olá, MukaXP Drink! Quero ${p.name.toLowerCase()} de ${f.name} (${brl(p.price)}).`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }
  return (
    <section id="comprar" aria-labelledby="by-title" className="relative flex min-h-[100svh] flex-col justify-center py-24">
      <span data-st="away" aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px" />
      <div className="wrap">
        <div className="grid gap-y-4 lg:grid-cols-2 lg:gap-x-6 lg:items-end">
          <h2 id="by-title" className="h2 max-w-[11ch]">Peça gelado pelo WhatsApp.</h2>
          <div>
            <p className="lede max-w-[42ch] text-graphite">Escolha o sabor e o tamanho. O pedido chega pronto no WhatsApp, e a entrega é na Grande São Paulo.</p>
            <div role="radiogroup" aria-label="Sabor do pedido" className="mt-5 flex flex-wrap gap-2">
              {FLAVORS.map((x) => (
                <button key={x.id} type="button" role="radio" aria-checked={x.id === id} onClick={() => setState({ flavor: x.id })}
                  className={cn('flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-[15px] font-bold transition-colors cursor-pointer', x.id === id ? 'border-ink bg-cream' : 'border-ink/15 hover:border-ink/40')}>
                  <span aria-hidden className="size-3.5 rounded-full" style={{ background: x.base }} />{x.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PACKS.map((p) => (
            <article key={p.id} className={cn('flex flex-col rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-0.5', p.id === 'pack' ? 'bg-ink text-cream' : 'bg-cream')}>
              <h3 className="h3">{p.name}</h3>
              <p className={cn('mt-1 text-[15px]', p.id === 'pack' ? 'text-fog' : 'text-graphite')}>
                {p.cans > 1 ? `${brl(p.price / p.cans)} a lata` : '473 ml, gelada'}
              </p>
              <p className="mt-8 text-4xl font-black tnum" data-assumed>{brl(p.price)}</p>
              <Button className={cn('mt-6 w-full', p.id === 'pack' && 'bg-cream text-ink hover:bg-white')} onClick={() => order(p)}>
                Pedir {f.name} no WhatsApp
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
