
/* ==========================================
   AGROFEIRA REACT
   HOOK PERSONALIZADO DO CLIENTE
   ETAPA 11.3
   Arquivo: src/hooks/useCliente.js
   ========================================== */

import { useContext } from "react";

import {
  ClienteContext,
} from "../contextos/ClienteContext.js";

/* ==========================================
   1. HOOK PERSONALIZADO
   ========================================== */

export default function useCliente() {

  const contexto = useContext(
    ClienteContext
  );

  /* VERIFICAR DISPONIBILIDADE DO CONTEXTO */

  if (!contexto) {

    throw new Error(
      "useCliente deve ser utilizado dentro de ClienteProvider."
    );

  }

  /* RETORNAR DADOS E FUNCOES */

  return contexto;

}

/* ==========================================
   FIM DO ARQUIVO USECLIENTE.JS
   AGROFEIRA - ETAPA 11.3
   ========================================== */
