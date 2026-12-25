
import { useContext } from "react";
import { CarrinhoContext } from "../contextos/CarrinhoContext.js";

export default function useCarrinho() {
  const contexto = useContext(CarrinhoContext);

  if (!contexto) {
    throw new Error(
      "useCarrinho deve ser usado dentro de CarrinhoProvider."
    );
  }

  return contexto;
}
