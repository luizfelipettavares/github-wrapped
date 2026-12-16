import type { ReactNode } from 'react';
import { Player } from '@/components/Player';

// Layout do player. Fica no route group (stories), um nível acima de [tela]:
// ao trocar de tela só o segmento [tela] muda, então este layout e a barra de progresso não remontam.
export default function StoriesLayout({ children }: { children: ReactNode }) {
  return <Player>{children}</Player>;
}
