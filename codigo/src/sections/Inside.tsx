const ITEMS = [
  ['Cafeína, 160 mg', 'Mais ou menos o mesmo que dois cafés coados. Começa a fazer efeito entre 15 e 30 minutos depois do primeiro gole.'],
  ['Taurina, 1000 mg', 'Um aminoácido que já existe no corpo e aparece em quase todo energético.'],
  ['Vitaminas B3, B6 e B12', 'Ajudam o corpo a transformar o que você come em energia.'],
  ['Zero açúcar', 'Adoçado com sucralose e acessulfame de potássio. A lata inteira tem 12 kcal.'],
  ['Gás na medida', 'Carbonatação média, para dar para beber rápido sem estufar.'],
]

export function Inside() {
  return (
    <section id="dentro" aria-labelledby="in-title" className="relative min-h-[200svh]">
      <span data-st="open" aria-hidden className="pointer-events-none absolute inset-x-0 top-[25%] h-px" />
      <span data-st="open" aria-hidden className="pointer-events-none absolute inset-x-0 top-[75%] h-px" />
      <div className="wrap grid min-h-[200svh] lg:grid-cols-2 lg:gap-x-6">
        <div className="py-24 max-lg:pt-[52svh] lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center">
          <h2 id="in-title" className="h2 max-w-[12ch]">O que tem dentro da lata.</h2>
          <ul className="mt-8 border-t-2 border-ink/15">
            {ITEMS.map(([name, text]) => (
              <li key={name} className="grid gap-1 border-b-2 border-ink/15 py-3.5 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:gap-6">
                <h3 className="text-[16px] font-extrabold">{name}</h3>
                <p className="text-[15px] leading-relaxed text-graphite">{text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-graphite">Não recomendado para crianças, gestantes, nutrizes e pessoas sensíveis à cafeína.</p>
        </div>
      </div>
    </section>
  )
}
