import { Button } from '@/components/ui/button'

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col">
      <span data-st="hero" className="pointer-events-none absolute inset-x-0 top-1/2 h-px" aria-hidden />
      <div className="wrap relative z-10 grid flex-1 content-center gap-y-8 pt-24 pb-16 lg:grid-cols-2 lg:gap-x-6 max-lg:content-end max-lg:pt-[50svh] max-lg:pb-10">
        <div>
          <h1 id="hero-title" className="h1 animate-enter" style={{ animationDelay: '150ms' }}>
            Energético zero açúcar, para beber gelado.
          </h1>
          <p className="lede mt-6 max-w-[44ch] text-graphite animate-enter" style={{ animationDelay: '320ms' }}>
            Cada lata de 473 ml do MukaXP Drink tem 160 mg de cafeína, taurina e vitaminas do complexo B. São quatro sabores, todos com 12 kcal.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 animate-enter" style={{ animationDelay: '480ms' }}>
            <Button asChild><a href="#comprar">Comprar agora</a></Button>
            <Button asChild variant="outline"><a href="#sabores">Ver os sabores</a></Button>
          </div>
          <p className="mt-8 text-[15px] font-semibold animate-enter" style={{ animationDelay: '620ms' }}>
            Lata a partir de <span data-assumed>R$ 9,90</span>. Pack com 6 sai a <span data-assumed>R$ 9,15</span> a lata.
          </p>
        </div>
      </div>
    </section>
  )
}
