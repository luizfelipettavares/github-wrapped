import 'server-only';
import { createClient } from '@supabase/supabase-js';

// Cliente do Supabase só para o servidor, com a chave secreta.
// Não usa cookies, então pode ser chamado dentro de funções com 'use cache'.

export function supabaseServidor() {
  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_SECRET_KEY;

  if (!url || !chave) {
    throw new Error('Defina SUPABASE_URL e SUPABASE_SECRET_KEY no .env.local (veja .env.example).');
  }

  return createClient(url, chave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
