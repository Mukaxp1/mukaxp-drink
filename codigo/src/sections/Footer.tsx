import { Mark } from './Mark'

export function Footer() {
  return (
    <footer className="on-night relative z-10 bg-night pb-12 pt-20 text-cream">
      <div className="wrap">
        <p className="h1">Bebe gelado.</p>
        <div className="mt-14 grid gap-6 border-t-2 border-cream/15 pt-8 text-[15px] md:grid-cols-3">
          <div>
            <Mark size={24} />
            <p className="mt-3 text-fog">Entrega na Grande São Paulo</p>
          </div>
          <div>
            <p className="font-extrabold">Pedidos</p>
            <p className="mt-1 text-fog">Pelo WhatsApp, direto deste site</p>
          </div>
          <nav aria-label="Rodapé" className="flex flex-col">
            <a className="draw self-start py-2.5 text-fog" href="#sabores">Sabores</a>
            <a className="draw self-start py-2.5 text-fog" href="#ficha">Tabela nutricional</a>
            <a className="draw self-start py-2.5 text-fog" href="#comprar">Comprar</a>
          </nav>
        </div>
        <p className="mt-12 text-sm text-fog/80">MukaXP Drink é uma marca fictícia, criada como conceito de site por MukaDev. A lata é renderizada em 3D no seu navegador.</p>
      </div>
    </footer>
  )
}
