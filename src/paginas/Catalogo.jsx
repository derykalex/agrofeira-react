
/* ==========================================
   AGROFEIRA REACT
   CATALOGO INTEGRADO DE PRODUTOS
   ETAPA 12.15.3
   Arquivo: src/paginas/Catalogo.jsx
   ========================================== */

import {
  useState,
  useEffect,
  useRef,
  useMemo,
} from "react";

import { Link } from "react-router";

import useApi from "../hooks/useApi.js";

import {
  API_BASE,
  estaNaSafra,
} from "../api.js";

import CartaoProduto from "../componentes/CartaoProduto.jsx";

import "../filtros.css";

/* ==========================================
   01. FUNCOES AUXILIARES
   ========================================== */

function normalizar(texto) {

  return String(texto ?? "")

    .normalize("NFD")

    .replace(/[\u0300-\u036f]/g, "")

    .toLowerCase()

    .trim();
}

function extrairLista(dados, propriedade) {

  if (Array.isArray(dados)) {

    return dados;
  }

  if (Array.isArray(dados?.[propriedade])) {

    return dados[propriedade];
  }

  return [];
}

function produtoDisponivel(produto) {

  return (

    produto.ativo !== false &&

    produto.disponivel !== false &&

    Number(produto.estoque) > 0

  );
}

/* ==========================================
   02. COMPONENTE PRINCIPAL
   ========================================== */

export default function Catalogo() {

  /* ========================================
     ESTADOS DOS FILTROS
     ======================================== */

  const [busca, setBusca] =
    useState("");

  const [categoria, setCategoria] =
    useState("");

  const [produtorSelecionado, setProdutorSelecionado] =
    useState("");

  const [somenteSafra, setSomenteSafra] =
    useState(false);

  const [somenteDisponiveis, setSomenteDisponiveis] =
    useState(false);

  const [ordenacao, setOrdenacao] =
    useState("padrao");

  const campoBusca = useRef(null);

  /* ========================================
     03. CONSULTA INTEGRADA DOS PRODUTOS
     ======================================== */

  const {

    dados: dadosProdutos,

    carregando,

    erro,

    tentarNovamente,

  } = useApi(`${API_BASE}/produtos.json`);

  /* ========================================
     04. CONSULTA DAS CATEGORIAS
     ======================================== */

  const {

    dados: dadosCategorias,

    erro: erroCategorias,

  } = useApi(`${API_BASE}/categorias.json`);

  /* ========================================
     05. NORMALIZACAO DAS LISTAS
     ======================================== */

  const produtos = useMemo(() => {

    return extrairLista(

      dadosProdutos,

      "produtos"

    ).filter(

      (produto) =>

        produto &&

        produto.id != null &&

        produto.ativo !== false

    );

  }, [dadosProdutos]);

  const categorias = useMemo(() => {

    return extrairLista(

      dadosCategorias,

      "categorias"

    );

  }, [dadosCategorias]);

  /* ========================================
     06. LISTA DE PRODUTORES DO CATALOGO
     ======================================== */

  const produtores = useMemo(() => {

    const mapa = new Map();

    for (const produto of produtos) {

      if (produto.produtorId == null) {

        continue;
      }

      const id = String(produto.produtorId);

      if (!mapa.has(id)) {

        mapa.set(id, {

          id,

          nome:
            produto.produtorNome ||
            "Produtor rural",

        });
      }
    }

    return Array.from(mapa.values())

      .sort((a, b) =>

        a.nome.localeCompare(

          b.nome,

          "pt-BR"

        )

      );

  }, [produtos]);

  /* ========================================
     07. FOCO INICIAL
     ======================================== */

  // Sincroniza o foco do campo de pesquisa com o DOM.
  useEffect(() => {

    campoBusca.current?.focus();

  }, []);

  /* ========================================
     08. ATALHO DE PESQUISA
     ======================================== */

  // Sincroniza o atalho / com os eventos do teclado do navegador.
  useEffect(() => {

    function aoTeclar(evento) {

      const elemento = evento.target;

      const editando =

        ["INPUT", "TEXTAREA", "SELECT"]

          .includes(elemento?.tagName) ||

        elemento?.isContentEditable;

      if (

        evento.key === "/" &&

        !editando &&

        !evento.ctrlKey &&

        !evento.altKey &&

        !evento.metaKey

      ) {

        evento.preventDefault();

        campoBusca.current?.focus();
      }
    }

    window.addEventListener(

      "keydown",

      aoTeclar

    );

    return () => {

      window.removeEventListener(

        "keydown",

        aoTeclar

      );
    };

  }, []);

  /* ========================================
     09. FILTRAGEM E ORDENACAO
     ======================================== */

  const filtrados = useMemo(() => {

    const termo = normalizar(busca);

    const resultado = produtos.filter(

      (produto) => {

        /* Pesquisa por diferentes campos */

        const textoPesquisa = normalizar(

          [

            produto.nome,

            produto.variedade,

            produto.produtorNome,

            produto.categoriaNome,

            produto.comunidade,

            produto.descricao,

          ].filter(Boolean).join(" ")

        );

        const correspondeBusca =

          textoPesquisa.includes(termo);

        /* Categoria */

        const correspondeCategoria =

          categoria === "" ||

          String(produto.categoria ?? "") === categoria ||

          String(produto.categoriaId ?? "") === categoria;

        /* Produtor */

        const correspondeProdutor =

          produtorSelecionado === "" ||

          String(produto.produtorId) ===

            produtorSelecionado;

        /* Safra */

        const correspondeSafra =

          !somenteSafra ||

          estaNaSafra(produto.safra);

        /* Disponibilidade */

        const correspondeEstoque =

          !somenteDisponiveis ||

          produtoDisponivel(produto);

        return (

          correspondeBusca &&

          correspondeCategoria &&

          correspondeProdutor &&

          correspondeSafra &&

          correspondeEstoque

        );
      }

    );

    /* Ordenacao dos resultados */

    switch (ordenacao) {

      case "nome":

        resultado.sort((a, b) =>

          String(a.nome).localeCompare(

            String(b.nome),

            "pt-BR"

          )

        );

        break;

      case "menor-preco":

        resultado.sort(

          (a, b) =>

            Number(a.precoCentavos) -

            Number(b.precoCentavos)

        );

        break;

      case "maior-preco":

        resultado.sort(

          (a, b) =>

            Number(b.precoCentavos) -

            Number(a.precoCentavos)

        );

        break;

      case "maior-estoque":

        resultado.sort(

          (a, b) =>

            Number(b.estoque) -

            Number(a.estoque)

        );

        break;

      case "novidades":

        resultado.sort((a, b) => {

          const dataA =

            Date.parse(a.criadoEm) || 0;

          const dataB =

            Date.parse(b.criadoEm) || 0;

          return dataB - dataA;

        });

        break;

      default:

        break;
    }

    return resultado;

  }, [

    produtos,

    busca,

    categoria,

    produtorSelecionado,

    somenteSafra,

    somenteDisponiveis,

    ordenacao,

  ]);

  /* ========================================
     10. INDICADORES DO CATALOGO
     ======================================== */

  const indicadores = useMemo(() => {

    return {

      total: produtos.length,

      disponiveis:

        produtos.filter(produtoDisponivel).length,

      naSafra:

        produtos.filter(

          (produto) => estaNaSafra(produto.safra)

        ).length,

      locais:

        produtos.filter(

          (produto) => produto.origem === "local"

        ).length,

      produtores: produtores.length,

    };

  }, [produtos, produtores]);

  /* ========================================
     11. LIMPAR FILTROS
     ======================================== */

  function limparFiltros() {

    setBusca("");

    setCategoria("");

    setProdutorSelecionado("");

    setSomenteSafra(false);

    setSomenteDisponiveis(false);

    setOrdenacao("padrao");

    campoBusca.current?.focus();
  }

  const possuiFiltros = Boolean(

    busca.trim() ||

    categoria ||

    produtorSelecionado ||

    somenteSafra ||

    somenteDisponiveis ||

    ordenacao !== "padrao"

  );

  /* ========================================
     12. INTERFACE DO CATALOGO
     ======================================== */

  return (

    <section className="catalogo-integrado">

      {/* CABECALHO */}

      <h1>Catálogo de produtos</h1>

      <p>

        Conheça os produtos da agricultura familiar

        de Paragominas e valorize os produtores locais.

      </p>

      {/* INDICADORES */}

      {!carregando && !erro && dadosProdutos && (

        <div

          className="painel-filtros"

          aria-label="Indicadores do catálogo"

        >

          <div className="campo-filtro">

            <strong>

              🧺 {indicadores.total}

            </strong>

            <small>Produtos cadastrados</small>

          </div>

          <div className="campo-filtro">

            <strong>

              🌱 {indicadores.disponiveis}

            </strong>

            <small>Produtos disponíveis</small>

          </div>

          <div className="campo-filtro">

            <strong>

              🍃 {indicadores.naSafra}

            </strong>

            <small>Produtos na safra</small>

          </div>

          <div className="campo-filtro">

            <strong>

              👨‍🌾 {indicadores.produtores}

            </strong>

            <small>Produtores no catálogo</small>

          </div>

          <div className="campo-filtro">

            <strong>

              🆕 {indicadores.locais}

            </strong>

            <small>Produtos adicionados localmente</small>

          </div>

        </div>

      )}

      {/* ====================================
          PAINEL DE FILTROS
          ==================================== */}

      <div className="painel-filtros">

        {/* PESQUISA */}

        <div className="campo-filtro">

          <label htmlFor="busca">

            Buscar produtos

          </label>

          <input

            ref={campoBusca}

            id="busca"

            type="search"

            placeholder="Produto, variedade ou produtor..."

            value={busca}

            onChange={(e) =>

              setBusca(e.target.value)

            }

          />

          <small>

            Pressione / para pesquisar.

          </small>

        </div>

        {/* CATEGORIAS */}

        <div className="campo-filtro">

          <label htmlFor="categoria">

            Categoria

          </label>

          <select

            id="categoria"

            value={categoria}

            onChange={(e) =>

              setCategoria(e.target.value)

            }

          >

            <option value="">

              Todas as categorias

            </option>

            {categorias.map((item) => (

              <option

                key={item.id}

                value={String(item.id)}

              >

                {item.nome}

              </option>

            ))}

          </select>

          {erroCategorias && (

            <small role="status">

              Categorias temporariamente indisponíveis.

            </small>

          )}

        </div>

        {/* PRODUTORES */}

        <div className="campo-filtro">

          <label htmlFor="produtor-filtro">

            Produtor rural

          </label>

          <select

            id="produtor-filtro"

            value={produtorSelecionado}

            onChange={(e) =>

              setProdutorSelecionado(

                e.target.value

              )

            }

          >

            <option value="">

              Todos os produtores

            </option>

            {produtores.map((produtor) => (

              <option

                key={produtor.id}

                value={produtor.id}

              >

                {produtor.nome}

              </option>

            ))}

          </select>

        </div>

        {/* ORDENACAO */}

        <div className="campo-filtro">

          <label htmlFor="ordenacao">

            Ordenar por

          </label>

          <select

            id="ordenacao"

            value={ordenacao}

            onChange={(e) =>

              setOrdenacao(e.target.value)

            }

          >

            <option value="padrao">

              Ordem padrão

            </option>

            <option value="nome">

              Nome: A-Z

            </option>

            <option value="menor-preco">

              Menor preço

            </option>

            <option value="maior-preco">

              Maior preço

            </option>

            <option value="maior-estoque">

              Maior estoque

            </option>

            <option value="novidades">

              Novidades

            </option>

          </select>

        </div>

        {/* FILTRO DE SAFRA */}

        <label className="filtro-safra">

          <input

            type="checkbox"

            checked={somenteSafra}

            onChange={(e) =>

              setSomenteSafra(

                e.target.checked

              )

            }

          />

          Só o que está na safra

        </label>

        {/* FILTRO DE ESTOQUE */}

        <label className="filtro-safra">

          <input

            type="checkbox"

            checked={somenteDisponiveis}

            onChange={(e) =>

              setSomenteDisponiveis(

                e.target.checked

              )

            }

          />

          Somente produtos disponíveis

        </label>

        {/* LIMPAR FILTROS */}

        <button

          type="button"

          className="botao-limpar"

          onClick={limparFiltros}

        >

          Limpar filtros

        </button>

        {/* ATUALIZACAO MANUAL */}

        <button

          type="button"

          className="botao-limpar"

          onClick={tentarNovamente}

          disabled={carregando}

        >

          🔄 Atualizar catálogo

        </button>

      </div>

      {/* ====================================
          CARREGAMENTO
          ==================================== */}

      {carregando && (

        <p role="status">

          Carregando produtos e produtores...

        </p>

      )}

      {/* ====================================
          TRATAMENTO DE ERROS
          ==================================== */}

      {erro && (

        <div

          className="estado-vazio"

          role="alert"

        >

          <h2>

            Não foi possível carregar o catálogo

          </h2>

          <p>

            Verifique sua conexão e tente novamente.

          </p>

          <small>{erro}</small>

          <p>

            <button

              type="button"

              className="botao"

              onClick={tentarNovamente}

            >

              Tentar novamente

            </button>

          </p>

        </div>

      )}

      {/* ====================================
          RESULTADOS
          ==================================== */}

      {!carregando && !erro && dadosProdutos && (

        <>

          <p

            className="contagem"

            aria-live="polite"

          >

            Exibindo {filtrados.length} de{" "}

            {produtos.length} produtos.

            {possuiFiltros && (

              <span> — Filtros aplicados</span>

            )}

          </p>

          {/* ESTADO VAZIO */}

          {filtrados.length === 0 ? (

            <div className="estado-vazio">

              <span aria-hidden="true">

                🧺

              </span>

              <h2>

                Nenhum produto encontrado

              </h2>

              <p>

                Tente alterar a busca ou os filtros.

              </p>

              <button

                type="button"

                className="botao"

                onClick={limparFiltros}

              >

                Mostrar todos os produtos

              </button>

            </div>

          ) : (

            /* GRADE DE PRODUTOS */

            <div className="grade-produtos">

              {filtrados.map((produto) => (

                <CartaoProduto

                  key={produto.id}

                  produto={produto}

                />

              ))}

            </div>

          )}

        </>

      )}

      {/* ====================================
          CONVITE AOS PRODUTORES
          ==================================== */}

      <div

        className="estado-vazio"

        style={{ marginTop: "32px" }}

      >

        <span aria-hidden="true">

          👨‍🌾

        </span>

        <h2>

          Você é produtor rural?

        </h2>

        <p>

          Cadastre seus produtos e apresente sua

          produção aos consumidores de Paragominas.

        </p>

        <Link

          to="/area-produtor"

          className="botao"

        >

          Acessar área do produtor

        </Link>

      </div>

    </section>

  );
}

/* ==========================================
   FIM DO CATALOGO INTEGRADO
   AGROFEIRA REACT - ETAPA 12.15.3
   ========================================== */
