import { useEffect, useState } from "react";
import { TemaContext } from "./TemaContext.js";

const CHAVE = "agrofeira-tema";

function temaInicial() {
  try {
    const valor = localStorage.getItem(CHAVE);
    if (valor === "claro" || valor === "escuro") return valor;
  } catch { /* armazenamento indisponível: segue o sistema */ }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
}

export default function TemaProvider({ children }) {
  const [tema, setTema] = useState(temaInicial);
  // Sincroniza o tema com o armazenamento persistente do navegador.
  useEffect(() => {
    try { localStorage.setItem(CHAVE, tema); } catch { /* tema permanece na sessão */ }
  }, [tema]);
  return <TemaContext.Provider value={{ tema, alternarTema: () => setTema(t => t === "escuro" ? "claro" : "escuro") }}>
    {children}
  </TemaContext.Provider>;
}
