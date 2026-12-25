import { useContext } from "react";
import { TemaContext } from "../contextos/TemaContext.js";
export default function useTema() {
  return useContext(TemaContext);
}
