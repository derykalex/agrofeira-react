
/* ==========================================
   AGROFEIRA REACT
   PAINEL DO CLIENTE
   ETAPA 11.6
   Arquivo: src/paginas/Perfil.jsx
   ========================================== */

import {
  useState,
  useEffect,
} from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router";

import useCliente from "../hooks/useCliente.js";

/* ==========================================
   1. CONFIGURACOES
   ========================================== */

const CHAVE_PEDIDOS =
  "agrofeira-pedidos";

/* ==========================================
   2. FUNCOES AUXILIARES
   ========================================== */

function obterIniciais(nome) {

  const partes = String(nome || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!partes.length) return "CL";

  if (partes.length === 1) {

    return partes[0]
      .slice(0, 2)
      .toUpperCase();

  }

  return (

    partes[0][0] +

    partes[partes.length - 1][0]

  ).toUpperCase();

}

function obterPrimeiroNome(nome) {

  return String(nome || "Cliente")
    .trim()
    .split(/\s+/)[0] || "Cliente";

}

function formatarData(data) {

  if (!data) return "Não informada";

  const dataConvertida = new Date(data);

  if (Number.isNaN(dataConvertida.getTime())) {

    return "Não informada";

  }

  return new Intl.DateTimeFormat(

    "pt-BR",

    {

      day: "2-digit",

      month: "long",

      year: "numeric",

    }

  ).format(dataConvertida);

}

function formatarMoeda(centavos) {

  return new Intl.NumberFormat(

    "pt-BR",

    {

      style: "currency",

      currency: "BRL",

    }

  ).format((Number(centavos) || 0) / 100);

}

function formatarTelefone(valor) {

  const numeros = String(valor || "")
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

function formatarCep(cep) {

  const numeros = String(cep || "")
    .replace(/\D/g, "");

  if (numeros.length !== 8) {

    return cep || "";

  }

  return `${numeros.slice(0, 5)}-${numeros.slice(5)}`;

}

/* ==========================================
   3. RECUPERAR PEDIDOS DO CLIENTE
   ========================================== */

function carregarPedidosCliente(clienteId) {

  if (!clienteId) return [];

  const dados = localStorage.getItem(
    CHAVE_PEDIDOS
  );

  if (!dados) return [];

  const pedidos = JSON.parse(dados);

  if (!Array.isArray(pedidos)) {

    throw new Error(
      "Histórico de pedidos inválido."
    );

  }

  return pedidos

    .filter((pedido) =>

      pedido &&

      pedido.clienteId === clienteId

    )

    .sort((a, b) =>

      new Date(b.data).getTime() -

      new Date(a.data).getTime()

    );

}

/* ==========================================
   4. COMPONENTE PRINCIPAL
   ========================================== */

export default function Perfil() {

  const navigate = useNavigate();

  const {

    cliente,

    autenticado,

    atualizarPerfil,

    logout,

    enderecoPadrao,

    quantidadeEnderecos,

    quantidadeFavoritos,

    erro: erroContexto,

  } = useCliente();

  /* ========================================
     5. ESTADOS
     ======================================== */

  const [editando, setEditando] =
    useState(false);

  const [formulario, setFormulario] =
    useState({

      nome: "",

      email: "",

      telefone: "",

    });

  const [mensagem, setMensagem] =
    useState("");

  const [erro, setErro] =
    useState("");

  const [pedidos, setPedidos] =
    useState([]);

  const [erroPedidos, setErroPedidos] =
    useState("");

  const [confirmarSaida, setConfirmarSaida] =
    useState(false);

  const [processando, setProcessando] =
    useState(false);

  /* ========================================
     6. CARREGAR HISTORICO
     ======================================== */

  // Sincroniza o histórico do cliente com o localStorage e eventos de outras abas.
  useEffect(() => {

    function atualizarPedidos() {

      try {

        setPedidos(

          carregarPedidosCliente(cliente?.id)

        );

        setErroPedidos("");

      } catch (error) {

        console.error(error);

        setPedidos([]);

        setErroPedidos(

          "Não foi possível recuperar os pedidos."

        );

      }

    }

    atualizarPedidos();

    function observarArmazenamento(evento) {

      if (

        evento.key === CHAVE_PEDIDOS ||

        evento.key === null

      ) {

        atualizarPedidos();

      }

    }

    window.addEventListener(

      "storage",

      observarArmazenamento

    );

    return () => {

      window.removeEventListener(

        "storage",

        observarArmazenamento

      );

    };

  }, [cliente?.id]);

  /* ========================================
     7. SINCRONIZAR DADOS CADASTRAIS
     ======================================== */

  // Sincroniza o formulário com os dados cadastrais recuperados do armazenamento local.
  useEffect(() => {

    setFormulario({

      nome: cliente?.nome || "",

      email: cliente?.email || "",

      telefone: cliente?.telefone || "",

    });

    setEditando(false);

    setMensagem("");

    setErro("");

    setConfirmarSaida(false);

  }, [

    cliente?.id,

    cliente?.nome,

    cliente?.email,

    cliente?.telefone,

  ]);

  /* ========================================
     8. INICIAR EDICAO
     ======================================== */

  function iniciarEdicao() {

    setFormulario({

      nome: cliente?.nome || "",

      email: cliente?.email || "",

      telefone: cliente?.telefone || "",

    });

    setMensagem("");

    setErro("");

    setEditando(true);

  }

  /* ========================================
     9. CANCELAR EDICAO
     ======================================== */

  function cancelarEdicao() {

    setFormulario({

      nome: cliente?.nome || "",

      email: cliente?.email || "",

      telefone: cliente?.telefone || "",

    });

    setErro("");

    setEditando(false);

  }

  /* ========================================
     10. ALTERAR CAMPOS
     ======================================== */

  function alterarCampo(evento) {

    const { name, value } = evento.target;

    setFormulario((anterior) => ({

      ...anterior,

      [name]:

        name === "telefone"

          ? formatarTelefone(value)

          : value,

    }));

    setErro("");

    setMensagem("");

  }

  /* ========================================
     11. SALVAR PERFIL
     ======================================== */

  function salvarPerfil(evento) {

    evento.preventDefault();

    if (processando) return;

    setErro("");

    setMensagem("");

    const nome = formulario.nome.trim();

    const email = formulario.email
      .trim()
      .toLowerCase();

    const telefone = formulario.telefone
      .replace(/\D/g, "");

    if (nome.length < 3) {

      setErro("Informe um nome válido.");

      return;

    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

      setErro("Informe um e-mail válido.");

      return;

    }

    if (

      telefone.length > 0 &&

      telefone.length !== 10 &&

      telefone.length !== 11

    ) {

      setErro(

        "Informe um telefone válido com DDD."

      );

      return;

    }

    setProcessando(true);

    try {

      const resultado = atualizarPerfil({

        nome,

        email,

        telefone: formulario.telefone,

      });

      if (!resultado.sucesso) {

        setErro(resultado.mensagem);

        return;

      }

      setEditando(false);

      setMensagem(

        "Perfil atualizado com sucesso!"

      );

    } catch (error) {

      console.error(error);

      setErro(

        "Não foi possível atualizar o perfil."

      );

    } finally {

      setProcessando(false);

    }

  }

  /* ========================================
     12. ENCERRAR SESSAO
     ======================================== */

  function sairDaConta() {

    setErro("");

    try {

      const resultado = logout();

      if (!resultado.sucesso) {

        setErro(resultado.mensagem);

        setConfirmarSaida(false);

        return;

      }

      navigate("/login", {

        replace: true,

      });

    } catch (error) {

      console.error(error);

      setErro(

        "Não foi possível encerrar a sessão."

      );

      setConfirmarSaida(false);

    }

  }

  /* ========================================
     13. PROTEGER ACESSO AO PERFIL
     ======================================== */

  if (!autenticado || !cliente) {

    return (

      <Navigate

        to="/login"

        state={{ destino: "/perfil" }}

        replace

      />

    );

  }

  /* ========================================
     14. INDICADORES
     ======================================== */

  const totalPedidos = pedidos.length;

  const totalCompras = pedidos.reduce(

    (total, pedido) =>

      total + (Number(pedido.totalCentavos) || 0),

    0

  );

  const ultimoPedido = pedidos[0] || null;

  /* ========================================
     15. INTERFACE PRINCIPAL
     ======================================== */

  return (

    <section className="pagina-cliente pagina-perfil">

      {/* NAVEGACAO */}

      <div className="cliente-navegacao">

        <Link

          to="/"

          className="cliente-voltar"

        >

          ← Voltar ao início

        </Link>

      </div>

      {/* ====================================
          16. CABECALHO PERSONALIZADO
          ==================================== */}

      <section className="perfil-cabecalho">

        <div className="perfil-identificacao">

          <div

            className="perfil-avatar"

            aria-hidden="true"

          >

            {obterIniciais(cliente.nome)}

          </div>

          <div className="perfil-saudacao">

            <span className="perfil-etiqueta">

              🌱 Comunidade AgroFeira

            </span>

            <h1>

              Olá, {obterPrimeiroNome(cliente.nome)}!

            </h1>

            <p>

              Bem-vindo à sua área do cliente.

            </p>

            <small>

              Cliente desde {

                formatarData(cliente.criadoEm)

              }

            </small>

          </div>

        </div>

        <div className="perfil-status">

          ✓ Sessão demonstrativa ativa

        </div>

      </section>

      {/* MENSAGENS DO SISTEMA */}

      {erroContexto && (

        <div

          className="cliente-mensagem cliente-erro"

          role="alert"

        >

          ⚠️ {erroContexto}

        </div>

      )}

      {mensagem && (

        <div

          className="cliente-mensagem cliente-sucesso"

          role="status"

        >

          ✓ {mensagem}

        </div>

      )}

      {erro && (

        <div

          className="cliente-mensagem cliente-erro"

          role="alert"

        >

          ⚠️ {erro}

        </div>

      )}

      {/* ====================================
          17. DASHBOARD DE INDICADORES
          ==================================== */}

      <section

        className="perfil-indicadores"

        aria-label="Indicadores da conta"

      >

        <Link

          to="/pedidos"

          className="perfil-indicador"

        >

          <span

            className="perfil-indicador-icone"

            aria-hidden="true"

          >

            📦

          </span>

          <span>Meus pedidos</span>

          <strong>

            {erroPedidos ? "—" : totalPedidos}

          </strong>

          <small>Consultar histórico →</small>

        </Link>

        <Link

          to="/favoritos"

          className="perfil-indicador"

        >

          <span

            className="perfil-indicador-icone"

            aria-hidden="true"

          >

            ❤️

          </span>

          <span>Produtos favoritos</span>

          <strong>{quantidadeFavoritos}</strong>

          <small>Visualizar favoritos →</small>

        </Link>

        <Link

          to="/enderecos"

          className="perfil-indicador"

        >

          <span

            className="perfil-indicador-icone"

            aria-hidden="true"

          >

            📍

          </span>

          <span>Meus endereços</span>

          <strong>{quantidadeEnderecos}</strong>

          <small>Gerenciar endereços →</small>

        </Link>

        <Link

          to="/pedidos"

          className="perfil-indicador"

        >

          <span

            className="perfil-indicador-icone"

            aria-hidden="true"

          >

            💰

          </span>

          <span>Total de compras simuladas</span>

          <strong>

            {erroPedidos

              ? "—"

              : formatarMoeda(totalCompras)

            }

          </strong>

          <small>Consultar compras →</small>

        </Link>

      </section>

      {/* ====================================
          18. ORGANIZACAO DAS COLUNAS
          ==================================== */}

      <div className="perfil-layout">

        <div className="perfil-conteudo">

          {/* ==================================
              19. DADOS CADASTRAIS
              ================================== */}

          <section className="perfil-secao">

            <header className="perfil-secao-cabecalho">

              <div>

                <h2>👤 Meus dados</h2>

                <p>

                  Gerencie suas informações cadastrais.

                </p>

              </div>

              {!editando && (

                <button

                  type="button"

                  className="perfil-botao-editar"

                  onClick={iniciarEdicao}

                >

                  ✏️ Editar perfil

                </button>

              )}

            </header>

            {!editando ? (

              <div className="perfil-dados">

                <div className="perfil-dado">

                  <span>Nome completo</span>

                  <strong>{cliente.nome}</strong>

                </div>

                <div className="perfil-dado">

                  <span>E-mail</span>

                  <strong>{cliente.email}</strong>

                </div>

                <div className="perfil-dado">

                  <span>Telefone / WhatsApp</span>

                  <strong>

                    {cliente.telefone || "Não informado"}

                  </strong>

                </div>

                <div className="perfil-dado">

                  <span>Tipo de conta</span>

                  <strong>Cliente</strong>

                </div>

                <div className="perfil-dado">

                  <span>Data do cadastro</span>

                  <strong>

                    {formatarData(cliente.criadoEm)}

                  </strong>

                </div>

                <div className="perfil-dado">

                  <span>Última atualização</span>

                  <strong>

                    {formatarData(cliente.atualizadoEm)}

                  </strong>

                </div>

              </div>

            ) : (

              /* FORMULARIO DE EDICAO */

              <form

                className="cliente-formulario perfil-formulario"

                onSubmit={salvarPerfil}

                noValidate

              >

                <div className="cliente-campo">

                  <label htmlFor="perfil-nome">

                    Nome completo

                  </label>

                  <input

                    id="perfil-nome"

                    name="nome"

                    type="text"

                    value={formulario.nome}

                    onChange={alterarCampo}

                    autoComplete="name"

                    maxLength={100}

                    required

                  />

                </div>

                <div className="cliente-campo">

                  <label htmlFor="perfil-email">

                    E-mail

                  </label>

                  <input

                    id="perfil-email"

                    name="email"

                    type="email"

                    value={formulario.email}

                    onChange={alterarCampo}

                    autoComplete="email"

                    maxLength={254}

                    required

                  />

                </div>

                <div className="cliente-campo">

                  <label htmlFor="perfil-telefone">

                    Telefone / WhatsApp

                  </label>

                  <input

                    id="perfil-telefone"

                    name="telefone"

                    type="tel"

                    value={formulario.telefone}

                    onChange={alterarCampo}

                    placeholder="(91) 99999-9999"

                    autoComplete="tel-national"

                    maxLength={15}

                  />

                </div>

                <div className="perfil-formulario-acoes">

                  <button

                    type="submit"

                    className="cliente-botao-primario"

                    disabled={processando}

                  >

                    {processando

                      ? "Salvando..."

                      : "Salvar alterações"

                    }

                  </button>

                  <button

                    type="button"

                    className="cliente-botao-secundario"

                    onClick={cancelarEdicao}

                    disabled={processando}

                  >

                    Cancelar

                  </button>

                </div>

              </form>

            )}

          </section>

          {/* ==================================
              20. ENDERECO PADRAO
              ================================== */}

          <section className="perfil-secao">

            <header className="perfil-secao-cabecalho">

              <div>

                <h2>📍 Endereço preferencial</h2>

                <p>

                  Seu endereço padrão para entrega.

                </p>

              </div>

              <Link

                to="/enderecos"

                className="perfil-link"

              >

                Gerenciar →

              </Link>

            </header>

            {enderecoPadrao ? (

              <article className="perfil-endereco">

                <div className="perfil-endereco-topo">

                  <strong>

                    🏠 {enderecoPadrao.titulo}

                  </strong>

                  <span className="perfil-endereco-padrao">

                    ✓ Padrão

                  </span>

                </div>

                <p>

                  {enderecoPadrao.logradouro},

                  {" "}{enderecoPadrao.numero}

                </p>

                <p>

                  {enderecoPadrao.bairro}

                </p>

                <p>

                  {enderecoPadrao.cidade}

                  {" — "}

                  {enderecoPadrao.uf}

                </p>

                <p>

                  CEP: {

                    formatarCep(enderecoPadrao.cep)

                  }

                </p>

                {enderecoPadrao.complemento && (

                  <p>

                    Complemento: {

                      enderecoPadrao.complemento

                    }

                  </p>

                )}

              </article>

            ) : (

              <div className="perfil-estado-vazio">

                <span aria-hidden="true">🏡</span>

                <h3>Nenhum endereço padrão</h3>

                <p>

                  Cadastre um endereço para

                  facilitar suas próximas compras.

                </p>

                <Link

                  to="/enderecos"

                  className="cliente-botao-primario"

                >

                  Cadastrar endereço

                </Link>

              </div>

            )}

          </section>

          {/* ==================================
              21. ULTIMO PEDIDO
              ================================== */}

          <section className="perfil-secao">

            <header className="perfil-secao-cabecalho">

              <div>

                <h2>📦 Último pedido</h2>

                <p>

                  Acompanhe sua compra mais recente.

                </p>

              </div>

              <Link

                to="/pedidos"

                className="perfil-link"

              >

                Ver todos →

              </Link>

            </header>

            {erroPedidos ? (

              <div

                className="cliente-mensagem cliente-erro"

                role="alert"

              >

                {erroPedidos}

              </div>

            ) : ultimoPedido ? (

              <article className="perfil-ultimo-pedido">

                <span className="perfil-pedido-legenda">

                  Número do pedido

                </span>

                <strong className="perfil-pedido-numero">

                  {ultimoPedido.numero}

                </strong>

                <p>

                  {formatarData(ultimoPedido.data)}

                </p>

                <div className="perfil-pedido-informacoes">

                  <span>

                    {ultimoPedido.modalidade === "entrega"

                      ? "🚚 Entrega domiciliar"

                      : "🏪 Retirada presencial"

                    }

                  </span>

                  <span>Pedido simulado</span>

                </div>

                <div className="perfil-pedido-total">

                  <span>Total</span>

                  <strong>

                    {formatarMoeda(

                      ultimoPedido.totalCentavos

                    )}

                  </strong>

                </div>

                <Link

                  to={`/pedido/${encodeURIComponent(

                    ultimoPedido.numero

                  )}`}

                  className="cliente-botao-primario"

                >

                  Visualizar detalhes

                </Link>

              </article>

            ) : (

              <div className="perfil-estado-vazio">

                <span aria-hidden="true">🛒</span>

                <h3>Nenhum pedido associado</h3>

                <p>

                  Seus próximos pedidos vinculados

                  à conta aparecerão aqui.

                </p>

                <Link

                  to="/catalogo"

                  className="cliente-botao-primario"

                >

                  Explorar catálogo

                </Link>

              </div>

            )}

          </section>

        </div>

        {/* ====================================
            22. MENU LATERAL
            ==================================== */}

        <aside className="perfil-lateral">

          <section className="perfil-secao">

            <h2>Minha conta</h2>

            <nav

              className="perfil-menu"

              aria-label="Menu da conta"

            >

              <Link

                to="/perfil"

                className="perfil-menu-ativo"

                aria-current="page"

              >

                <span>👤 Meu perfil</span>

                <span>›</span>

              </Link>

              <Link to="/pedidos">

                <span>📦 Meus pedidos</span>

                <span>›</span>

              </Link>

              <Link to="/enderecos">

                <span>📍 Meus endereços</span>

                <span>›</span>

              </Link>

              <Link to="/favoritos">

                <span>❤️ Meus favoritos</span>

                <span>›</span>

              </Link>

              <Link to="/carrinho">

                <span>🛒 Meu carrinho</span>

                <span>›</span>

              </Link>

              <Link to="/catalogo">

                <span>🥬 Explorar catálogo</span>

                <span>›</span>

              </Link>

            </nav>

          </section>

          {/* ==================================
              23. INFORMACOES INSTITUCIONAIS
              ================================== */}

          <section className="perfil-secao perfil-comunidade">

            <span aria-hidden="true">🌱</span>

            <h2>Você faz parte dessa comunidade!</h2>

            <p>

              A AgroFeira busca aproximar consumidores

              e produtores locais, incentivando a

              agricultura familiar e o desenvolvimento

              sustentável de Paragominas.

            </p>

            <Link

              to="/catalogo"

              className="cliente-botao-secundario"

            >

              Conhecer os produtos

            </Link>

          </section>

          {/* ==================================
              24. ENCERRAR SESSAO
              ================================== */}

          <section className="perfil-secao perfil-sessao">

            <h2>Minha sessão</h2>

            <p>

              Encerre sua sessão neste navegador.

            </p>

            {!confirmarSaida ? (

              <button

                type="button"

                className="perfil-botao-sair"

                onClick={() => setConfirmarSaida(true)}

              >

                🚪 Sair da minha conta

              </button>

            ) : (

              <div className="perfil-confirmacao-saida">

                <strong>

                  Deseja realmente sair?

                </strong>

                <p>

                  Seus dados cadastrados continuarão

                  armazenados neste navegador.

                </p>

                <button

                  type="button"

                  className="perfil-botao-sair"

                  onClick={sairDaConta}

                >

                  Confirmar saída

                </button>

                <button

                  type="button"

                  className="cliente-botao-secundario"

                  onClick={() => setConfirmarSaida(false)}

                >

                  Permanecer conectado

                </button>

              </div>

            )}

          </section>

        </aside>

      </div>

      {/* ======================================
          25. AVISO ACADEMICO
          ====================================== */}

      <div className="cliente-aviso perfil-aviso">

        <span aria-hidden="true">ℹ️</span>

        <div>

          <strong>

            Ambiente de demonstração acadêmica

          </strong>

          <p>

            Os dados da conta são armazenados

            localmente no navegador. A identificação

            por e-mail não constitui autenticação

            segura. Utilize somente dados fictícios.

            Nenhuma compra ou cobrança real é realizada.

          </p>

        </div>

      </div>

      {/* ======================================
          26. RODAPE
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
   FIM DO ARQUIVO PERFIL.JSX
   AGROFEIRA - ETAPA 11.6
   ========================================== */
