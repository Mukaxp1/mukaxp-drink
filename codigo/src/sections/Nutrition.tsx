const ROWS: [string, string][] = [
  ['Valor energético', '12 kcal'],
  ['Carboidratos', '2,8 g'],
  ['Açúcares totais', '0 g'],
  ['Proteínas', '0 g'],
  ['Gorduras totais', '0 g'],
  ['Sódio', '190 mg'],
  ['Cafeína', '160 mg'],
  ['Taurina', '1000 mg'],
  ['Niacina (B3)', '16 mg'],
  ['Vitamina B6', '1,4 mg'],
  ['Vitamina B12', '2,4 µg'],
]

export function Nutrition() {
  return (
    <section id="ficha" aria-labelledby="nt-title" className="on-night relative flex min-h-[100svh] flex-col justify-center py-24 text-cream">
      <span data-st="away" aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px" />
      <div className="wrap grid gap-y-10 lg:grid-cols-2 lg:gap-x-6 lg:items-start">
        <div>
          <h2 id="nt-title" className="h2 max-w-[10ch]">Tabela nutricional.</h2>
          <p className="lede mt-5 max-w-[40ch] text-fog">Valores para uma lata de 473 ml. A fórmula é igual nos quatro sabores.</p>
          <p className="mt-6 max-w-[44ch] text-[15px] leading-relaxed text-fog">
            Para adultos saudáveis, a referência geral é de até 400 mg de cafeína por dia, somando café, chá e energético. Não misture com bebida alcoólica.
          </p>
        </div>
        <table className="w-full border-t-2 border-cream/15 text-[16px]">
          <caption className="sr-only">Informação nutricional por lata de 473 ml</caption>
          <tbody>
            {ROWS.map(([k, v]) => (
              <tr key={k} className="border-b-2 border-cream/15">
                <th scope="row" className="py-3 text-left font-semibold">{k}</th>
                <td className="py-3 text-right font-extrabold tnum">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
