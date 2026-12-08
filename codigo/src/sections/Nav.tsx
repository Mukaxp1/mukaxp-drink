import { Button } from '@/components/ui/button'
import { Mark } from './Mark'

export function Nav() {
  return (
    <header className="wrap absolute inset-x-0 top-0 z-20 flex h-20 items-center justify-between gap-6">
      <a href="#top" aria-label="MukaXP Drink, início" className="flex min-h-11 items-center"><Mark /></a>
      <nav aria-label="Principal" className="hidden items-center gap-8 text-[15px] font-semibold lg:flex">
        <a className="draw py-3" href="#dentro">O que tem dentro</a>
        <a className="draw py-3" href="#sabores">Sabores</a>
        <a className="draw py-3" href="#ficha">Tabela nutricional</a>
        <a className="draw py-3" href="#comprar">Comprar</a>
      </nav>
      <Button asChild size="sm"><a href="#comprar">Comprar agora</a></Button>
    </header>
  )
}
