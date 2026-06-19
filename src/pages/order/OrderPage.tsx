import { Button } from '@/components/ui/button';

export function OrderPage() {
  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Escala de Ordem</h1>
        <p className="text-muted-foreground">
          Configure a sequência de atividades para gerar a escala de ordem.
        </p>
      </div>
      <Button type="button">Gerar escala</Button>
    </section>
  );
}
