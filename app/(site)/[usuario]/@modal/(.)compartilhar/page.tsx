import { Suspense } from 'react';
import { CompartilharCarregando, CompartilharConteudo, Modal } from '@/components/Compartilhar';

// Intercepting route: navegando dentro do app, /[usuario]/compartilhar abre como modal
// por cima da tela atual, em vez de trocar de página.
export default function CompartilharModal({ params }: PageProps<'/[usuario]/compartilhar'>) {
  return (
    <Modal>
      <Suspense fallback={<CompartilharCarregando />}>
        <CompartilharConteudo params={params} modal />
      </Suspense>
    </Modal>
  );
}
