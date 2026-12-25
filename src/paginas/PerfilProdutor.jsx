
/* ==========================================
   AGROFEIRA REACT
   PERFIL E CONFIGURACAO DO PRODUTOR
   ETAPA 12.11
   Arquivo: src/paginas/PerfilProdutor.jsx
   ========================================== */

import { useState } from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router";

import useProdutor from "../hooks/useProdutor.js";

/* ESTADOS BRASILEIROS */

const ESTADOS = [
  "AC", "AL", "AP", "AM", "BA",
  "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB",
  "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP",
  "SE", "TO",
];

const TIPOS_RETIRADA = [
  "Propriedade rural",
  "Feira municipal",
  "Mercado municipal",
  "Ponto comunitário",
  "Cooperativa",
  "Outro",
];

/* FUNCOES AUXILIARES */

function formatarValor(centavos = 0) {

  return (Number(centavos || 0) / 100)
    .toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
}

function converterValor(valor) {

  const texto = String(valor ?? "")
    .trim()
    .replace(",", ".");

  if (!/^\d+(\.\d{1,2})?$/.test(texto)) {
    return NaN;
  }

  return Math.round(Number(texto) * 100);
}

function formatarTelefone(valor) {

  const numeros = String(valor ?? "")
    .replace(/\D/g, "")
    .slice(0, 11);

  if (numeros.length <= 2) {
    return numeros;
  }

  const ddd = numeros.slice(0, 2);
  const restante = numeros.slice(2);

  if (restante.length <= 4) {
    return `(${ddd}) ${restante}`;
  }

  const divisao =
    numeros.length === 11 ? 5 : 4;

  return (
    `(${ddd}) ` +
    restante.slice(0, divisao) +
    "-" +
    restante.slice(divisao)
  );
}

function criarPerfil(produtor) {

  return {

    nome: produtor.nome || "",

    email: produtor.email || "",

    telefone: produtor.telefone || "",

    propriedade: produtor.propriedade || "",

    comunidade: produtor.comunidade || "",

    cidade: produtor.cidade || "Paragominas",

    uf: produtor.uf || "PA",

    descricao: produtor.descricao || "",

    foto: produtor.foto || "",

  };
}

function criarPonto() {

  return {

    id: `RET-${crypto.randomUUID()}`,

    nome: "",

    endereco: "",

    quando: "",

    tipo: "Propriedade rural",

    observacao: "",

    disponivel: true,

  };
}

/* ==========================================
   PROTECAO DA PAGINA
   ========================================== */

export default function PerfilProdutor() {

  const {
    autenticado,
    produtor,
  } = useProdutor();

  if (!autenticado || !produtor) {

    return (
      <Navigate
        to="/login-produtor"
        replace
      />
    );
  }

  return (
    <ConfiguracaoProdutor
      key={produtor.id}
      produtor={produtor}
    />
  );
}

/* ==========================================
   CONFIGURACAO INDIVIDUAL
   ========================================== */

function ConfiguracaoProdutor({ produtor }) {

  const navigate = useNavigate();

  const {
    indicadores,
    atualizarPerfil,
    atualizarLogistica,
    logout,
    erro: erroContexto,
  } = useProdutor();

  const [aba, setAba] =
    useState("perfil");

  const [perfil, setPerfil] =
    useState(() => criarPerfil(produtor));

  const [pedidoMinimo, setPedidoMinimo] =
    useState(
      (
        Number(produtor.pedidoMinimoCentavos || 0)
        / 100
      ).toFixed(2).replace(".", ",")
    );

  const [entregaDisponivel, setEntregaDisponivel] =
    useState(
      produtor.entregaDisponivel !== false
    );

  const [pontos, setPontos] =
    useState(
      () => (produtor.pontosRetirada || [])
        .map((ponto) => ({ ...ponto }))
    );

  const [mensagem, setMensagem] =
    useState("");

  const [erro, setErro] =
    useState("");

  const [erroFoto, setErroFoto] =
    useState("");

  const [processando, setProcessando] =
    useState(false);

  const [processandoFoto, setProcessandoFoto] =
    useState(false);

  const [perfilAlterado, setPerfilAlterado] =
    useState(false);

  const [logisticaAlterada, setLogisticaAlterada] =
    useState(false);

  /* ========================================
     ALTERAR ABAS
     ======================================== */

  function alterarAba(novaAba) {

    setAba(novaAba);
    setMensagem("");
    setErro("");
  }

  /* ========================================
     ATUALIZAR CAMPOS DO PERFIL
     ======================================== */

  function atualizarCampo(evento) {

    const { name, value } = evento.target;

    setPerfil((anterior) => ({

      ...anterior,

      [name]:
        name === "telefone"
          ? formatarTelefone(value)
          : value,

    }));

    setPerfilAlterado(true);
    setErro("");
    setMensagem("");

    if (name === "foto") {
      setErroFoto("");
    }
  }

  /* ========================================
     CARREGAR FOTOGRAFIA
     ======================================== */

  async function carregarFoto(evento) {

    const arquivo = evento.target.files?.[0];

    evento.target.value = "";

    if (!arquivo || processandoFoto) return;

    setErroFoto("");

    const formatos = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!formatos.includes(arquivo.type)) {

      setErroFoto(
        "Selecione uma imagem JPG, PNG ou WEBP."
      );

      return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {

      setErroFoto(
        "A imagem deve possuir até 5 MB."
      );

      return;
    }

    setProcessandoFoto(true);

    let urlTemporaria = "";

    try {

      urlTemporaria =
        URL.createObjectURL(arquivo);

      const imagem = new Image();

      await new Promise((resolve, reject) => {

        imagem.onload = resolve;

        imagem.onerror = () =>
          reject(new Error("Imagem inválida."));

        imagem.src = urlTemporaria;

      });

      const escala = Math.min(
        1,
        600 / Math.max(
          imagem.width,
          imagem.height
        )
      );

      const canvas =
        document.createElement("canvas");

      canvas.width = Math.max(
        1,
        Math.round(imagem.width * escala)
      );

      canvas.height = Math.max(
        1,
        Math.round(imagem.height * escala)
      );

      const contexto =
        canvas.getContext("2d");

      if (!contexto) {

        throw new Error(
          "Não foi possível processar a imagem."
        );
      }

      contexto.fillStyle = "#ffffff";

      contexto.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      contexto.drawImage(
        imagem,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const foto = canvas.toDataURL(
        "image/jpeg",
        0.75
      );

      if (foto.length > 300000) {

        throw new Error(
          "A fotografia processada ficou muito grande."
        );
      }

      setPerfil((anterior) => ({

        ...anterior,

        foto,

      }));

      setPerfilAlterado(true);
      setMensagem("");

    } catch (error) {

      setErroFoto(
        error.message ||
        "Não foi possível carregar a imagem."
      );

    } finally {

      if (urlTemporaria) {
        URL.revokeObjectURL(urlTemporaria);
      }

      setProcessandoFoto(false);
    }
  }

  function removerFoto() {

    setPerfil((anterior) => ({

      ...anterior,

      foto: "",

    }));

    setErroFoto("");
    setPerfilAlterado(true);
    setMensagem("");
  }

  /* ========================================
     SALVAR PERFIL
     ======================================== */

  function salvarPerfil(evento) {

    evento.preventDefault();

    if (
      processando ||
      processandoFoto ||
      erroContexto
    ) return;

    setErro("");
    setMensagem("");

    const nome = perfil.nome.trim();

    const email = perfil.email
      .trim()
      .toLowerCase();

    const propriedade =
      perfil.propriedade.trim();

    const telefone =
      perfil.telefone.replace(/\D/g, "");

    if (nome.length < 3) {

      setErro("Informe um nome válido.");

      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

      setErro("Informe um e-mail válido.");

      return;
    }

    if (propriedade.length < 2) {

      setErro(
        "Informe o nome da propriedade rural."
      );

      return;
    }

    if (
      telefone &&
      ![10, 11].includes(telefone.length)
    ) {

      setErro(
        "Informe um telefone válido com DDD."
      );

      return;
    }

    if (
      !perfil.cidade.trim() ||
      !ESTADOS.includes(perfil.uf)
    ) {

      setErro(
        "Informe uma cidade e um estado válidos."
      );

      return;
    }

    if (perfil.foto && erroFoto) {

      setErro("Corrija ou remova a fotografia.");

      return;
    }

    setProcessando(true);

    try {

      const resultado = atualizarPerfil({

        nome,

        email,

        telefone: perfil.telefone,

        propriedade,

        comunidade:
          perfil.comunidade.trim(),

        cidade:
          perfil.cidade.trim(),

        uf: perfil.uf,

        descricao:
          perfil.descricao.trim(),

        foto: perfil.foto,

      });

      if (!resultado.sucesso) {

        setErro(resultado.mensagem);

        return;
      }

      setPerfilAlterado(false);

      setMensagem(
        resultado.mensagem ||
        "Perfil atualizado com sucesso."
      );

    } catch (error) {

      console.error(error);

      setErro(
        "Não foi possível salvar o perfil."
      );

    } finally {

      setProcessando(false);

    }
  }

  /* ========================================
     GERENCIAR PONTOS DE RETIRADA
     ======================================== */

  function adicionarPonto() {

    setPontos((anteriores) => [

      ...anteriores,

      criarPonto(),

    ]);

    setLogisticaAlterada(true);
    setMensagem("");
    setErro("");
  }

  function atualizarPonto(id, campo, valor) {

    setPontos((anteriores) =>

      anteriores.map((ponto) =>

        ponto.id === id

          ? {
              ...ponto,
              [campo]: valor,
            }

          : ponto

      )
    );

    setLogisticaAlterada(true);
    setMensagem("");
    setErro("");
  }

  function removerPonto(id) {

    const ponto = pontos.find(
      (item) => item.id === id
    );

    const confirmar = window.confirm(

      `Deseja remover "${ponto?.nome || "este ponto"}"?\n\n` +

      "A remoção será aplicada ao salvar as configurações."

    );

    if (!confirmar) return;

    setPontos((anteriores) =>

      anteriores.filter(
        (item) => item.id !== id
      )

    );

    setLogisticaAlterada(true);
    setMensagem("");
    setErro("");
  }

  /* ========================================
     SALVAR CONFIGURACOES LOGISTICAS
     ======================================== */

  function salvarLogistica(evento) {

    evento.preventDefault();

    if (processando || erroContexto) return;

    setErro("");
    setMensagem("");

    const minimo =
      converterValor(pedidoMinimo);

    if (
      !Number.isSafeInteger(minimo) ||
      minimo < 0
    ) {

      setErro(
        "Informe um valor válido para o pedido mínimo."
      );

      return;
    }

    const pontosNormalizados = pontos.map(
      (ponto) => ({

        id: ponto.id,

        nome: ponto.nome.trim(),

        endereco: ponto.endereco.trim(),

        quando: ponto.quando.trim(),

        tipo: ponto.tipo,

        observacao:
          ponto.observacao.trim(),

        disponivel:
          ponto.disponivel !== false,

      })
    );

    const pontoInvalido =
      pontosNormalizados.find(

        (ponto) =>
          !ponto.nome ||
          !ponto.endereco

      );

    if (pontoInvalido) {

      setErro(
        "Preencha o nome e o endereço de todos os pontos de retirada."
      );

      return;
    }

    const possuiRetirada =
      pontosNormalizados.some(
        (ponto) => ponto.disponivel
      );

    if (!entregaDisponivel && !possuiRetirada) {

      const confirmar = window.confirm(

        "Nenhuma modalidade de atendimento ficará disponível.\n\n" +

        "Deseja salvar mesmo assim?"

      );

      if (!confirmar) return;
    }

    setProcessando(true);

    try {

      const resultado = atualizarLogistica({

        pedidoMinimoCentavos: minimo,

        entregaDisponivel,

        pontosRetirada: pontosNormalizados,

      });

      if (!resultado.sucesso) {

        setErro(resultado.mensagem);

        return;
      }

      setPontos(pontosNormalizados);

      setPedidoMinimo(
        (minimo / 100)
          .toFixed(2)
          .replace(".", ",")
      );

      setLogisticaAlterada(false);

      setMensagem(
        resultado.mensagem ||
        "Configurações logísticas atualizadas."
      );

    } catch (error) {

      console.error(error);

      setErro(
        "Não foi possível salvar as configurações."
      );

    } finally {

      setProcessando(false);

    }
  }

  /* ========================================
     RESTAURAR DADOS SALVOS
     ======================================== */

  function restaurarPerfil() {

    if (
      perfilAlterado &&
      !window.confirm(
        "Descartar as alterações não salvas?"
      )
    ) return;

    setPerfil(criarPerfil(produtor));

    setPerfilAlterado(false);

    setErroFoto("");
    setErro("");
    setMensagem("");
  }

  function restaurarLogistica() {

    if (
      logisticaAlterada &&
      !window.confirm(
        "Descartar as configurações não salvas?"
      )
    ) return;

    setPedidoMinimo(
      (
        Number(produtor.pedidoMinimoCentavos || 0)
        / 100
      ).toFixed(2).replace(".", ",")
    );

    setEntregaDisponivel(
      produtor.entregaDisponivel !== false
    );

    setPontos(
      (produtor.pontosRetirada || [])
        .map((ponto) => ({ ...ponto }))
    );

    setLogisticaAlterada(false);

    setErro("");
    setMensagem("");
  }

  /* ========================================
     ENCERRAR SESSAO
     ======================================== */

  function sairDaConta() {

    const aviso =
      perfilAlterado || logisticaAlterada

        ? "Existem alterações não salvas. Deseja sair mesmo assim?"

        : "Deseja sair da conta do produtor?";

    if (!window.confirm(aviso)) return;

    const resultado = logout();

    if (!resultado.sucesso) {

      setErro(resultado.mensagem);

      return;
    }

    navigate(
      "/login-produtor",
      { replace: true }
    );
  }

  /* ========================================
     INDICADORES DE LOGISTICA
     ======================================== */

  const pontosAtivos = pontos.filter(
    (ponto) => ponto.disponivel !== false
  ).length;

  const modalidadesAtivas =
    Number(entregaDisponivel) +
    Number(pontosAtivos > 0);

  /* ========================================
     INTERFACE PRINCIPAL
     ======================================== */

  return (
    <section className="pagina-produtor">

      <div className="produtor-gerenciamento">

        {/* CABECALHO */}

        <header className="produtor-painel-cabecalho">

          <div>

            <Link
              to="/painel-produtor"
              className="produtor-voltar"
            >
              ← Voltar ao dashboard
            </Link>

            <span className="produtor-painel-etiqueta">

              CONFIGURACOES DA CONTA

            </span>

            <h1>👨‍🌾 Meu perfil</h1>

            <p>
              Gerencie sua propriedade e suas
              modalidades de atendimento.
            </p>

          </div>

          <button
            type="button"
            className="produtor-botao-perigo"
            onClick={sairDaConta}
            disabled={
              processando || processandoFoto
            }
          >
            Sair da conta
          </button>

        </header>

        {/* IDENTIDADE DO PRODUTOR */}

        <section className="produtor-painel-cartao produtor-perfil-identidade">

          <div className="produtor-perfil-avatar">

            {produtor.foto ? (

              <img
                src={produtor.foto}
                alt={produtor.propriedade}
                style={{
                  width: "110px",
                  height: "110px",
                  objectFit: "cover",
                  borderRadius: "50%",
                }}
              />

            ) : (

              <span>👨‍🌾</span>

            )}

          </div>

          <div>

            <span className="produtor-painel-etiqueta">

              AGRICULTURA FAMILIAR

            </span>

            <h2>{produtor.propriedade}</h2>

            <p>{produtor.nome}</p>

            <p>

              📍 {produtor.cidade} — {produtor.uf}

            </p>

            <small>
              Conta demonstrativa do produtor
            </small>

          </div>

        </section>

        {/* INDICADORES */}

        <section className="produtor-indicadores">

          {[
            {
              icone: "🥬",
              titulo: "Produtos cadastrados",
              valor: indicadores.totalProdutos,
            },
            {
              icone: "📋",
              titulo: "Pedidos recebidos",
              valor: indicadores.totalPedidos,
            },
            {
              icone: "📍",
              titulo: "Pontos de retirada salvos",
              valor:
                (produtor.pontosRetirada || [])
                  .filter(
                    (ponto) => ponto.disponivel !== false
                  ).length,
            },
            {
              icone: "💰",
              titulo: "Pedido mínimo salvo",
              valor: formatarValor(
                produtor.pedidoMinimoCentavos
              ),
            },
          ].map((item) => (

            <article
              key={item.titulo}
              className="produtor-indicador"
            >

              <div className="produtor-indicador-icone">

                {item.icone}

              </div>

              <div className="produtor-indicador-info">

                <span>{item.titulo}</span>

                <strong>{item.valor}</strong>

              </div>

            </article>

          ))}

        </section>

        {/* NAVEGACAO POR ABAS */}

        <nav
          className="produtor-perfil-abas"
          aria-label="Configurações do produtor"
        >

          {[
            {
              id: "perfil",
              texto: "👨‍🌾 Dados pessoais",
            },
            {
              id: "logistica",
              texto: "🚚 Entrega e retirada",
            },
            {
              id: "conta",
              texto: "⚙️ Minha conta",
            },
          ].map((item) => (

            <button
              key={item.id}
              type="button"
              className={
                aba === item.id
                  ? "produtor-aba aba-ativa"
                  : "produtor-aba"
              }
              aria-pressed={aba === item.id}
              onClick={() =>
                alterarAba(item.id)
              }
              disabled={
                processando || processandoFoto
              }
            >

              {item.texto}

            </button>

          ))}

        </nav>

        {/* MENSAGENS */}

        {(erro || erroContexto) && (

          <div
            className="produtor-mensagem-erro"
            role="alert"
          >

            ⚠️ {erro || erroContexto}

          </div>

        )}

        {mensagem && (

          <div
            className="produtor-mensagem"
            role="status"
          >

            ✓ {mensagem}

          </div>

        )}

        {/* ==================================
            ABA DE DADOS PESSOAIS
            ================================== */}

        {aba === "perfil" && (

          <form
            className="produtor-formulario"
            onSubmit={salvarPerfil}
            noValidate
          >

            <fieldset
              disabled={
                processando || processandoFoto
              }
            >

              <div className="produtor-editor-layout">

                <div className="produtor-editor-conteudo">

                  <section className="produtor-painel-cartao">

                    <h2>👨‍🌾 Dados do produtor</h2>

                    <div className="produtor-campo">

                      <label htmlFor="perfil-nome">

                        Nome completo *

                      </label>

                      <input
                        id="perfil-nome"
                        name="nome"
                        type="text"
                        value={perfil.nome}
                        onChange={atualizarCampo}
                        maxLength={120}
                        required
                      />

                    </div>

                    <div className="produtor-campo">

                      <label htmlFor="perfil-email">

                        E-mail *

                      </label>

                      <input
                        id="perfil-email"
                        name="email"
                        type="email"
                        value={perfil.email}
                        onChange={atualizarCampo}
                        required
                      />

                      <small>

                        Utilizado para o acesso
                        demonstrativo à conta.

                      </small>

                    </div>

                    <div className="produtor-campo">

                      <label htmlFor="perfil-telefone">

                        Telefone

                      </label>

                      <input
                        id="perfil-telefone"
                        name="telefone"
                        type="tel"
                        value={perfil.telefone}
                        onChange={atualizarCampo}
                        placeholder="(91) 99999-9999"
                      />

                    </div>

                  </section>

                  {/* PROPRIEDADE */}

                  <section className="produtor-painel-cartao">

                    <h2>🏡 Propriedade rural</h2>

                    <div className="produtor-campo">

                      <label htmlFor="perfil-propriedade">

                        Nome da propriedade *

                      </label>

                      <input
                        id="perfil-propriedade"
                        name="propriedade"
                        type="text"
                        value={perfil.propriedade}
                        onChange={atualizarCampo}
                        maxLength={120}
                        required
                      />

                    </div>

                    <div className="produtor-campo">

                      <label htmlFor="perfil-comunidade">

                        Comunidade ou localidade

                      </label>

                      <input
                        id="perfil-comunidade"
                        name="comunidade"
                        type="text"
                        value={perfil.comunidade}
                        onChange={atualizarCampo}
                        placeholder="Nome da comunidade rural"
                        maxLength={120}
                      />

                    </div>

                    <div className="produtor-linha-campos">

                      <div className="produtor-campo">

                        <label htmlFor="perfil-cidade">

                          Município *

                        </label>

                        <input
                          id="perfil-cidade"
                          name="cidade"
                          type="text"
                          value={perfil.cidade}
                          onChange={atualizarCampo}
                          required
                        />

                      </div>

                      <div className="produtor-campo">

                        <label htmlFor="perfil-uf">

                          Estado *

                        </label>

                        <select
                          id="perfil-uf"
                          name="uf"
                          value={perfil.uf}
                          onChange={atualizarCampo}
                        >

                          {ESTADOS.map((estado) => (

                            <option
                              key={estado}
                              value={estado}
                            >

                              {estado}

                            </option>

                          ))}

                        </select>

                      </div>

                    </div>

                    <div className="produtor-campo">

                      <label htmlFor="perfil-descricao">

                        História da propriedade

                      </label>

                      <textarea
                        id="perfil-descricao"
                        name="descricao"
                        rows={6}
                        maxLength={1500}
                        value={perfil.descricao}
                        onChange={atualizarCampo}
                        placeholder="Conte sobre a produção, a história da família e as práticas agrícolas."
                      />

                      <small>

                        {perfil.descricao.length}/1500
                        caracteres

                      </small>

                    </div>

                  </section>

                </div>

                {/* FOTOGRAFIA */}

                <aside className="produtor-editor-lateral">

                  <section className="produtor-painel-cartao">

                    <h2>📷 Fotografia</h2>

                    <div className="produtor-foto-preview">

                      {perfil.foto && !erroFoto ? (

                        <img
                          src={perfil.foto}
                          alt="Fotografia da propriedade"
                          onError={() =>
                            setErroFoto(
                              "Não foi possível exibir a imagem."
                            )
                          }
                          style={{
                            width: "100%",
                            maxHeight: "260px",
                            objectFit: "cover",
                            borderRadius: "12px",
                          }}
                        />

                      ) : (

                        <div className="produtor-estado-vazio">

                          <span>🏡</span>

                          <p>
                            Nenhuma fotografia disponível.
                          </p>

                        </div>

                      )}

                    </div>

                    <div className="produtor-campo">

                      <label htmlFor="perfil-foto">

                        Selecionar fotografia

                      </label>

                      <input
                        id="perfil-foto"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={carregarFoto}
                        disabled={processandoFoto}
                      />

                      <small>

                        JPG, PNG ou WEBP.
                        Até 5 MB antes da compressão.

                      </small>

                    </div>

                    {processandoFoto && (

                      <p role="status">

                        Processando fotografia...

                      </p>

                    )}

                    {erroFoto && (

                      <p
                        className="produtor-mensagem-erro"
                        role="alert"
                      >

                        {erroFoto}

                      </p>

                    )}

                    {perfil.foto && (

                      <button
                        type="button"
                        className="produtor-botao-perigo"
                        onClick={removerFoto}
                      >

                        Remover fotografia

                      </button>

                    )}

                  </section>

                  {/* PREVIA */}

                  <section className="produtor-painel-cartao">

                    <h2>👁️ Prévia do perfil</h2>

                    <span className="produtor-painel-etiqueta">

                      PRODUTOR RURAL

                    </span>

                    <h3>

                      {perfil.propriedade ||
                        "Nome da propriedade"}

                    </h3>

                    <p>{perfil.nome}</p>

                    <p>

                      📍 {perfil.comunidade
                        ? `${perfil.comunidade}, `
                        : ""}

                      {perfil.cidade} — {perfil.uf}

                    </p>

                    <p>

                      {perfil.descricao ||
                        "A história da propriedade aparecerá aqui."}

                    </p>

                  </section>

                </aside>

              </div>

            </fieldset>

            <div className="produtor-formulario-acoes">

              <button
                type="submit"
                className="produtor-botao-primario"
                disabled={
                  processando ||
                  processandoFoto ||
                  !perfilAlterado ||
                  Boolean(erroContexto)
                }
              >

                {processando
                  ? "Salvando..."
                  : "💾 Salvar perfil"}

              </button>

              <button
                type="button"
                className="produtor-botao-secundario"
                onClick={restaurarPerfil}
                disabled={
                  processando || processandoFoto
                }
              >

                Descartar alterações

              </button>

            </div>

            {perfilAlterado && (

              <small>

                Existem alterações ainda não salvas.

              </small>

            )}

          </form>

        )}

        {/* ==================================
            ABA DE LOGISTICA
            ================================== */}

        {aba === "logistica" && (

          <form
            className="produtor-formulario"
            onSubmit={salvarLogistica}
            noValidate
          >

            <fieldset disabled={processando}>

              <section className="produtor-painel-cartao">

                <h2>💰 Pedido mínimo</h2>

                <p>

                  Defina o valor mínimo de compra
                  dos produtos da sua propriedade.

                </p>

                <div className="produtor-campo">

                  <label htmlFor="pedido-minimo">

                    Valor mínimo do pedido (R$)

                  </label>

                  <input
                    id="pedido-minimo"
                    type="text"
                    inputMode="decimal"
                    value={pedidoMinimo}
                    placeholder="50,00"
                    onChange={(evento) => {

                      setPedidoMinimo(
                        evento.target.value
                      );

                      setLogisticaAlterada(true);
                      setErro("");
                      setMensagem("");

                    }}
                  />

                  <small>

                    Informe 0,00 caso não deseje
                    exigir um valor mínimo.

                  </small>

                </div>

              </section>

              {/* ENTREGA */}

              <section className="produtor-painel-cartao">

                <h2>🚚 Entrega em domicílio</h2>

                <label className="produtor-checkbox">

                  <input
                    type="checkbox"
                    checked={entregaDisponivel}
                    onChange={(evento) => {

                      setEntregaDisponivel(
                        evento.target.checked
                      );

                      setLogisticaAlterada(true);
                      setMensagem("");
                      setErro("");

                    }}
                  />

                  <span>

                    Disponibilizar entrega
                    para os clientes.

                  </span>

                </label>

                <div className="produtor-aviso">

                  <strong>

                    {entregaDisponivel
                      ? "✓ Entrega habilitada"
                      : "Entrega desabilitada"}

                  </strong>

                  <p>

                    A área atendida e o valor do
                    frete seguem as regras gerais
                    do checkout do AgroFeira.

                  </p>

                </div>

              </section>

              {/* PONTOS DE RETIRADA */}

              <section className="produtor-painel-cartao">

                <div className="produtor-cartao-cabecalho">

                  <div>

                    <h2>📍 Pontos de retirada</h2>

                    <p>

                      Cadastre locais onde os clientes
                      poderão retirar seus pedidos.

                    </p>

                  </div>

                  <button
                    type="button"
                    className="produtor-botao-primario"
                    onClick={adicionarPonto}
                  >

                    ➕ Adicionar ponto

                  </button>

                </div>

                {pontos.length === 0 && (

                  <div className="produtor-estado-vazio">

                    <span>📍</span>

                    <h3>

                      Nenhum ponto cadastrado

                    </h3>

                    <p>

                      Adicione uma propriedade, feira,
                      mercado ou outro local de retirada.

                    </p>

                  </div>

                )}

                <div className="produtor-pontos-lista">

                  {pontos.map((ponto, indice) => (

                    <article
                      key={ponto.id}
                      className="produtor-ponto-cartao"
                    >

                      <div className="produtor-cartao-cabecalho">

                        <h3>

                          📍 Ponto de retirada {indice + 1}

                        </h3>

                        <span
                          className={
                            ponto.disponivel
                              ? "produtor-status status-disponivel"
                              : "produtor-status status-inativo"
                          }
                        >

                          {ponto.disponivel
                            ? "Disponível"
                            : "Indisponível"}

                        </span>

                      </div>

                      <div className="produtor-campo">

                        <label htmlFor={`ponto-nome-${ponto.id}`}>

                          Nome do local *

                        </label>

                        <input
                          id={`ponto-nome-${ponto.id}`}
                          type="text"
                          value={ponto.nome}
                          placeholder="Ex.: Feira Municipal"
                          maxLength={120}
                          onChange={(evento) =>
                            atualizarPonto(
                              ponto.id,
                              "nome",
                              evento.target.value
                            )
                          }
                          required
                        />

                      </div>

                      <div className="produtor-campo">

                        <label htmlFor={`ponto-tipo-${ponto.id}`}>

                          Tipo de ponto

                        </label>

                        <select
                          id={`ponto-tipo-${ponto.id}`}
                          value={ponto.tipo}
                          onChange={(evento) =>
                            atualizarPonto(
                              ponto.id,
                              "tipo",
                              evento.target.value
                            )
                          }
                        >

                          {Array.from(
                            new Set([
                              ...TIPOS_RETIRADA,
                              ponto.tipo,
                            ])
                          ).map((tipo) => (

                            <option
                              key={tipo}
                              value={tipo}
                            >

                              {tipo}

                            </option>

                          ))}

                        </select>

                      </div>

                      <div className="produtor-campo">

                        <label htmlFor={`ponto-endereco-${ponto.id}`}>

                          Endereço ou localização *

                        </label>

                        <textarea
                          id={`ponto-endereco-${ponto.id}`}
                          rows={2}
                          maxLength={300}
                          value={ponto.endereco}
                          placeholder="Rua, número, bairro ou referência"
                          onChange={(evento) =>
                            atualizarPonto(
                              ponto.id,
                              "endereco",
                              evento.target.value
                            )
                          }
                          required
                        />

                      </div>

                      <div className="produtor-campo">

                        <label htmlFor={`ponto-quando-${ponto.id}`}>

                          Dias e horários

                        </label>

                        <input
                          id={`ponto-quando-${ponto.id}`}
                          type="text"
                          value={ponto.quando}
                          placeholder="Sábados, das 7h às 12h"
                          maxLength={150}
                          onChange={(evento) =>
                            atualizarPonto(
                              ponto.id,
                              "quando",
                              evento.target.value
                            )
                          }
                        />

                      </div>

                      <div className="produtor-campo">

                        <label htmlFor={`ponto-obs-${ponto.id}`}>

                          Observações

                        </label>

                        <textarea
                          id={`ponto-obs-${ponto.id}`}
                          rows={3}
                          maxLength={400}
                          value={ponto.observacao}
                          placeholder="Orientações para retirada"
                          onChange={(evento) =>
                            atualizarPonto(
                              ponto.id,
                              "observacao",
                              evento.target.value
                            )
                          }
                        />

                      </div>

                      <label className="produtor-checkbox">

                        <input
                          type="checkbox"
                          checked={
                            ponto.disponivel !== false
                          }
                          onChange={(evento) =>
                            atualizarPonto(
                              ponto.id,
                              "disponivel",
                              evento.target.checked
                            )
                          }
                        />

                        <span>

                          Disponibilizar este ponto
                          para retirada.

                        </span>

                      </label>

                      <button
                        type="button"
                        className="produtor-botao-perigo"
                        onClick={() =>
                          removerPonto(ponto.id)
                        }
                      >

                        Remover ponto

                      </button>

                    </article>

                  ))}

                </div>

              </section>

              {/* RESUMO LOGISTICO */}

              <section className="produtor-painel-cartao">

                <h2>📊 Resumo das configurações</h2>

                <div className="produtor-pedido-resumo">

                  <div>

                    <span>Pedido mínimo</span>

                    <strong>

                      {Number.isSafeInteger(
                        converterValor(pedidoMinimo)
                      )
                        ? formatarValor(
                            converterValor(pedidoMinimo)
                          )
                        : "Valor inválido"}

                    </strong>

                  </div>

                  <div>

                    <span>Entrega</span>

                    <strong>

                      {entregaDisponivel
                        ? "Habilitada"
                        : "Desabilitada"}

                    </strong>

                  </div>

                  <div>

                    <span>Pontos ativos</span>

                    <strong>{pontosAtivos}</strong>

                  </div>

                  <div>

                    <span>Modalidades disponíveis</span>

                    <strong>

                      {modalidadesAtivas} de 2

                    </strong>

                  </div>

                </div>

                {modalidadesAtivas === 0 && (

                  <div className="produtor-mensagem-erro">

                    ⚠️ Nenhuma modalidade de
                    atendimento está disponível.

                  </div>

                )}

              </section>

            </fieldset>

            <div className="produtor-formulario-acoes">

              <button
                type="submit"
                className="produtor-botao-primario"
                disabled={
                  processando ||
                  !logisticaAlterada ||
                  Boolean(erroContexto)
                }
              >

                {processando
                  ? "Salvando..."
                  : "💾 Salvar configurações"}

              </button>

              <button
                type="button"
                className="produtor-botao-secundario"
                onClick={restaurarLogistica}
                disabled={processando}
              >

                Descartar alterações

              </button>

            </div>

            {logisticaAlterada && (

              <small>

                Existem configurações ainda não salvas.

              </small>

            )}

          </form>

        )}

        {/* ==================================
            ABA DE CONTA
            ================================== */}

        {aba === "conta" && (

          <>

            <section className="produtor-painel-cartao">

              <h2>⚙️ Informações da conta</h2>

              <div className="produtor-campo">

                <label>Identificador do produtor</label>

                <p
                  style={{
                    overflowWrap: "anywhere",
                  }}
                >

                  {produtor.id}

                </p>

              </div>

              <div className="produtor-campo">

                <label>Tipo de perfil</label>

                <p>Produtor rural</p>

              </div>

              <div className="produtor-campo">

                <label>E-mail cadastrado</label>

                <p>{produtor.email}</p>

              </div>

              <div className="produtor-campo">

                <label>Data de cadastro</label>

                <p>

                  {produtor.criadoEm

                    ? new Date(produtor.criadoEm)
                        .toLocaleString("pt-BR")

                    : "Não informada"}

                </p>

              </div>

              <div className="produtor-campo">

                <label>Última atualização</label>

                <p>

                  {produtor.atualizadoEm

                    ? new Date(produtor.atualizadoEm)
                        .toLocaleString("pt-BR")

                    : "Não informada"}

                </p>

              </div>

              <div className="produtor-campo">

                <label>Situação da conta</label>

                <p>

                  {produtor.ativo !== false
                    ? "✓ Conta ativa"
                    : "Conta inativa"}

                </p>

              </div>

            </section>

            <section className="produtor-painel-cartao">

              <h2>🔒 Privacidade e armazenamento</h2>

              <p>

                O AgroFeira utiliza armazenamento
                local do navegador neste protótipo.

              </p>

              <p>

                O acesso por e-mail é demonstrativo
                e não constitui autenticação segura
                para utilização comercial.

              </p>

              <p>

                Não utilize senhas, documentos pessoais
                ou informações reais de terceiros.

              </p>

              <div className="produtor-aviso">

                <strong>

                  Ambiente acadêmico

                </strong>

                <p>

                  Os registros podem ser perdidos
                  caso os dados do navegador sejam
                  apagados.

                </p>

              </div>

            </section>

            <section className="produtor-painel-cartao">

              <h2>🚪 Encerrar sessão</h2>

              <p>

                Seus registros salvos permanecerão
                armazenados neste navegador.

              </p>

              <button
                type="button"
                className="produtor-botao-perigo"
                onClick={sairDaConta}
              >

                Sair da conta do produtor

              </button>

            </section>

          </>

        )}

        {/* NAVEGACAO COMPLEMENTAR */}

        <section className="produtor-painel-cartao">

          <h2>Outras ferramentas</h2>

          <div className="produtor-atalhos">

            <Link
              to="/painel-produtor/produtos"
              className="produtor-atalho"
            >

              <span>🥬</span>

              <strong>Meus produtos</strong>

              <small>Gerenciar catálogo</small>

            </Link>

            <Link
              to="/painel-produtor/estoque"
              className="produtor-atalho"
            >

              <span>📦</span>

              <strong>Controle de estoque</strong>

              <small>Gerenciar quantidades</small>

            </Link>

            <Link
              to="/painel-produtor/pedidos"
              className="produtor-atalho"
            >

              <span>📋</span>

              <strong>Pedidos recebidos</strong>

              <small>Acompanhar atendimentos</small>

            </Link>

            <Link
              to="/painel-produtor"
              className="produtor-atalho"
            >

              <span>📊</span>

              <strong>Dashboard</strong>

              <small>Indicadores da propriedade</small>

            </Link>

          </div>

        </section>

        <footer className="produtor-painel-rodape">

          <strong>AgroFeira</strong>

          <p>

            Valorizando a agricultura familiar
            e os produtores locais.

          </p>

          <small>Paragominas — Pará</small>

        </footer>

      </div>

    </section>
  );
}

/* ==========================================
   FIM DO PERFIL DO PRODUTOR
   AGROFEIRA REACT - ETAPA 12.11
   ========================================== */
