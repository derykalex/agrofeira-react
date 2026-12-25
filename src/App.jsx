
/* ==========================================
   AGROFEIRA REACT
   SISTEMA CENTRAL DE ROTAS
   ETAPA 12.14
   Arquivo: src/App.jsx
   ========================================== */

import {
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
} from "react-router";

/* COMPONENTES PRINCIPAIS */

import Layout from "./componentes/Layout.jsx";

/* HOOKS DE AUTENTICACAO */

import useCliente from "./hooks/useCliente.js";
import useProdutor from "./hooks/useProdutor.js";

/* PAGINAS PUBLICAS */

import Inicio from "./paginas/Inicio.jsx";
import Catalogo from "./paginas/Catalogo.jsx";
import Produto from "./paginas/Produto.jsx";
import Produtor from "./paginas/Produtor.jsx";

/* COMPRAS E PEDIDOS */

import Carrinho from "./paginas/Carrinho.jsx";
import Checkout from "./paginas/Checkout.jsx";
import Pedidos from "./paginas/Pedidos.jsx";
import Pedido from "./paginas/Pedido.jsx";

/* AREA DO CLIENTE */

import Login from "./paginas/Login.jsx";
import Cadastro from "./paginas/Cadastro.jsx";
import Perfil from "./paginas/Perfil.jsx";
import Enderecos from "./paginas/Enderecos.jsx";
import Favoritos from "./paginas/Favoritos.jsx";

/* AREA DO PRODUTOR RURAL */

import LoginProdutor from "./paginas/LoginProdutor.jsx";
import CadastroProdutor from "./paginas/CadastroProdutor.jsx";
import PainelProdutor from "./paginas/PainelProdutor.jsx";
import ProdutosProdutor from "./paginas/ProdutosProdutor.jsx";
import FormularioProduto from "./paginas/FormularioProduto.jsx";
import EstoqueProdutor from "./paginas/EstoqueProdutor.jsx";
import PedidosProdutor from "./paginas/PedidosProdutor.jsx";
import PerfilProdutor from "./paginas/PerfilProdutor.jsx";

/* ==========================================
   PROTECAO DAS ROTAS DO CLIENTE
   ========================================== */

function RotaProtegida({ children }) {

  const { autenticado } = useCliente();

  const localizacao = useLocation();

  if (!autenticado) {

    return (
      <Navigate
        to="/login"
        state={{
          destino: localizacao.pathname,
        }}
        replace
      />
    );
  }

  return children;
}

/* ==========================================
   PROTECAO DAS ROTAS DO PRODUTOR
   ========================================== */

function RotaProdutorProtegida({ children }) {

  const {
    autenticado,
    produtor,
  } = useProdutor();

  if (
    !autenticado ||
    !produtor ||
    produtor.ativo === false
  ) {

    return (
      <Navigate
        to="/login-produtor"
        replace
      />
    );
  }

  return children;
}

/* ==========================================
   PAGINA DE ERRO 404
   ========================================== */

function PaginaNaoEncontrada() {

  return (

    <section className="pagina-cliente">

      <section className="perfil-estado-vazio">

        <span aria-hidden="true">
          🌱
        </span>

        <h1>404</h1>

        <h2>Página não encontrada</h2>

        <p>
          O endereço solicitado não existe
          ou não está mais disponível.
        </p>

        <Link
          to="/"
          className="cliente-botao-primario"
        >
          🏠 Voltar para o início
        </Link>

        <Link
          to="/catalogo"
          className="cliente-botao-secundario"
        >
          Explorar catálogo
        </Link>

        <Link
          to="/login-produtor"
          className="cliente-botao-secundario"
        >
          👨‍🌾 Área do produtor
        </Link>

      </section>

    </section>
  );
}

/* ==========================================
   APLICACAO PRINCIPAL
   ========================================== */

export default function App() {

  return (

    <Routes>

      <Route path="/" element={<Layout />}>

        {/* ==================================
            PAGINAS PUBLICAS
            ================================== */}

        <Route
          index
          element={<Inicio />}
        />

        <Route
          path="catalogo"
          element={<Catalogo />}
        />

        <Route
          path="produto/:id"
          element={<Produto />}
        />

        <Route
          path="produtor/:id"
          element={<Produtor />}
        />

        {/* ==================================
            CARRINHO E CHECKOUT
            ================================== */}

        <Route
          path="carrinho"
          element={<Carrinho />}
        />

        <Route
          path="checkout"
          element={<Checkout />}
        />

        <Route
          path="pedidos"
          element={<Pedidos />}
        />

        <Route
          path="pedido/:numero"
          element={<Pedido />}
        />

        {/* ==================================
            ACESSO DO CLIENTE
            ================================== */}

        <Route
          path="login"
          element={<Login />}
        />

        <Route
          path="cadastro"
          element={<Cadastro />}
        />

        {/* ==================================
            AREA PROTEGIDA DO CLIENTE
            ================================== */}

        <Route
          path="perfil"
          element={
            <RotaProtegida>
              <Perfil />
            </RotaProtegida>
          }
        />

        <Route
          path="enderecos"
          element={
            <RotaProtegida>
              <Enderecos />
            </RotaProtegida>
          }
        />

        <Route
          path="favoritos"
          element={
            <RotaProtegida>
              <Favoritos />
            </RotaProtegida>
          }
        />

        <Route
          path="minha-conta"
          element={
            <Navigate
              to="/perfil"
              replace
            />
          }
        />

        {/* ==================================
            ACESSO DO PRODUTOR RURAL
            ================================== */}

        <Route
          path="login-produtor"
          element={<LoginProdutor />}
        />

        <Route
          path="cadastro-produtor"
          element={<CadastroProdutor />}
        />

        {/* ==================================
            DASHBOARD DO PRODUTOR
            ================================== */}

        <Route
          path="painel-produtor"
          element={
            <RotaProdutorProtegida>
              <PainelProdutor />
            </RotaProdutorProtegida>
          }
        />

        {/* ==================================
            GERENCIAMENTO DE PRODUTOS
            ================================== */}

        <Route
          path="painel-produtor/produtos"
          element={
            <RotaProdutorProtegida>
              <ProdutosProdutor />
            </RotaProdutorProtegida>
          }
        />

        <Route
          path="painel-produtor/produtos/novo"
          element={
            <RotaProdutorProtegida>
              <FormularioProduto />
            </RotaProdutorProtegida>
          }
        />

        <Route
          path="painel-produtor/produtos/:id/editar"
          element={
            <RotaProdutorProtegida>
              <FormularioProduto />
            </RotaProdutorProtegida>
          }
        />

        {/* ==================================
            CONTROLE DE ESTOQUE
            ================================== */}

        <Route
          path="painel-produtor/estoque"
          element={
            <RotaProdutorProtegida>
              <EstoqueProdutor />
            </RotaProdutorProtegida>
          }
        />

        {/* ==================================
            PEDIDOS RECEBIDOS
            ================================== */}

        <Route
          path="painel-produtor/pedidos"
          element={
            <RotaProdutorProtegida>
              <PedidosProdutor />
            </RotaProdutorProtegida>
          }
        />

        {/* ==================================
            PERFIL E LOGISTICA
            ================================== */}

        <Route
          path="painel-produtor/perfil"
          element={
            <RotaProdutorProtegida>
              <PerfilProdutor />
            </RotaProdutorProtegida>
          }
        />

        {/* ATALHO PARA A AREA DO PRODUTOR */}

        <Route
          path="area-produtor"
          element={
            <Navigate
              to="/painel-produtor"
              replace
            />
          }
        />

        {/* ==================================
            ROTA INEXISTENTE
            ================================== */}

        <Route
          path="*"
          element={<PaginaNaoEncontrada />}
        />

      </Route>

    </Routes>
  );
}

/* ==========================================
   FIM DO SISTEMA CENTRAL DE ROTAS
   AGROFEIRA REACT - ETAPA 12.14
   ========================================== */
