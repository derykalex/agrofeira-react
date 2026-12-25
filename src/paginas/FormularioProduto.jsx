
/* ==========================================
   AGROFEIRA REACT
   CADASTRO E EDICAO DE PRODUTOS
   ETAPA 12.8
   Arquivo: src/paginas/FormularioProduto.jsx
   ========================================== */

import { useState } from "react";

import {
  Link,
  Navigate,
  useNavigate,
  useParams,
} from "react-router";

import useProdutor from "../hooks/useProdutor.js";
import useApi from "../hooks/useApi.js";
import { API_BASE } from "../api.js";

/* MESES DO ANO */

const MESES = [
  { id: 1, nome: "Janeiro", sigla: "JAN" },
  { id: 2, nome: "Fevereiro", sigla: "FEV" },
  { id: 3, nome: "Março", sigla: "MAR" },
  { id: 4, nome: "Abril", sigla: "ABR" },
  { id: 5, nome: "Maio", sigla: "MAI" },
  { id: 6, nome: "Junho", sigla: "JUN" },
  { id: 7, nome: "Julho", sigla: "JUL" },
  { id: 8, nome: "Agosto", sigla: "AGO" },
  { id: 9, nome: "Setembro", sigla: "SET" },
  { id: 10, nome: "Outubro", sigla: "OUT" },
  { id: 11, nome: "Novembro", sigla: "NOV" },
  { id: 12, nome: "Dezembro", sigla: "DEZ" },
];

/* UNIDADES DE VENDA */

const UNIDADES = [
  "kg",
  "g",
  "litro",
  "ml",
  "unidade",
  "maço",
  "dúzia",
  "bandeja",
  "pacote",
  "garrafa",
  "saco",
  "caixa",
  "cacho",
  "pote",
];

/* FUNCOES AUXILIARES */

function formatarValor(centavos = 0) {

  return (Number(centavos || 0) / 100)
    .toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
}

function converterPreco(valor) {

  const texto = String(valor ?? "")
    .trim()
    .replace(",", ".");

  if (!/^\d+(\.\d{1,2})?$/.test(texto)) {
    return NaN;
  }

  return Math.round(Number(texto) * 100);
}

function converterQuantidade(valor) {

  const texto = String(valor ?? "")
    .trim()
    .replace(",", ".");

  if (!/^\d+(\.\d{1,6})?$/.test(texto)) {
    return NaN;
  }

  return Number(texto);
}

/* FORMULARIO INICIAL */

function criarFormulario(produto) {

  return {

    nome: produto?.nome ?? "",

    variedade: produto?.variedade ?? "",

    categoria: String(
      produto?.categoria ?? ""
    ),

    categoriaNome:
      produto?.categoriaNome ?? "",

    descricao: produto?.descricao ?? "",

    conservacao: produto?.conservacao ?? "",

    preco: produto
      ? (Number(produto.precoCentavos) / 100)
          .toFixed(2)
          .replace(".", ",")
      : "",

    estoque: String(
      produto?.estoque ?? "0"
    ),

    estoqueMinimo: String(
      produto?.estoqueMinimo ?? "5"
    ),

    unidadeNome:
      produto?.unidadeNome ?? "kg",

    passo: String(
      produto?.unidadeDetalhe?.passo ?? 1
    ),

    fracionavel: Boolean(
      produto?.unidadeDetalhe?.fracionavel
    ),

    foto: produto?.foto ?? "",

    fotoAlt: produto?.fotoAlt ?? "",

    safra: Array.isArray(produto?.safra)
      ? produto.safra
          .map(Number)
          .filter(
            (mes) =>
              Number.isInteger(mes) &&
              mes >= 1 &&
              mes <= 12
          )
      : [],

    disponivel:
      produto?.disponivel !== false,

  };
}

/* ==========================================
   COMPONENTE PRINCIPAL
   ========================================== */

export default function FormularioProduto() {

  const { id } = useParams();

  const {
    autenticado,
    produtor,
    produtos,
  } = useProdutor();

  if (!autenticado || !produtor) {

    return (
      <Navigate
        to="/login-produtor"
        replace
      />
    );

  }

  const editando = Boolean(id);

  const produto = editando
    ? produtos.find(
        (item) => String(item.id) === String(id)
      )
    : null;

  if (editando && !produto) {

    return (
      <section className="pagina-produtor">

        <div className="produtor-estado-vazio">

          <span>🔎</span>

          <h1>Produto indisponível</h1>

          <p>
            O produto não foi encontrado
            entre os registros da sua propriedade.
          </p>

          <Link
            to="/painel-produtor/produtos"
            className="produtor-botao-primario"
          >
            Voltar aos meus produtos
          </Link>

        </div>

      </section>
    );

  }

  return (
    <EditorProduto
      key={`${produtor.id}-${id || "novo"}`}
      produtor={produtor}
      produto={produto}
      editando={editando}
    />
  );
}

/* ==========================================
   EDITOR DO PRODUTO
   ========================================== */

function EditorProduto({
  produtor,
  produto,
  editando,
}) {

  const navigate = useNavigate();

  const {
    adicionarProduto,
    atualizarProduto,
    erro: erroContexto,
  } = useProdutor();

  /* CONSULTAR CATEGORIAS DO CATALOGO */

  const {
    dados: dadosCategorias,
    carregando: carregandoCategorias,
    erro: erroCategorias,
    tentarNovamente,
  } = useApi(
    `${API_BASE}/categorias.json`
  );

  const categoriasOriginais =
    Array.isArray(dadosCategorias)
      ? dadosCategorias
      : Array.isArray(dadosCategorias?.categorias)
        ? dadosCategorias.categorias
        : [];

  const categorias = categoriasOriginais
    .filter(
      (item) =>
        item &&
        item.id != null &&
        item.nome
    )
    .map((item) => ({
      id: String(item.id),
      nome: String(item.nome),
    }));

  const [formulario, setFormulario] =
    useState(() => criarFormulario(produto));

  const [erro, setErro] = useState("");

  const [erroFoto, setErroFoto] =
    useState("");

  const [processando, setProcessando] =
    useState(false);

  const [processandoFoto, setProcessandoFoto] =
    useState(false);

  const [alterado, setAlterado] =
    useState(false);

  const [modoFoto, setModoFoto] =
    useState("arquivo");

  /* PRESERVAR CATEGORIA EXISTENTE */

  if (
    formulario.categoria &&
    !categorias.some(
      (item) => item.id === formulario.categoria
    )
  ) {

    categorias.push({
      id: formulario.categoria,
      nome:
        formulario.categoriaNome ||
        formulario.categoria,
    });

  }

  /* ATUALIZAR CAMPOS */

  function atualizarCampo(evento) {

    const {
      name,
      value,
      type,
      checked,
    } = evento.target;

    setFormulario((anterior) => {

      const atualizado = {
        ...anterior,

        [name]:
          type === "checkbox"
            ? checked
            : value,
      };

      if (name === "categoria") {

        const selecionada = categorias.find(
          (item) => item.id === value
        );

        atualizado.categoriaNome =
          selecionada?.nome || "";

      }

      if (name === "fracionavel" && !checked) {
        atualizado.passo = "1";
      }

      return atualizado;

    });

    setAlterado(true);
    setErro("");

    if (name === "foto") {
      setErroFoto("");
    }
  }

  /* ========================================
     CALENDARIO DE SAFRA
     ======================================== */

  function alternarMes(mes) {

    setFormulario((anterior) => {

      const selecionado =
        anterior.safra.includes(mes);

      const safra = selecionado
        ? anterior.safra.filter(
            (item) => item !== mes
          )
        : [...anterior.safra, mes];

      return {
        ...anterior,
        safra: safra.sort((a, b) => a - b),
      };

    });

    setAlterado(true);
    setErro("");
  }

  function selecionarTodosMeses() {

    setFormulario((anterior) => ({
      ...anterior,
      safra: MESES.map((mes) => mes.id),
    }));

    setAlterado(true);
    setErro("");
  }

  function limparSafra() {

    setFormulario((anterior) => ({
      ...anterior,
      safra: [],
    }));

    setAlterado(true);
    setErro("");
  }

  /* ========================================
     PROCESSAR FOTOGRAFIA
     ======================================== */

  async function carregarFoto(evento) {

    const arquivo = evento.target.files?.[0];

    evento.target.value = "";

    if (!arquivo) return;

    setErroFoto("");

    const formatosPermitidos = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      !formatosPermitidos.includes(arquivo.type)
    ) {

      setErroFoto(
        "Selecione uma imagem JPG, PNG ou WEBP."
      );

      return;
    }

    if (arquivo.size > 5 * 1024 * 1024) {

      setErroFoto(
        "A imagem original deve ter até 5 MB."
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
          reject(
            new Error("Imagem inválida.")
          );

        imagem.src = urlTemporaria;

      });

      const limite = 800;

      const escala = Math.min(
        1,
        limite / Math.max(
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

      if (foto.length > 400000) {

        throw new Error(
          "A imagem processada ficou muito grande."
        );

      }

      setFormulario((anterior) => ({
        ...anterior,

        foto,

        fotoAlt:
          anterior.fotoAlt ||
          anterior.nome ||
          "Fotografia do produto",
      }));

      setAlterado(true);

    } catch (error) {

      console.error(error);

      setErroFoto(
        error.message ||
        "Não foi possível carregar a fotografia."
      );

    } finally {

      if (urlTemporaria) {
        URL.revokeObjectURL(urlTemporaria);
      }

      setProcessandoFoto(false);
    }
  }

  /* REMOVER FOTO */

  function removerFoto() {

    setFormulario((anterior) => ({
      ...anterior,
      foto: "",
      fotoAlt: "",
    }));

    setErroFoto("");
    setAlterado(true);
  }

  /* ========================================
     VALIDAR FORMULARIO
     ======================================== */

  function validarFormulario() {

    if (formulario.nome.trim().length < 2) {
      return "Informe o nome do produto.";
    }

    if (
      !formulario.categoria ||
      !categorias.some(
        (item) =>
          item.id === formulario.categoria
      )
    ) {
      return "Selecione uma categoria válida.";
    }

    if (formulario.descricao.trim().length < 5) {
      return "Informe uma descrição do produto.";
    }

    if (!formulario.unidadeNome.trim()) {
      return "Informe a unidade de venda.";
    }

    const preco =
      converterPreco(formulario.preco);

    if (
      !Number.isSafeInteger(preco) ||
      preco <= 0
    ) {
      return "Informe um preço válido, maior que zero.";
    }

    const estoque =
      converterQuantidade(formulario.estoque);

    if (
      !Number.isFinite(estoque) ||
      estoque < 0
    ) {
      return "Informe um estoque válido.";
    }

    const minimo =
      converterQuantidade(
        formulario.estoqueMinimo
      );

    if (
      !Number.isFinite(minimo) ||
      minimo < 0
    ) {
      return "Informe um estoque mínimo válido.";
    }

    const passo =
      converterQuantidade(formulario.passo);

    if (
      !Number.isFinite(passo) ||
      passo <= 0
    ) {
      return "Informe um intervalo de venda válido.";
    }

    if (
      !formulario.fracionavel &&
      !Number.isInteger(estoque)
    ) {
      return "O estoque deve ser inteiro para esta unidade.";
    }

    if (
      !formulario.fracionavel &&
      passo !== 1
    ) {
      return "O intervalo deve ser 1 para vendas inteiras.";
    }

    if (
      Math.abs(
        estoque / passo -
        Math.round(estoque / passo)
      ) > 0.000001
    ) {
      return "O estoque deve respeitar o intervalo de venda.";
    }

    if (formulario.safra.length === 0) {
      return "Selecione pelo menos um mês de safra.";
    }

    if (formulario.foto.trim()) {

      const foto = formulario.foto.trim();

      const imagemLocal =
        /^data:image\/jpeg;base64,/.test(foto);

      let enderecoValido = false;

      try {

        const url = new URL(foto);

        enderecoValido =
          url.protocol === "https:";

      } catch {
        enderecoValido = false;
      }

      if (
        !imagemLocal &&
        !enderecoValido &&
        foto !== produto?.foto
      ) {

        return (
          "Utilize uma fotografia enviada " +
          "ou um endereço HTTPS válido."
        );

      }

      if (foto.length > 400000) {
        return "A fotografia excede o limite permitido.";
      }

      if (erroFoto) {
        return "Corrija ou remova a fotografia.";
      }

    }

    return "";
  }

  /* ========================================
     SALVAR PRODUTO
     ======================================== */

  function salvarProduto(evento) {

    evento.preventDefault();

    if (
      processando ||
      processandoFoto ||
      erroContexto
    ) return;

    setErro("");

    const erroValidacao =
      validarFormulario();

    if (erroValidacao) {

      setErro(erroValidacao);
      return;

    }

    const dados = {

      nome: formulario.nome.trim(),

      variedade:
        formulario.variedade.trim(),

      categoria: formulario.categoria,

      categoriaNome:
        formulario.categoriaNome,

      descricao:
        formulario.descricao.trim(),

      conservacao:
        formulario.conservacao.trim(),

      precoCentavos:
        converterPreco(formulario.preco),

      estoque:
        converterQuantidade(formulario.estoque),

      estoqueMinimo:
        converterQuantidade(
          formulario.estoqueMinimo
        ),

      unidadeNome:
        formulario.unidadeNome.trim(),

      unidadeDetalhe: {

        passo:
          converterQuantidade(formulario.passo),

        fracionavel:
          formulario.fracionavel,

      },

      foto: formulario.foto.trim(),

      fotoAlt:
        formulario.fotoAlt.trim() ||
        formulario.nome.trim(),

      safra: [...formulario.safra],

      disponivel:
        formulario.disponivel,

    };

    setProcessando(true);

    try {

      const resultado = editando
        ? atualizarProduto(produto.id, dados)
        : adicionarProduto(dados);

      if (!resultado.sucesso) {

        setErro(
          resultado.mensagem ||
          "Não foi possível salvar o produto."
        );

        return;

      }

      setAlterado(false);

      navigate(
        "/painel-produtor/produtos",
        { replace: true }
      );

    } catch (error) {

      console.error(error);

      setErro(
        "Ocorreu um erro ao salvar o produto."
      );

    } finally {

      setProcessando(false);

    }
  }

  /* CANCELAR */

  function cancelar() {

    if (
      alterado &&
      !window.confirm(
        "Deseja sair sem salvar as alterações?"
      )
    ) {
      return;
    }

    navigate("/painel-produtor/produtos");
  }

  /* VALORES PARA PREVIA */

  const precoCentavos =
    converterPreco(formulario.preco);

  const quantidadeEstoque =
    converterQuantidade(formulario.estoque);

  const valorEstoque =
    Number.isFinite(precoCentavos) &&
    Number.isFinite(quantidadeEstoque)
      ? Math.round(
          precoCentavos * quantidadeEstoque
        )
      : 0;

  /* ========================================
     INTERFACE PRINCIPAL
     ======================================== */

  return (
    <section className="pagina-produtor">

      <div className="produtor-gerenciamento">

        <header className="produtor-painel-cabecalho">

          <div>

            <button
              type="button"
              className="produtor-voltar"
              onClick={cancelar}
              disabled={processando}
            >
              ← Voltar aos meus produtos
            </button>

            <span className="produtor-painel-etiqueta">

              {produtor.propriedade}

            </span>

            <h1>

              {editando
                ? "✏️ Editar produto"
                : "🌱 Cadastrar novo produto"}

            </h1>

            <p>
              Preencha as informações
              comerciais do produto.
            </p>

          </div>

        </header>

        <form
          className="produtor-formulario"
          onSubmit={salvarProduto}
          noValidate
        >

          <fieldset disabled={processando}>

            <div className="produtor-editor-layout">

              <div className="produtor-editor-conteudo">

                {/* INFORMACOES BASICAS */}

                <section className="produtor-painel-cartao">

                  <h2>🥬 Informações do produto</h2>

                  <div className="produtor-campo">

                    <label htmlFor="produto-nome">
                      Nome do produto *
                    </label>

                    <input
                      id="produto-nome"
                      name="nome"
                      type="text"
                      placeholder="Ex.: Açaí"
                      maxLength={100}
                      value={formulario.nome}
                      onChange={atualizarCampo}
                      required
                    />

                  </div>

                  <div className="produtor-campo">

                    <label htmlFor="produto-variedade">
                      Variedade
                    </label>

                    <input
                      id="produto-variedade"
                      name="variedade"
                      type="text"
                      placeholder="Ex.: Açaí tradicional"
                      maxLength={100}
                      value={formulario.variedade}
                      onChange={atualizarCampo}
                    />

                  </div>

                  <div className="produtor-campo">

                    <label htmlFor="produto-categoria">
                      Categoria *
                    </label>

                    <select
                      id="produto-categoria"
                      name="categoria"
                      value={formulario.categoria}
                      onChange={atualizarCampo}
                      required
                    >

                      <option value="">

                        {carregandoCategorias
                          ? "Carregando categorias..."
                          : "Selecione uma categoria"}

                      </option>

                      {categorias.map((item) => (

                        <option
                          key={item.id}
                          value={item.id}
                        >
                          {item.nome}
                        </option>

                      ))}

                    </select>

                    {erroCategorias && (

                      <div role="alert">

                        <small>
                          Não foi possível consultar
                          as categorias do catálogo.
                        </small>

                        <button
                          type="button"
                          onClick={tentarNovamente}
                        >
                          Tentar novamente
                        </button>

                      </div>

                    )}

                    {!carregandoCategorias &&
                      !erroCategorias &&
                      categorias.length === 0 && (

                      <small role="alert">
                        Nenhuma categoria encontrada.
                        Verifique os dados da API.
                      </small>

                    )}

                  </div>

                  <div className="produtor-campo">

                    <label htmlFor="produto-descricao">
                      Descrição *
                    </label>

                    <textarea
                      id="produto-descricao"
                      name="descricao"
                      rows={5}
                      maxLength={1000}
                      placeholder="Descreva as características e a origem do produto."
                      value={formulario.descricao}
                      onChange={atualizarCampo}
                      required
                    />

                    <small>
                      {formulario.descricao.length}/1000
                      caracteres
                    </small>

                  </div>

                  <div className="produtor-campo">

                    <label htmlFor="produto-conservacao">
                      Orientações de conservação
                    </label>

                    <textarea
                      id="produto-conservacao"
                      name="conservacao"
                      rows={3}
                      maxLength={500}
                      placeholder="Ex.: Manter refrigerado."
                      value={formulario.conservacao}
                      onChange={atualizarCampo}
                    />

                  </div>

                </section>

                {/* PRECOS E UNIDADES */}

                <section className="produtor-painel-cartao">

                  <h2>💰 Preço e unidade de venda</h2>

                  <div className="produtor-linha-campos">

                    <div className="produtor-campo">

                      <label htmlFor="produto-preco">
                        Preço por unidade (R$) *
                      </label>

                      <input
                        id="produto-preco"
                        name="preco"
                        type="text"
                        inputMode="decimal"
                        placeholder="12,00"
                        value={formulario.preco}
                        onChange={atualizarCampo}
                        required
                      />

                    </div>

                    <div className="produtor-campo">

                      <label htmlFor="produto-unidade">
                        Unidade de venda *
                      </label>

                      <select
                        id="produto-unidade"
                        name="unidadeNome"
                        value={formulario.unidadeNome}
                        onChange={atualizarCampo}
                        required
                      >

                        {Array.from(
                          new Set([
                            ...UNIDADES,
                            formulario.unidadeNome,
                          ])
                        ).map((unidade) => (

                          <option
                            key={unidade}
                            value={unidade}
                          >
                            {unidade}
                          </option>

                        ))}

                      </select>

                    </div>

                  </div>

                  <label className="produtor-checkbox">

                    <input
                      type="checkbox"
                      name="fracionavel"
                      checked={formulario.fracionavel}
                      onChange={atualizarCampo}
                    />

                    <span>
                      Permitir venda fracionada
                    </span>

                  </label>

                  <div className="produtor-campo">

                    <label htmlFor="produto-passo">
                      Intervalo mínimo de venda *
                    </label>

                    <input
                      id="produto-passo"
                      name="passo"
                      type="text"
                      inputMode="decimal"
                      value={formulario.passo}
                      onChange={atualizarCampo}
                      disabled={!formulario.fracionavel}
                      required
                    />

                    <small>
                      Ex.: 0,5 para vendas de meio em
                      meio quilo; 1 para unidades inteiras.
                    </small>

                  </div>

                </section>

                {/* ESTOQUE */}

                <section className="produtor-painel-cartao">

                  <h2>📦 Controle de estoque</h2>

                  <div className="produtor-linha-campos">

                    <div className="produtor-campo">

                      <label htmlFor="produto-estoque">
                        Estoque atual *
                      </label>

                      <input
                        id="produto-estoque"
                        name="estoque"
                        type="text"
                        inputMode="decimal"
                        value={formulario.estoque}
                        onChange={atualizarCampo}
                        required
                      />

                    </div>

                    <div className="produtor-campo">

                      <label htmlFor="produto-minimo">
                        Estoque mínimo *
                      </label>

                      <input
                        id="produto-minimo"
                        name="estoqueMinimo"
                        type="text"
                        inputMode="decimal"
                        value={formulario.estoqueMinimo}
                        onChange={atualizarCampo}
                        required
                      />

                    </div>

                  </div>

                  <div className="produtor-aviso">

                    <strong>
                      Valor estimado do estoque
                    </strong>

                    <p>
                      {formatarValor(valorEstoque)}
                    </p>

                    <small>
                      Preço de venda multiplicado
                      pela quantidade disponível.
                    </small>

                  </div>

                </section>

                {/* CALENDARIO DE SAFRA */}

                <section className="produtor-painel-cartao">

                  <h2>📅 Calendário de safra</h2>

                  <p>
                    Selecione os meses em que o produto
                    normalmente está em safra.
                  </p>

                  <div className="produtor-safra-acoes">

                    <button
                      type="button"
                      className="produtor-botao-secundario"
                      onClick={selecionarTodosMeses}
                    >
                      Ano inteiro
                    </button>

                    <button
                      type="button"
                      className="produtor-botao-secundario"
                      onClick={limparSafra}
                    >
                      Limpar seleção
                    </button>

                  </div>

                  <div className="produtor-calendario-safra">

                    {MESES.map((mes) => {

                      const selecionado =
                        formulario.safra.includes(mes.id);

                      return (

                        <button
                          key={mes.id}
                          type="button"
                          className={
                            "produtor-mes " +
                            (selecionado
                              ? "produtor-mes-selecionado"
                              : "")
                          }
                          aria-pressed={selecionado}
                          aria-label={mes.nome}
                          onClick={() =>
                            alternarMes(mes.id)
                          }
                        >

                          <strong>{mes.sigla}</strong>

                          <small>

                            {selecionado
                              ? "✓ Em safra"
                              : "—"}

                          </small>

                        </button>

                      );

                    })}

                  </div>

                  <p>

                    {formulario.safra.length}

                    {" de 12 meses selecionados."}

                  </p>

                </section>

                {/* DISPONIBILIDADE */}

                <section className="produtor-painel-cartao">

                  <h2>🛒 Disponibilidade comercial</h2>

                  <label className="produtor-checkbox">

                    <input
                      type="checkbox"
                      name="disponivel"
                      checked={formulario.disponivel}
                      onChange={atualizarCampo}
                    />

                    <span>
                      Disponibilizar produto para vendas
                      simuladas.
                    </span>

                  </label>

                  {produto?.ativo === false && (

                    <p className="produtor-aviso">

                      Este cadastro está inativo.
                      Para reativá-lo, utilize a página
                      Meus produtos.

                    </p>

                  )}

                  <small>
                    A disponibilidade também depende
                    da existência de estoque.
                  </small>

                </section>

              </div>

              {/* COLUNA DE FOTOGRAFIA E PREVIA */}

              <aside className="produtor-editor-lateral">

                <section className="produtor-painel-cartao">

                  <h2>📷 Fotografia</h2>

                  <div className="produtor-foto-modos">

                    <button
                      type="button"
                      className={
                        modoFoto === "arquivo"
                          ? "visualizacao-ativa"
                          : ""
                      }
                      aria-pressed={
                        modoFoto === "arquivo"
                      }
                      onClick={() =>
                        setModoFoto("arquivo")
                      }
                    >
                      Enviar arquivo
                    </button>

                    <button
                      type="button"
                      className={
                        modoFoto === "url"
                          ? "visualizacao-ativa"
                          : ""
                      }
                      aria-pressed={
                        modoFoto === "url"
                      }
                      onClick={() =>
                        setModoFoto("url")
                      }
                    >
                      Usar endereço
                    </button>

                  </div>

                  {modoFoto === "arquivo" ? (

                    <div className="produtor-campo">

                      <label htmlFor="produto-foto-arquivo">
                        Selecionar fotografia
                      </label>

                      <input
                        id="produto-foto-arquivo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={carregarFoto}
                        disabled={processandoFoto}
                      />

                      <small>
                        JPG, PNG ou WEBP.
                        Limite original de 5 MB.
                      </small>

                    </div>

                  ) : (

                    <div className="produtor-campo">

                      <label htmlFor="produto-foto-url">
                        Endereço HTTPS da imagem
                      </label>

                      <input
                        id="produto-foto-url"
                        name="foto"
                        type="url"
                        placeholder="https://exemplo.com/foto.jpg"
                        value={
                          formulario.foto.startsWith("data:")
                            ? ""
                            : formulario.foto
                        }
                        onChange={atualizarCampo}
                      />

                    </div>

                  )}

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

                  <div className="produtor-foto-preview">

                    {formulario.foto && !erroFoto ? (

                      <img
                        src={formulario.foto}
                        alt={
                          formulario.fotoAlt ||
                          formulario.nome ||
                          "Prévia do produto"
                        }
                        onError={() =>
                          setErroFoto(
                            "Não foi possível exibir a imagem."
                          )
                        }
                        style={{
                          width: "100%",
                          maxHeight: "280px",
                          objectFit: "cover",
                          borderRadius: "12px",
                        }}
                      />

                    ) : (

                      <div className="produtor-estado-vazio">

                        <span>📷</span>

                        <p>Sem fotografia disponível</p>

                      </div>

                    )}

                  </div>

                  {formulario.foto && (

                    <button
                      type="button"
                      className="produtor-botao-perigo"
                      onClick={removerFoto}
                      disabled={processandoFoto}
                    >
                      Remover fotografia
                    </button>

                  )}

                  <div className="produtor-campo">

                    <label htmlFor="produto-foto-alt">
                      Descrição da imagem
                    </label>

                    <input
                      id="produto-foto-alt"
                      name="fotoAlt"
                      type="text"
                      maxLength={150}
                      placeholder="Ex.: Cesto de açaí fresco"
                      value={formulario.fotoAlt}
                      onChange={atualizarCampo}
                    />

                  </div>

                </section>

                {/* PREVIA COMERCIAL */}

                <section className="produtor-painel-cartao">

                  <h2>👁️ Prévia do produto</h2>

                  <article className="produtor-produto-cartao">

                    <div className="produtor-produto-foto">

                      {formulario.foto && !erroFoto ? (

                        <img
                          src={formulario.foto}
                          alt={
                            formulario.fotoAlt ||
                            formulario.nome ||
                            "Produto"
                          }
                          style={{
                            width: "100%",
                            height: "180px",
                            objectFit: "cover",
                          }}
                        />

                      ) : (

                        <div className="produtor-produto-sem-foto">
                          🌱
                        </div>

                      )}

                    </div>

                    <div className="produtor-produto-conteudo">

                      <small>

                        {formulario.categoriaNome ||
                          "Categoria"}

                      </small>

                      <h3>

                        {formulario.nome ||
                          "Nome do produto"}

                      </h3>

                      <p>{formulario.variedade}</p>

                      <div className="produtor-produto-preco">

                        <strong>

                          {formatarValor(
                            Number.isFinite(precoCentavos)
                              ? precoCentavos
                              : 0
                          )}

                        </strong>

                        <small>

                          / {formulario.unidadeNome}

                        </small>

                      </div>

                      <p>

                        Produtor: {produtor.nome}

                      </p>

                      <small>

                        {produtor.propriedade}

                      </small>

                      <p>

                        Estoque:{" "}

                        {Number.isFinite(quantidadeEstoque)
                          ? quantidadeEstoque
                          : 0}

                        {" "}

                        {formulario.unidadeNome}

                      </p>

                      <span className="produtor-status">

                        {produto?.ativo === false
                          ? "Inativo"
                          : !formulario.disponivel
                            ? "Indisponível"
                            : quantidadeEstoque > 0
                              ? "Disponível"
                              : "Sem estoque"}

                      </span>

                    </div>

                  </article>

                </section>

                <section className="produtor-aviso">

                  <strong>
                    🌱 Ambiente acadêmico
                  </strong>

                  <p>
                    Utilize fotografias próprias
                    ou autorizadas e informações
                    comerciais fictícias.
                  </p>

                </section>

              </aside>

            </div>

          </fieldset>

          {/* MENSAGENS */}

          {(erro || erroContexto) && (

            <div
              className="produtor-mensagem-erro"
              role="alert"
            >
              ⚠️ {erro || erroContexto}
            </div>

          )}

          {/* BOTOES FINAIS */}

          <div className="produtor-formulario-acoes">

            <button
              type="submit"
              className="produtor-botao-primario"
              disabled={
                processando ||
                processandoFoto ||
                Boolean(erroContexto)
              }
            >

              {processando
                ? "Salvando..."
                : editando
                  ? "💾 Salvar alterações"
                  : "🌱 Cadastrar produto"}

            </button>

            <button
              type="button"
              className="produtor-botao-secundario"
              onClick={cancelar}
              disabled={processando}
            >
              Cancelar
            </button>

          </div>

        </form>

        <footer className="produtor-painel-rodape">

          <strong>AgroFeira</strong>

          <p>
            Tecnologia e agricultura familiar.
          </p>

          <small>Paragominas — Pará</small>

        </footer>

      </div>

    </section>
  );
}

/* ==========================================
   FIM DO FORMULARIO DE PRODUTOS
   AGROFEIRA REACT - ETAPA 12.8
   ========================================== */
