import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'

const QA = [
  ['Quantas latas posso tomar por dia?', 'Para adultos saudáveis, a referência geral é de até 400 mg de cafeína por dia, somando tudo. Isso dá duas latas, no máximo, sem tomar café no mesmo dia. Se você tem alguma condição de saúde, pergunte ao seu médico.'],
  ['Pode misturar com bebida alcoólica?', 'Não recomendamos. A cafeína disfarça o efeito do álcool, e você acaba bebendo mais do que percebe.'],
  ['Zero açúcar mesmo?', 'Sim. O sabor doce vem de sucralose e acessulfame de potássio. A lata tem 2,8 g de carboidratos e 12 kcal.'],
  ['Precisa estar gelado?', 'Não é obrigatório, mas fica bem melhor entre 2 °C e 6 °C. Depois de aberta, a lata perde o gás em poucas horas.'],
  ['Como funciona a entrega?', 'Você escolhe o pack aqui, o pedido abre no WhatsApp e a gente responde com o valor do frete e o horário. Entregamos na Grande São Paulo.'],
]

export function Faq() {
  return (
    <section id="perguntas" aria-labelledby="fq-title" className="relative flex min-h-[100svh] flex-col justify-center py-24">
      <span data-st="away" aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-px" />
      <div className="wrap grid gap-y-10 lg:grid-cols-2 lg:gap-x-6 lg:items-start">
        <div>
          <h2 id="fq-title" className="h2 max-w-[10ch]">Antes de abrir.</h2>
          <Button asChild className="mt-8"><a href="#comprar">Comprar agora</a></Button>
        </div>
        <Accordion type="single" collapsible defaultValue="q0" className="border-t-2 border-ink/20">
          {QA.map(([q, a], i) => (
            <AccordionItem key={q} value={`q${i}`}>
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionContent>{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
