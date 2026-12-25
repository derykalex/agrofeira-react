
/* ==========================================
   AGROFEIRA REACT
   HOOK PERSONALIZADO DO PRODUTOR
   ETAPA 12.3
   Arquivo: src/hooks/useProdutor.js
   ========================================== */

import { useContext } from "react";

import {
  ProdutorContext,
} from "../contextos/ProdutorContext.js";

export default function useProdutor() {

  const contexto = useContext(ProdutorContext);

  if (!contexto) {
    throw new Error(
      "useProdutor deve ser utilizado dentro de ProdutorProvider."
    );
  }

  return contexto;
}

/* ==========================================
   FIM DO HOOK DO PRODUTOR
   ========================================== */
