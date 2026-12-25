
/* ==========================================
   AGROFEIRA REACT
   TELA DE LOGIN DO CLIENTE
   ETAPA 11.4
   Arquivo: src/paginas/Login.jsx
   ========================================== */

import { useState } from "react";

import {
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router";

import useCliente from "../hooks/useCliente.js";

/* ==========================================
   1. COMPONENTE PRINCIPAL
   ========================================== */

export default function Login() {

  const navigate = useNavigate();

  const location = useLocation();

  const {
    cliente,
    autenticado,
    login,
    erro: erroContexto,
  } = useCliente();

  /* ========================================
     2. ESTADOS DO FORMULARIO
     ======================================== */

  const [email, setEmail] = useState("");

  const [erro, setErro] = useState("");

  const [processando, setProcessando] =
    useState(false);

  /* ========================================
     3. DEFINIR DESTINO APOS LOGIN
     ======================================== */

  const destinosPermitidos = [

    "/perfil",

    "/checkout",

    "/carrinho",

    "/favoritos",

    "/enderecos",

    "/pedidos",

    "/catalogo",

  ];

  const destinoInformado =
    location.state?.destino;

  const destino =
    destinosPermitidos.includes(
      destinoInformado
    )

      ? destinoInformado

      : "/perfil";

  /* ========================================
     4. VALIDAR EMAIL
     ======================================== */

  function validarEmail(valor) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      .test(valor);

  }

  /* ========================================
     5. ALTERAR EMAIL
     ======================================== */

  function alterarEmail(evento) {

    setEmail(evento.target.value);

    if (erro) {

      setErro("");

    }

  }

  /* ========================================
     6. PROCESSAR LOGIN
     ======================================== */

  function realizarLogin(evento) {

    evento.preventDefault();

    if (processando) return;

    setErro("");

    const emailNormalizado = email
      .trim()
      .toLowerCase();

    if (!emailNormalizado) {

      setErro(
        "Informe seu e-mail para continuar."
      );

      return;

    }

    if (!validarEmail(emailNormalizado)) {

      setErro(
        "Informe um endereço de e-mail válido."
      );

      return;

    }

    setProcessando(true);

    try {

      const resultado = login(
        emailNormalizado
      );

      if (!resultado.sucesso) {

        setErro(resultado.mensagem);

        return;

      }

      navigate(destino, {

        replace: true,

      });

    } catch (error) {

      console.error(
        "Erro ao realizar login:",
        error
      );

      setErro(
        "Não foi possível acessar sua conta. Tente novamente."
      );

    } finally {

      setProcessando(false);

    }

  }

  /* ========================================
     7. VERIFICAR SESSAO ATIVA
     ======================================== */

  if (autenticado && cliente) {

    return (

      <Navigate

        to={destino}

        replace

      />

    );

  }

  /* ========================================
     8. INTERFACE PRINCIPAL
     ======================================== */

  return (

    <section className="pagina-cliente pagina-login">

      {/* NAVEGACAO */}

      <div className="cliente-navegacao">

        <Link

          to="/"

          className="cliente-voltar"

        >

          ← Voltar ao início

        </Link>

      </div>

      {/* CONTAINER PRINCIPAL */}

      <div className="cliente-autenticacao">

        {/* ==================================
            9. PAINEL INSTITUCIONAL
            ================================== */}

        <section

          className="cliente-apresentacao"

          aria-label="Apresentação da AgroFeira"

        >

          <div className="cliente-marca">

            <span

              className="cliente-marca-icone"

              aria-hidden="true"

            >

              🌱

            </span>

            <div>

              <h2>AgroFeira</h2>

              <p>Do campo para sua mesa</p>

            </div>

          </div>

          <div className="cliente-apresentacao-texto">

            <span className="cliente-etiqueta">

              Agricultura familiar

            </span>

            <h2>

              Conectando pessoas,

              produtores e alimentos

              de qualidade.

            </h2>

            <p>

              Valorize os produtores locais,

              descubra novos produtos e

              fortaleça a agricultura familiar

              de Paragominas.

            </p>

          </div>

          {/* BENEFICIOS */}

          <div className="cliente-beneficios">

            <article className="cliente-beneficio">

              <span aria-hidden="true">

                🥬

              </span>

              <div>

                <h3>Produtos locais</h3>

                <p>

                  Conheça os produtos da nossa região.

                </p>

              </div>

            </article>

            <article className="cliente-beneficio">

              <span aria-hidden="true">

                🚜

              </span>

              <div>

                <h3>Agricultura familiar</h3>

                <p>

                  Fortaleça os pequenos produtores.

                </p>

              </div>

            </article>

            <article className="cliente-beneficio">

              <span aria-hidden="true">

                🛒

              </span>

              <div>

                <h3>Praticidade</h3>

                <p>

                  Organize suas compras em um só lugar.

                </p>

              </div>

            </article>

            <article className="cliente-beneficio">

              <span aria-hidden="true">

                🌎

              </span>

              <div>

                <h3>Sustentabilidade</h3>

                <p>

                  Incentive o consumo consciente.

                </p>

              </div>

            </article>

          </div>

          <div className="cliente-localizacao">

            📍 Paragominas — Pará — Amazônia

          </div>

        </section>

        {/* ==================================
            10. PAINEL DE LOGIN
            ================================== */}

        <section className="cliente-painel">

          <div className="cliente-formulario-cabecalho">

            <div

              className="cliente-avatar"

              aria-hidden="true"

            >

              👤

            </div>

            <span className="cliente-etiqueta">

              Área do cliente

            </span>

            <h1>Bem-vindo à AgroFeira!</h1>

            <p>

              Acesse sua conta para acompanhar

              seus pedidos, endereços e produtos

              favoritos.

            </p>

          </div>

          {/* ERRO DO ARMAZENAMENTO */}

          {erroContexto && (

            <div

              className="cliente-mensagem cliente-erro"

              role="alert"

            >

              ⚠️ {erroContexto}

            </div>

          )}

          {/* ==================================
              11. FORMULARIO
              ================================== */}

          <form

            className="cliente-formulario"

            onSubmit={realizarLogin}

            noValidate

          >

            <div className="cliente-campo">

              <label htmlFor="login-email">

                E-mail cadastrado

              </label>

              <div className="cliente-input-icone">

                <span aria-hidden="true">

                  ✉️

                </span>

                <input

                  id="login-email"

                  name="email"

                  type="email"

                  placeholder="exemplo@email.com"

                  value={email}

                  onChange={alterarEmail}

                  autoComplete="email"

                  autoCapitalize="none"

                  spellCheck={false}

                  maxLength={254}

                  required

                  aria-invalid={Boolean(erro)}

                  aria-describedby={
                    erro ? "login-erro" : undefined
                  }

                  disabled={processando}

                />

              </div>

              <small>

                Utilize o e-mail informado no cadastro.

              </small>

            </div>

            {/* MENSAGEM DE ERRO */}

            {erro && (

              <div

                id="login-erro"

                className="cliente-mensagem cliente-erro"

                role="alert"

              >

                ⚠️ {erro}

              </div>

            )}

            {/* BOTAO DE LOGIN */}

            <button

              type="submit"

              className="cliente-botao-primario"

              disabled={
                processando ||
                Boolean(erroContexto)
              }

            >

              {processando

                ? "Acessando..."

                : "Entrar na minha conta →"

              }

            </button>

          </form>

          {/* ==================================
              12. CADASTRO DE NOVO CLIENTE
              ================================== */}

          <div className="cliente-separador">

            <span>Primeiro acesso?</span>

          </div>

          <div className="cliente-novo-cadastro">

            <p>

              Ainda não possui uma conta

              na AgroFeira?

            </p>

            <Link

              to="/cadastro"

              state={{ destino }}

              className="cliente-botao-secundario"

            >

              Criar minha conta

            </Link>

          </div>

          {/* ==================================
              13. AVISO ACADEMICO
              ================================== */}

          <div className="cliente-aviso">

            <span aria-hidden="true">

              ℹ️

            </span>

            <div>

              <strong>

                Ambiente de demonstração

              </strong>

              <p>

                Este projeto utiliza identificação

                simulada por e-mail, sem senha

                ou autenticação de servidor.

                Utilize apenas dados fictícios.

              </p>

            </div>

          </div>

          {/* CONTINUAR NAVEGANDO */}

          <div className="cliente-acesso-catalogo">

            <Link to="/catalogo">

              Continuar navegando pelo catálogo →

            </Link>

          </div>

        </section>

      </div>

      {/* ======================================
          14. RODAPE
          ====================================== */}

      <footer className="cliente-rodape">

        <strong>🌱 AgroFeira</strong>

        <p>

          Valorizando quem produz.

          Aproximando quem consome.

        </p>

        <small>

          Projeto acadêmico de demonstração

          — Paragominas, PA.

        </small>

      </footer>

    </section>

  );

}

/* ==========================================
   FIM DO ARQUIVO LOGIN.JSX
   AGROFEIRA - ETAPA 11.4
   ========================================== */
