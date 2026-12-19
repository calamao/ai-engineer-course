/**
 * El contrato del buscador, el mismo en la versión OpenAI y en la versión LangChain:
 * `search(pregunta, k)` devuelve los k chunks más parecidos con su similitud coseno
 * (de -1 a 1, más es mejor), venga de donde venga.
 */

export type Chunk = {
  id: string;
  titulo: string;
  fuente: string;
  fecha: string;
  texto: string;
  similitud: number;
};

export type SearchContext = {
  /** Devuelve documentos con una fecha estrictamente posterior a esta fecha ISO. */
  date?: { gt: string };
};

export type Search = (
  pregunta: string,
  k: number,
  context?: SearchContext,
) => Promise<Chunk[]>;
