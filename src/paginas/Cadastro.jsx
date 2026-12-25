
/* ==========================================
   AGROFEIRA REACT
   CADASTRO DE CLIENTES
   ETAPA 11.5
   Arquivo: src/paginas/Cadastro.jsx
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
   1. ESTADO INICIAL
   ========================================== */

const FORMULARIO_INICIAL = {

  nome: "",

  email: "",

  confirmarEmail: "",

  telefone: "",

  aceite: false,

};

/* ==========================================
   2. FORMATAR TELEFONE
   ========================================== */

function formatarTelefone(valor) {

  const numeros = String(valor)
    .replace(/\D/g, "")
    .slice(0, 11);

  if (numeros.length <= 2) {

    return numeros;

  }

  const ddd = numeros.slice(0, 2);

  const telefone = numeros.slice(2);

  if (telefone.length <= 4) {

    return `(${ddd}) ${telefone}`;

  }

  if (telefone.length <= 8) {

    return `(${ddd}) ${telefone.slice(0, 4)}-${telefone.slice(4)}`;

  }

  return `(${ddd}) ${telefone.slice(0, 5)}-${telefone.slice(5)}`;

}

/* ==========================================
   3. VALIDAR EMAIL
   ========================================== */

function validarEmail(email) {

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    .test(email);

}

/* ==========================================
   4. COMPONENTE PRINCIPAL
   ========================================== */

export default function Cadastro() {

  const navigate = useNavigate();

  const location = useLocation();

  const {

    cliente,

    autenticado,

    cadastrar,

    erro: erroContexto,

  } = useCliente();

  /* ========================================
     5. ESTADOS DO FORMULARIO
     ======================================== */

  const [formulario, setFormulario] =
    useState(FORMULARIO_INICIAL);

  const [erros, setErros] = useState({});

  const [erroGeral, setErroGeral] =
    useState("");

  const [processando, setProcessando] =
    useState(false);

  /* ========================================
     6. DESTINO APOS CADASTRO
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
     7. ALTERAR CAMPOS
     ======================================== */

  function alterarCampo(evento) {

    const {

      name,

      value,

      checked,

      type,

    } = evento.target;

    let novoValor =

      type === "checkbox"

        ? checked

        : value;

    if (name === "telefone") {

      novoValor = formatarTelefone(value);

    }

    setFormulario((anterior) => ({

      ...anterior,

      [name]: novoValor,

    }));

    setErros((anterior) => ({

      ...anterior,

      [name]: "",

      ...(name === "email"
        ? { confirmarEmail: "" }
        : {}),

    }));

    setErroGeral("");

  }

  /* ========================================
     8. VALIDAR FORMULARIO
     ======================================== */

  function validarFormulario() {

    const novosErros = {};

    const nome = formulario.nome.trim();

    const email = formulario.email
      .trim()
      .toLowerCase();

    const confirmarEmail =
      formulario.confirmarEmail
        .trim()
        .toLowerCase();

    const telefone =
      formulario.telefone.replace(/\D/g, "");

    /* VALIDAR NOME */

    if (nome.length < 3) {

      novosErros.nome =
        "Informe um nome válido.";

    }

    /* VALIDAR EMAIL */

    if (!validarEmail(email)) {

      novosErros.email =
        "Informe um e-mail válido.";

    }

    /* CONFIRMAR EMAIL */

    if (!confirmarEmail) {

      novosErros.confirmarEmail =
        "Confirme seu e-mail.";

    } else if (email !== confirmarEmail) {

      novosErros.confirmarEmail =
        "Os e-mails informados são diferentes.";

    }

    /* VALIDAR TELEFONE OPCIONAL */

    if (

      telefone.length > 0 &&

      telefone.length !== 10 &&

      telefone.length !== 11

    ) {

      novosErros.telefone =
        "Informe um telefone válido com DDD.";

    }

    /* VALIDAR ACEITE */

    if (!formulario.aceite) {

      novosErros.aceite =
        "Confirme que compreendeu as condições da demonstração.";

    }

    setErros(novosErros);

    return Object.keys(novosErros).length === 0;

  }

  /* ========================================
     9. REALIZAR CADASTRO
     ======================================== */

  function realizarCadastro(evento) {

    evento.preventDefault();

    if (processando) return;

    setErroGeral("");

    if (!validarFormulario()) {

      return;

    }

    setProcessando(true);

    try {

      const resultado = cadastrar({

        nome: formulario.nome.trim(),

        email: formulario.email
          .trim()
          .toLowerCase(),

        telefone: formulario.telefone,

      });

      if (!resultado.sucesso) {

        setErroGeral(resultado.mensagem);

        return;

      }

      /*
        O Provider tenta iniciar a sessão
        automaticamente após o cadastro.

        Se a sessão não puder ser salva,
        a página de login continuará
        disponível para o cliente.
      */

      navigate("/login", {

        replace: true,

        state: {

          destino,

        },

      });

    } catch (error) {

      console.error(

        "Erro ao cadastrar cliente:",

        error

      );

      setErroGeral(

        "Não foi possível realizar o cadastro. Tente novamente."

      );

    } finally {

      setProcessando(false);

    }

  }

  /* ========================================
     10. VERIFICAR SESSAO ATIVA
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
     11. INTERFACE PRINCIPAL
     ======================================== */

  return (

    <section className="pagina-cliente pagina-cadastro">

      {/* NAVEGACAO */}

      <div className="cliente-navegacao">

        <Link

          to="/login"

          state={{ destino }}

          className="cliente-voltar"

        >

          ← Voltar para o login

        </Link>

      </div>

      <div className="cliente-autenticacao">

        {/* ==================================
            12. PAINEL INSTITUCIONAL
            ================================== */}

        <section className="cliente-apresentacao">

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

              Faça parte dessa comunidade

            </span>

            <h2>

              Uma nova maneira de valorizar

              quem produz.

            </h2>

            <p>

              Crie sua conta e descubra uma

              experiência de compra conectada

              à agricultura familiar e aos

              produtores de Paragominas.

            </p>

          </div>

          {/* BENEFICIOS DO CADASTRO */}

          <div className="cliente-beneficios">

            <article className="cliente-beneficio">

              <span aria-hidden="true">🛒</span>

              <div>

                <h3>Compras organizadas</h3>

                <p>

                  Consulte seus pedidos simulados.

                </p>

              </div>

            </article>

            <article className="cliente-beneficio">

              <span aria-hidden="true">❤️</span>

              <div>

                <h3>Produtos favoritos</h3>

                <p>

                  Salve os produtos que mais gosta.

                </p>

              </div>

            </article>

            <article className="cliente-beneficio">

              <span aria-hidden="true">📍</span>

              <div>

                <h3>Meus endereços</h3>

                <p>

                  Organize seus locais de entrega.

                </p>

              </div>

            </article>

            <article className="cliente-beneficio">

              <span aria-hidden="true">🤝</span>

              <div>

                <h3>Economia local</h3>

                <p>

                  Valorize os produtores da região.

                </p>

              </div>

            </article>

          </div>

          <div className="cliente-localizacao">

            📍 Paragominas — Pará — Amazônia

          </div>

        </section>

        {/* ==================================
            13. PAINEL DE CADASTRO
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

              Novo cliente

            </span>

            <h1>Crie sua conta</h1>

            <p>

              Preencha os dados abaixo para

              começar a utilizar a AgroFeira.

            </p>

          </div>

          {erroContexto && (

            <div

              className="cliente-mensagem cliente-erro"

              role="alert"

            >

              ⚠️ {erroContexto}

            </div>

          )}

          {/* ==================================
              14. FORMULARIO
              ================================== */}

          <form

            className="cliente-formulario"

            onSubmit={realizarCadastro}

            noValidate

          >

            {/* NOME COMPLETO */}

            <div className="cliente-campo">

              <label htmlFor="cadastro-nome">

                Nome completo *

              </label>

              <div className="cliente-input-icone">

                <span aria-hidden="true">👤</span>

                <input

                  id="cadastro-nome"

                  name="nome"

                  type="text"

                  placeholder="Digite seu nome"

                  value={formulario.nome}

                  onChange={alterarCampo}

                  autoComplete="name"

                  maxLength={100}

                  required

                  aria-invalid={Boolean(erros.nome)}

                  aria-describedby={
                    erros.nome
                      ? "cadastro-erro-nome"
                      : undefined
                  }

                />

              </div>

              {erros.nome && (

                <small

                  id="cadastro-erro-nome"

                  className="cliente-erro-campo"

                  role="alert"

                >

                  {erros.nome}

                </small>

              )}

            </div>

            {/* EMAIL */}

            <div className="cliente-campo">

              <label htmlFor="cadastro-email">

                E-mail *

              </label>

              <div className="cliente-input-icone">

                <span aria-hidden="true">✉️</span>

                <input

                  id="cadastro-email"

                  name="email"

                  type="email"

                  placeholder="exemplo@email.com"

                  value={formulario.email}

                  onChange={alterarCampo}

                  autoComplete="email"

                  autoCapitalize="none"

                  spellCheck={false}

                  maxLength={254}

                  required

                  aria-invalid={Boolean(erros.email)}

                  aria-describedby={
                    erros.email
                      ? "cadastro-erro-email"
                      : undefined
                  }

                />

              </div>

              {erros.email && (

                <small

                  id="cadastro-erro-email"

                  className="cliente-erro-campo"

                  role="alert"

                >

                  {erros.email}

                </small>

              )}

            </div>

            {/* CONFIRMAR EMAIL */}

            <div className="cliente-campo">

              <label htmlFor="cadastro-confirmar-email">

                Confirme seu e-mail *

              </label>

              <div className="cliente-input-icone">

                <span aria-hidden="true">✉️</span>

                <input

                  id="cadastro-confirmar-email"

                  name="confirmarEmail"

                  type="email"

                  placeholder="Digite novamente seu e-mail"

                  value={formulario.confirmarEmail}

                  onChange={alterarCampo}

                  autoComplete="email"

                  autoCapitalize="none"

                  spellCheck={false}

                  maxLength={254}

                  required

                  aria-invalid={
                    Boolean(erros.confirmarEmail)
                  }

                  aria-describedby={
                    erros.confirmarEmail
                      ? "cadastro-erro-confirmacao"
                      : undefined
                  }

                />

              </div>

              {erros.confirmarEmail && (

                <small

                  id="cadastro-erro-confirmacao"

                  className="cliente-erro-campo"

                  role="alert"

                >

                  {erros.confirmarEmail}

                </small>

              )}

            </div>

            {/* TELEFONE */}

            <div className="cliente-campo">

              <label htmlFor="cadastro-telefone">

                Telefone / WhatsApp

              </label>

              <div className="cliente-input-icone">

                <span aria-hidden="true">📱</span>

                <input

                  id="cadastro-telefone"

                  name="telefone"

                  type="tel"

                  inputMode="tel"

                  placeholder="(91) 99999-9999"

                  value={formulario.telefone}

                  onChange={alterarCampo}

                  autoComplete="tel-national"

                  maxLength={15}

                  aria-invalid={
                    Boolean(erros.telefone)
                  }

                  aria-describedby={
                    erros.telefone
                      ? "cadastro-erro-telefone"
                      : "cadastro-ajuda-telefone"
                  }

                />

              </div>

              <small id="cadastro-ajuda-telefone">

                Campo opcional.

                Utilize um número fictício.

              </small>

              {erros.telefone && (

                <small

                  id="cadastro-erro-telefone"

                  className="cliente-erro-campo"

                  role="alert"

                >

                  {erros.telefone}

                </small>

              )}

            </div>

            {/* ==================================
                15. CIENCIA DA DEMONSTRACAO
                ================================== */}

            <div className="cliente-termos">

              <label className="cliente-checkbox">

                <input

                  type="checkbox"

                  name="aceite"

                  checked={formulario.aceite}

                  onChange={alterarCampo}

                  required

                  aria-invalid={
                    Boolean(erros.aceite)
                  }

                  aria-describedby={
                    erros.aceite
                      ? "cadastro-erro-aceite"
                      : undefined
                  }

                />

                <span>

                  Estou ciente de que a AgroFeira

                  é um protótipo acadêmico,

                  com armazenamento local e

                  operações simuladas, e

                  utilizarei apenas dados fictícios.

                </span>

              </label>

              {erros.aceite && (

                <small

                  id="cadastro-erro-aceite"

                  className="cliente-erro-campo"

                  role="alert"

                >

                  {erros.aceite}

                </small>

              )}

            </div>

            {/* ERRO GERAL */}

            {erroGeral && (

              <div

                className="cliente-mensagem cliente-erro"

                role="alert"

              >

                ⚠️ {erroGeral}

              </div>

            )}

            {/* BOTAO CADASTRAR */}

            <button

              type="submit"

              className="cliente-botao-primario"

              disabled={
                processando ||
                Boolean(erroContexto)
              }

            >

              {processando

                ? "Criando sua conta..."

                : "Criar minha conta →"

              }

            </button>

            <small className="cliente-campos-obrigatorios">

              * Campos obrigatórios.

            </small>

          </form>

          {/* ==================================
              16. ACESSAR CONTA EXISTENTE
              ================================== */}

          <div className="cliente-separador">

            <span>Já possui uma conta?</span>

          </div>

          <Link

            to="/login"

            state={{ destino }}

            className="cliente-botao-secundario"

          >

            Acessar minha conta

          </Link>

          {/* ==================================
              17. AVISO ACADEMICO
              ================================== */}

          <div className="cliente-aviso">

            <span aria-hidden="true">ℹ️</span>

            <div>

              <strong>

                Sobre seus dados

              </strong>

              <p>

                Os dados deste cadastro são

                armazenados no navegador.

                Não existe autenticação segura,

                verificação de identidade ou

                envio de informações para um

                servidor da AgroFeira.

              </p>

            </div>

          </div>

          <div className="cliente-acesso-catalogo">

            <Link to="/catalogo">

              Continuar navegando pelo catálogo →

            </Link>

          </div>

        </section>

      </div>

      {/* ======================================
          18. RODAPE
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
   FIM DO ARQUIVO CADASTRO.JSX
   AGROFEIRA - ETAPA 11.5
   ========================================== */
