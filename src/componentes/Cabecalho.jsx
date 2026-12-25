
/* ==========================================
   AGROFEIRA REACT
   CABECALHO E NAVEGACAO INTEGRADA
   ETAPA 12.15.11
   Arquivo: src/componentes/Cabecalho.jsx
   ========================================== */

import { useState, useEffect, useRef } from "react";

import {
  NavLink,
  Link,
  useNavigate,
  useLocation,
} from "react-router";

import useTema from "../hooks/useTema.js";
import useCarrinho from "../hooks/useCarrinho.js";
import useCliente from "../hooks/useCliente.js";
import useProdutor from "../hooks/useProdutor.js";

export default function Cabecalho() {
  const { tema, alternarTema } = useTema();

  /* CONTEXTO DO CARRINHO */

  const {
    contador,
    sincronizando,
    itensInvalidos,
    pendencias,
  } = useCarrinho();

  /* CONTEXTO DO CLIENTE */

  const {
    cliente,
    autenticado,
    quantidadeFavoritos,
    logout,
  } = useCliente();

  /* CONTEXTO DO PRODUTOR */

  const {
    produtor,
    autenticado: produtorAutenticado,
    indicadores,
    logout: logoutProdutor,
  } = useProdutor();

  const navigate = useNavigate();
  const location = useLocation();

  const menuRef = useRef(null);
  const menuProdutorRef = useRef(null);

  const botaoMenuRef = useRef(null);
  const botaoProdutorRef = useRef(null);
  const botaoMobileRef = useRef(null);

  const [menuAberto, setMenuAberto] = useState(false);
  const [menuProdutor, setMenuProdutor] = useState(false);
  const [menuMobile, setMenuMobile] = useState(false);

  const [erro, setErro] = useState("");
  const [erroProdutor, setErroProdutor] = useState("");

  const primeiroNome =
    cliente?.nome?.trim().split(/\s+/)[0] ||
    "Cliente";

  const nomeProdutor =
    produtor?.nome?.trim().split(/\s+/)[0] ||
    "Produtor";

  const produtorAtivo =
    produtorAutenticado &&
    Boolean(produtor?.id) &&
    produtor?.ativo !== false;

  const pedidosPendentes =
    Number(indicadores?.pedidosPendentes) || 0;

  const estoqueBaixo =
    Number(indicadores?.estoqueBaixo) || 0;

  const produtosEsgotados =
    Number(indicadores?.produtosEsgotados) || 0;

  const carrinhoComPendencias =
    Boolean(
      itensInvalidos?.length ||
      pendencias?.length
    );

  /* ========================================
     FECHAR MENUS
     ======================================== */

  function fecharMenus() {
    setMenuAberto(false);
    setMenuProdutor(false);
    setMenuMobile(false);
    setErro("");
    setErroProdutor("");
  }

  /* FECHAR AO MUDAR DE PAGINA */

  // Sincroniza os menus abertos com a navegação e a URL do navegador.
  useEffect(() => {
    fecharMenus();
  }, [location.pathname]);

  /* FECHAR QUANDO A SESSAO TERMINAR */

  // Sincroniza os menus de conta com as sessões do cliente e do produtor.
  useEffect(() => {
    if (!autenticado) {
      setMenuAberto(false);
    }

    if (!produtorAtivo) {
      setMenuProdutor(false);
    }
  }, [autenticado, produtorAtivo]);

  /* ========================================
     CLIQUE EXTERNO E ACESSIBILIDADE
     ======================================== */

  // Sincroniza fechamento dos menus com cliques externos e teclado do navegador.
  useEffect(() => {

    function clicarFora(evento) {

      if (
        menuRef.current &&
        !menuRef.current.contains(evento.target)
      ) {
        setMenuAberto(false);
      }

      if (
        menuProdutorRef.current &&
        !menuProdutorRef.current.contains(
          evento.target
        )
      ) {
        setMenuProdutor(false);
      }

    }

    function pressionarTecla(evento) {

      if (evento.key !== "Escape") {
        return;
      }

      if (menuAberto) {
        setMenuAberto(false);
        botaoMenuRef.current?.focus();
        return;
      }

      if (menuProdutor) {
        setMenuProdutor(false);
        botaoProdutorRef.current?.focus();
        return;
      }

      if (menuMobile) {
        setMenuMobile(false);
        botaoMobileRef.current?.focus();
      }

    }

    document.addEventListener(
      "pointerdown",
      clicarFora
    );

    document.addEventListener(
      "keydown",
      pressionarTecla
    );

    return () => {

      document.removeEventListener(
        "pointerdown",
        clicarFora
      );

      document.removeEventListener(
        "keydown",
        pressionarTecla
      );

    };

  }, [
    menuAberto,
    menuProdutor,
    menuMobile,
  ]);

  /* ========================================
     ENCERRAR SESSAO DO CLIENTE
     ======================================== */

  function sairDaConta() {

    const confirmar = window.confirm(
      "Deseja realmente sair da sua conta AgroFeira?"
    );

    if (!confirmar) {
      return;
    }

    try {

      const resultado = logout();

      if (!resultado?.sucesso) {

        setErro(
          resultado?.mensagem ||
          "Não foi possível sair da conta."
        );

        return;
      }

      fecharMenus();

      navigate("/login", {
        replace: true,
      });

    } catch (error) {

      console.error(error);

      setErro(
        "Não foi possível encerrar a sessão."
      );

    }

  }

  /* ========================================
     ENCERRAR SESSAO DO PRODUTOR
     ======================================== */

  function sairDaContaProdutor() {

    const confirmar = window.confirm(
      "Deseja sair da área do produtor rural?"
    );

    if (!confirmar) {
      return;
    }

    try {

      const resultado = logoutProdutor();

      if (!resultado?.sucesso) {

        setErroProdutor(
          resultado?.mensagem ||
          "Não foi possível sair da área do produtor."
        );

        return;
      }

      fecharMenus();

      navigate("/login-produtor", {
        replace: true,
      });

    } catch (error) {

      console.error(error);

      setErroProdutor(
        "Não foi possível encerrar a sessão."
      );

    }

  }

  /* ========================================
     INTERFACE PRINCIPAL
     ======================================== */

  return (

    <header className="cabecalho">

      {/* IDENTIDADE VISUAL */}

      <div className="marca">

        <Link
          to="/"
          className="marca-link"
          aria-label="AgroFeira - Página inicial"
          onClick={fecharMenus}
        >

          <h1 className="marca-nome">
            🌱 AgroFeira
          </h1>

        </Link>

        <p>
          Agricultura familiar de Paragominas - PA
        </p>

      </div>

      <button type="button" className="botao-tema" onClick={alternarTema} aria-pressed={tema === "escuro"}>
        {tema === "escuro" ? "☀ Tema claro" : "☾ Tema escuro"}
      </button>

      {/* MENU MOBILE */}

      <button
        ref={botaoMobileRef}
        type="button"
        className="cabecalho-menu-mobile"
        aria-label={
          menuMobile
            ? "Fechar navegação"
            : "Abrir navegação"
        }
        aria-expanded={menuMobile}
        aria-controls="navegacao-principal"
        onClick={() => {
          setMenuMobile((aberto) => !aberto);
          setMenuAberto(false);
          setMenuProdutor(false);
        }}
      >

        {menuMobile ? "✕" : "☰"}

      </button>

      {/* NAVEGACAO PRINCIPAL */}

      <nav
        id="navegacao-principal"
        aria-label="Navegação principal"
        className={
          `cabecalho-navegacao ${
            menuMobile ? "navegacao-aberta" : ""
          }`
        }
      >

        <NavLink
          to="/"
          end
          onClick={fecharMenus}
        >
          Início
        </NavLink>

        <NavLink
          to="/catalogo"
          onClick={fecharMenus}
        >
          Catálogo
        </NavLink>

        {/* CARRINHO */}

        <NavLink
          to="/carrinho"
          className="cabecalho-carrinho"
          onClick={fecharMenus}
        >

          <span aria-hidden="true">
            🛒
          </span>

          Carrinho ({contador || 0})

          {sincronizando && (
            <span
              role="status"
              aria-label="Atualizando carrinho"
              title="Atualizando carrinho"
            >
              🔄
            </span>
          )}

          {carrinhoComPendencias && (
            <span
              aria-label="Carrinho com pendências"
              title="Existem produtos que precisam de revisão"
            >
              ⚠️
            </span>
          )}

        </NavLink>

        {/* PEDIDOS */}

        <NavLink
          to="/pedidos"
          onClick={fecharMenus}
        >
          Meus pedidos
        </NavLink>

        {/* FAVORITOS */}

        <NavLink
          to="/favoritos"
          className="cabecalho-favoritos"
          onClick={fecharMenus}
        >

          <span aria-hidden="true">
            ❤️
          </span>

          Favoritos

          {autenticado && (
            <span className="cabecalho-contador">
              ({quantidadeFavoritos || 0})
            </span>
          )}

        </NavLink>

        {/* ==================================
            AREA DO PRODUTOR DESCONECTADO
            ================================== */}

        {!produtorAtivo && (

          <NavLink
            to="/login-produtor"
            className="cabecalho-entrar"
            onClick={fecharMenus}
            title="Acessar a área do produtor rural"
          >

            🚜 Área do produtor

          </NavLink>

        )}

        {/* ==================================
            AREA DO PRODUTOR CONECTADO
            ================================== */}

        {produtorAtivo && (

          <div
            className="cabecalho-conta"
            ref={menuProdutorRef}
          >

            <button
              ref={botaoProdutorRef}
              type="button"
              className="cabecalho-botao-conta"
              aria-expanded={menuProdutor}
              aria-controls="menu-conta-produtor"
              onClick={() => {
                setMenuAberto(false);
                setMenuProdutor((aberto) => !aberto);
                setErroProdutor("");
              }}
            >

              <span className="cabecalho-avatar">
                🚜
              </span>

              <span>
                Produtor: {nomeProdutor}
              </span>

              {pedidosPendentes > 0 && (
                <span
                  className="cabecalho-contador"
                  title="Pedidos pendentes"
                >
                  ({pedidosPendentes})
                </span>
              )}

              <span aria-hidden="true">
                {menuProdutor ? "▴" : "▾"}
              </span>

            </button>

            {menuProdutor && (

              <div
                id="menu-conta-produtor"
                className="cabecalho-menu-conta"
              >

                <div className="cabecalho-menu-identificacao">

                  <strong>
                    {produtor.nome}
                  </strong>

                  <small>
                    {produtor.propriedade ||
                      "Propriedade rural"}
                  </small>

                  <span>
                    Produtor AgroFeira
                  </span>

                </div>

                <div
                  style={{
                    padding: "12px",
                    background: "var(--paleta-fundo-076)",
                    color: "var(--paleta-texto-062)",
                    fontSize: "0.85rem",
                    overflowWrap: "anywhere",
                  }}
                >

                  <p>
                    📦 Pedidos pendentes:{" "}
                    <strong>
                      {pedidosPendentes}
                    </strong>
                  </p>

                  <p>
                    ⚠️ Estoque baixo:{" "}
                    <strong>
                      {estoqueBaixo}
                    </strong>
                  </p>

                  <p>
                    🔴 Produtos esgotados:{" "}
                    <strong>
                      {produtosEsgotados}
                    </strong>
                  </p>

                </div>

                <div className="cabecalho-menu-links">

                  <NavLink
                    to="/painel-produtor"
                    end
                    onClick={fecharMenus}
                  >
                    📊 Painel do produtor
                  </NavLink>

                  <NavLink
                    to="/painel-produtor/produtos"
                    end
                    onClick={fecharMenus}
                  >
                    🌽 Meus produtos
                  </NavLink>

                  <NavLink
                    to="/painel-produtor/produtos/novo"
                    onClick={fecharMenus}
                  >
                    ➕ Cadastrar produto
                  </NavLink>

                  <NavLink
                    to="/painel-produtor/estoque"
                    onClick={fecharMenus}
                  >
                    📦 Controle de estoque
                  </NavLink>

                  <NavLink
                    to="/painel-produtor/pedidos"
                    onClick={fecharMenus}
                  >
                    📋 Pedidos recebidos
                    ({pedidosPendentes})
                  </NavLink>

                  <NavLink
                    to="/painel-produtor/perfil"
                    onClick={fecharMenus}
                  >
                    ⚙️ Perfil e logística
                  </NavLink>

                  <NavLink
                    to={`/produtor/${encodeURIComponent(
                      produtor.id
                    )}`}
                    onClick={fecharMenus}
                  >
                    🌱 Visualizar perfil público
                  </NavLink>

                </div>

                <div className="cabecalho-menu-rodape">

                  <button
                    type="button"
                    className="cabecalho-sair"
                    onClick={sairDaContaProdutor}
                  >
                    🚪 Sair da área do produtor
                  </button>

                  {erroProdutor && (

                    <p
                      className="cabecalho-erro"
                      role="alert"
                    >
                      {erroProdutor}
                    </p>

                  )}

                </div>

              </div>

            )}

          </div>

        )}

        {/* ==================================
            CLIENTE DESCONECTADO
            ================================== */}

        {!autenticado && (

          <div className="cabecalho-acesso">

            <NavLink
              to="/login"
              className="cabecalho-entrar"
              onClick={fecharMenus}
            >
              👤 Entrar
            </NavLink>

            <NavLink
              to="/cadastro"
              className="cabecalho-cadastrar"
              onClick={fecharMenus}
            >
              Criar conta
            </NavLink>

          </div>

        )}

        {/* ==================================
            CLIENTE CONECTADO
            ================================== */}

        {autenticado && (

          <div
            className="cabecalho-conta"
            ref={menuRef}
          >

            <button
              ref={botaoMenuRef}
              type="button"
              className="cabecalho-botao-conta"
              aria-expanded={menuAberto}
              aria-controls="menu-conta-cliente"
              onClick={() => {
                setMenuProdutor(false);
                setMenuAberto((aberto) => !aberto);
                setErro("");
              }}
            >

              <span className="cabecalho-avatar">

                {primeiroNome
                  .charAt(0)
                  .toUpperCase()}

              </span>

              <span>
                Olá, {primeiroNome}!
              </span>

              <span aria-hidden="true">
                {menuAberto ? "▴" : "▾"}
              </span>

            </button>

            {menuAberto && (

              <div
                id="menu-conta-cliente"
                className="cabecalho-menu-conta"
              >

                <div className="cabecalho-menu-identificacao">

                  <strong>
                    {cliente.nome}
                  </strong>

                  <small>
                    {cliente.email}
                  </small>

                  <span>
                    Cliente AgroFeira
                  </span>

                </div>

                <div className="cabecalho-menu-links">

                  <NavLink
                    to="/perfil"
                    onClick={fecharMenus}
                  >
                    👤 Meu perfil
                  </NavLink>

                  <NavLink
                    to="/pedidos"
                    onClick={fecharMenus}
                  >
                    📦 Meus pedidos
                  </NavLink>

                  <NavLink
                    to="/enderecos"
                    onClick={fecharMenus}
                  >
                    📍 Meus endereços
                  </NavLink>

                  <NavLink
                    to="/favoritos"
                    onClick={fecharMenus}
                  >
                    ❤️ Meus favoritos
                    ({quantidadeFavoritos || 0})
                  </NavLink>

                  <NavLink
                    to="/carrinho"
                    onClick={fecharMenus}
                  >
                    🛒 Meu carrinho ({contador || 0})
                  </NavLink>

                </div>

                <div className="cabecalho-menu-rodape">

                  <button
                    type="button"
                    className="cabecalho-sair"
                    onClick={sairDaConta}
                  >
                    🚪 Sair da conta
                  </button>

                  {erro && (

                    <p
                      className="cabecalho-erro"
                      role="alert"
                    >
                      {erro}
                    </p>

                  )}

                </div>

              </div>

            )}

          </div>

        )}

      </nav>

    </header>

  );

}

/* ==========================================
   FIM DO ARQUIVO CABECALHO.JSX
   AGROFEIRA REACT - ETAPA 12.15.11
   ========================================== */
