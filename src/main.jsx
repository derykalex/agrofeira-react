
/* ==========================================
   AGROFEIRA REACT
   ARQUIVO PRINCIPAL DA APLICACAO
   ETAPA 12.13
   Arquivo: src/main.jsx
   ========================================== */

import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import { BrowserRouter } from "react-router";

/* ==========================================
   FOLHAS DE ESTILO
   ========================================== */

import "./camadas.css";
import "./reset.css";
import "./tokens.css";
import "./index.css";
import "./filtros.css";
import "./carrinho.css";
import "./entrega.css";
import "./pedidos.css";
import "./cliente.css";
import "./produtor.css";

/* ==========================================
   APLICACAO PRINCIPAL
   ========================================== */

import App from "./App.jsx";
import TemaProvider from "./contextos/TemaProvider.jsx";

/* ==========================================
   GERENCIADORES DE CONTEXTO
   ========================================== */

import CarrinhoProvider from "./contextos/CarrinhoProvider.jsx";

import ClienteProvider from "./contextos/ClienteProvider.jsx";

import ProdutorProvider from "./contextos/ProdutorProvider.jsx";

/* ==========================================
   INICIALIZACAO DO AGROFEIRA
   ========================================== */

createRoot(
  document.getElementById("root")
).render(

  <StrictMode>

    <BrowserRouter
      basename={import.meta.env.BASE_URL}
    >

      <ClienteProvider>

        <ProdutorProvider>

          <CarrinhoProvider>

            <TemaProvider><App /></TemaProvider>

          </CarrinhoProvider>

        </ProdutorProvider>

      </ClienteProvider>

    </BrowserRouter>

  </StrictMode>

);

/* ==========================================
   FIM DO ARQUIVO PRINCIPAL
   AGROFEIRA REACT - ETAPA 12.13
   ========================================== */
