
/* ==========================================
   AGROFEIRA REACT
   GERENCIAMENTO DE PRODUTOS FAVORITOS
   ETAPA 11.8
   Arquivo: src/paginas/Favoritos.jsx
   ========================================== */

import {
  useState,
  useMemo,
} from "react";

import {
  Link,
  Navigate,
} from "react-router";

import useCliente from "../hooks/useCliente.js";

/* ==========================================
   1. FUNCOES AUXILIARES
   ========================================== */

function formatarMoeda(centavos) {

  return new Intl.NumberFormat("pt-BR", {

    style: "currency",

    currency: "BRL",

  }).format((Number(centavos) || 0) / 100);

}

function formatarData(data) {

  if (!data) return "Não informada";

  const dataConvertida = new Date(data);

  if (Number.isNaN(dataConvertida.getTime())) {

    return "Não informada";

  }

  return new Intl.DateTimeFormat("pt-BR", {

    day: "2-digit",

    month: "2-digit",

    year: "numeric",

  }).format(dataConvertida);

}

function normalizarTexto(texto) {

  return String(texto || "")

    .normalize("NFD")

    .replace(/[\u0300-\u036f]/g, "")

    .toLowerCase()

    .trim();

}

/* ==========================================
   2. IMAGEM DO PRODUTO
   ========================================== */

function ImagemFavorito({ produto }) {

  const [falhou, setFalhou] =
    useState(false);

  if (!produto.foto || falhou) {

    return (

      <div

        className="favorito-imagem-placeholder"

        aria-label="Imagem indisponível"

      >

        <span aria-hidden="true">🌱</span>

        <small>Imagem indisponível</small>

      </div>

    );

  }

  return (

    <img

      src={produto.foto}

      alt={produto.fotoAlt || produto.nome}

      loading="lazy"

      onError={() => setFalhou(true)}

    />

  );

}

/* ==========================================
   3. COMPONENTE PRINCIPAL
   ========================================== */

export default function Favoritos() {

  const {

    cliente,

    autenticado,

    favoritos,

    removerFavorito,

    limparFavoritos,

    erro: erroContexto,

  } = useCliente();

  /* ========================================
     4. ESTADOS DA PAGINA
     ======================================== */

  const [busca, setBusca] =
    useState("");

  const [produtorSelecionado, setProdutorSelecionado] =
    useState("todos");

  const [ordenacao, setOrdenacao] =
    useState("recentes");

  const [mensagem, setMensagem] =
    useState("");

  const [erro, setErro] =
    useState("");

  const [confirmarLimpeza, setConfirmarLimpeza] =
    useState(false);

  /* ========================================
     5. LISTA DE PRODUTORES
     ======================================== */

  const produtores = useMemo(() => {

    const mapa = new Map();

    favoritos.forEach((produto) => {

      if (produto.produtorId != null) {

        mapa.set(

          String(produto.produtorId),

          produto.produtorNome || "Produtor"

        );

      }

    });

    return Array.from(mapa.entries())

      .map(([id, nome]) => ({

        id,

        nome,

      }))

      .sort((a, b) =>

        a.nome.localeCompare(b.nome, "pt-BR")

      );

  }, [favoritos]);

  /* ========================================
     6. PESQUISA E FILTRAGEM
     ======================================== */

  const favoritosFiltrados = useMemo(() => {

    const termo = normalizarTexto(busca);

    let resultado = favoritos.filter((produto) => {

      const texto = normalizarTexto([

        produto.nome,

        produto.variedade,

        produto.produtorNome,

        produto.unidadeNome,

      ].join(" "));

      const correspondeBusca =

        !termo || texto.includes(termo);

      const correspondeProdutor =

        produtorSelecionado === "todos" ||

        String(produto.produtorId) ===
          produtorSelecionado;

      return (

        correspondeBusca &&

        correspondeProdutor

      );

    });

    /* ORDENAR RESULTADOS */

    switch (ordenacao) {

      case "nome":

        resultado.sort((a, b) =>

          String(a.nome || "").localeCompare(

            String(b.nome || ""),

            "pt-BR"

          )

        );

        break;

      case "menor-preco":

        resultado.sort((a, b) =>

          Number(a.precoCentavos || 0) -

          Number(b.precoCentavos || 0)

        );

        break;

      case "maior-preco":

        resultado.sort((a, b) =>

          Number(b.precoCentavos || 0) -

          Number(a.precoCentavos || 0)

        );

        break;

      case "antigos":

        resultado.sort((a, b) =>

          (Date.parse(a.adicionadoEm) || 0) -

          (Date.parse(b.adicionadoEm) || 0)

        );

        break;

      default:

        resultado.sort((a, b) =>

          (Date.parse(b.adicionadoEm) || 0) -

          (Date.parse(a.adicionadoEm) || 0)

        );

    }

    return resultado;

  }, [

    favoritos,

    busca,

    produtorSelecionado,

    ordenacao,

  ]);

  /* ========================================
     7. INDICADORES
     ======================================== */

  const totalFavoritos = favoritos.length;

  const totalProdutores = produtores.length;

  const valorEstimado = favoritos.reduce(

    (total, produto) =>

      total + (Number(produto.precoCentavos) || 0),

    0

  );

  /* ========================================
     8. PROTEGER ACESSO
     ======================================== */

  if (!autenticado || !cliente) {

    return (

      <Navigate

        to="/login"

        state={{ destino: "/favoritos" }}

        replace

      />

    );

  }

  /* ========================================
     9. LIMPAR MENSAGENS
     ======================================== */

  function limparMensagens() {

    setMensagem("");

    setErro("");

  }

  /* ========================================
     10. LIMPAR FILTROS
     ======================================== */

  function limparFiltros() {

    setBusca("");

    setProdutorSelecionado("todos");

    setOrdenacao("recentes");

  }

  /* ========================================
     11. REMOVER FAVORITO
     ======================================== */

  function excluirFavorito(produto) {

    limparMensagens();

    try {

      const resultado =

        removerFavorito(produto.id);

      if (!resultado.sucesso) {

        setErro(resultado.mensagem);

        return;

      }

      if (

        produtorSelecionado ===
          String(produto.produtorId) &&

        !favoritos.some((item) =>

          String(item.id) !== String(produto.id) &&

          String(item.produtorId) ===
            produtorSelecionado

        )

      ) {

        setProdutorSelecionado("todos");

      }

      setMensagem(

        `${produto.nome} foi removido dos favoritos.`

      );

    } catch (error) {

      console.error(error);

      setErro(

        "Não foi possível remover o produto."

      );

    }

  }

  /* ========================================
     12. LIMPAR TODOS OS FAVORITOS
     ======================================== */

  function excluirTodos() {

    limparMensagens();

    try {

      const resultado = limparFavoritos();

      if (!resultado.sucesso) {

        setErro(resultado.mensagem);

        return;

      }

      limparFiltros();

      setConfirmarLimpeza(false);

      setMensagem(

        "Sua lista de favoritos foi limpa."

      );

    } catch (error) {

      console.error(error);

      setErro(

        "Não foi possível limpar os favoritos."

      );

    }

  }

  /* ========================================
     13. INTERFACE PRINCIPAL
     ======================================== */

  return (

    <section className="pagina-cliente pagina-favoritos">

      {/* NAVEGACAO */}

      <div className="cliente-navegacao">

        <Link

          to="/perfil"

          className="cliente-voltar"

        >

          ← Voltar para minha conta

        </Link>

      </div>

      {/* ====================================
          14. CABECALHO
          ==================================== */}

      <section className="favoritos-cabecalho">

        <div>

          <span className="cliente-etiqueta">

            Minha conta AgroFeira

          </span>

          <h1>❤️ Meus favoritos</h1>

          <p>

            Encontre os produtos que você mais gosta

            e organize suas próximas compras.

          </p>

        </div>

        <Link

          to="/catalogo"

          className="cliente-botao-primario"

        >

          Explorar catálogo →

        </Link>

      </section>

      {/* ====================================
          15. MENSAGENS
          ==================================== */}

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
          16. DASHBOARD DE INDICADORES
          ==================================== */}

      <section

        className="favoritos-indicadores"

        aria-label="Resumo dos favoritos"

      >

        <article className="perfil-indicador">

          <span

            className="perfil-indicador-icone"

            aria-hidden="true"

          >

            ❤️

          </span>

          <span>Produtos favoritos</span>

          <strong>{totalFavoritos}</strong>

        </article>

        <article className="perfil-indicador">

          <span

            className="perfil-indicador-icone"

            aria-hidden="true"

          >

            🚜

          </span>

          <span>Produtores diferentes</span>

          <strong>{totalProdutores}</strong>

        </article>

        <article className="perfil-indicador">

          <span

            className="perfil-indicador-icone"

            aria-hidden="true"

          >

            💰

          </span>

          <span>Valor estimado dos favoritos</span>

          <strong>

            {formatarMoeda(valorEstimado)}

          </strong>

          <small>

            Uma unidade de venda de cada produto,

            conforme os preços salvos.

          </small>

        </article>

      </section>

      {/* ====================================
          17. LISTA VAZIA
          ==================================== */}

      {totalFavoritos === 0 ? (

        <section className="perfil-estado-vazio favoritos-vazio">

          <span aria-hidden="true">💚</span>

          <h2>Você ainda não possui favoritos</h2>

          <p>

            Explore o catálogo da AgroFeira

            e salve os produtos que deseja

            encontrar novamente.

          </p>

          <Link

            to="/catalogo"

            className="cliente-botao-primario"

          >

            🥬 Conhecer os produtos

          </Link>

        </section>

      ) : (

        <>

          {/* ==================================
              18. PESQUISA E FILTROS
              ================================== */}

          <section className="favoritos-filtros">

            <div className="cliente-campo">

              <label htmlFor="favoritos-busca">

                Pesquisar produtos

              </label>

              <div className="cliente-input-icone">

                <span aria-hidden="true">🔍</span>

                <input

                  id="favoritos-busca"

                  type="search"

                  placeholder="Produto ou produtor..."

                  value={busca}

                  onChange={(evento) =>

                    setBusca(evento.target.value)

                  }

                />

              </div>

            </div>

            <div className="cliente-campo">

              <label htmlFor="favoritos-produtor">

                Produtor

              </label>

              <select

                id="favoritos-produtor"

                value={produtorSelecionado}

                onChange={(evento) =>

                  setProdutorSelecionado(

                    evento.target.value

                  )

                }

              >

                <option value="todos">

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

            <div className="cliente-campo">

              <label htmlFor="favoritos-ordenacao">

                Ordenar por

              </label>

              <select

                id="favoritos-ordenacao"

                value={ordenacao}

                onChange={(evento) =>

                  setOrdenacao(evento.target.value)

                }

              >

                <option value="recentes">

                  Mais recentes

                </option>

                <option value="antigos">

                  Mais antigos

                </option>

                <option value="nome">

                  Nome: A–Z

                </option>

                <option value="menor-preco">

                  Menor preço

                </option>

                <option value="maior-preco">

                  Maior preço

                </option>

              </select>

            </div>

            <button

              type="button"

              className="cliente-botao-secundario"

              onClick={limparFiltros}

            >

              Limpar filtros

            </button>

          </section>

          {/* ==================================
              19. RESULTADOS
              ================================== */}

          <div className="favoritos-resultados">

            <p role="status">

              Exibindo {

                favoritosFiltrados.length

              } de {totalFavoritos} produtos.

            </p>

            <button

              type="button"

              className="favoritos-botao-limpar"

              onClick={() => {

                limparMensagens();

                setConfirmarLimpeza(true);

              }}

            >

              🗑️ Limpar favoritos

            </button>

          </div>

          {/* CONFIRMAR LIMPEZA */}

          {confirmarLimpeza && (

            <section className="favoritos-confirmacao">

              <h3>

                Deseja remover todos os favoritos?

              </h3>

              <p>

                Todos os produtos serão removidos

                da sua lista pessoal.

                Seu carrinho e seus pedidos

                não serão alterados.

              </p>

              <div className="perfil-formulario-acoes">

                <button

                  type="button"

                  className="favoritos-botao-limpar"

                  onClick={excluirTodos}

                >

                  Confirmar limpeza

                </button>

                <button

                  type="button"

                  className="cliente-botao-secundario"

                  onClick={() =>

                    setConfirmarLimpeza(false)

                  }

                >

                  Cancelar

                </button>

              </div>

            </section>

          )}

          {/* ==================================
              20. GRID DE PRODUTOS
              ================================== */}

          {favoritosFiltrados.length === 0 ? (

            <section className="perfil-estado-vazio">

              <span aria-hidden="true">🔍</span>

              <h3>Nenhum produto encontrado</h3>

              <p>

                Altere os filtros ou utilize

                outro termo de pesquisa.

              </p>

              <button

                type="button"

                className="cliente-botao-secundario"

                onClick={limparFiltros}

              >

                Limpar filtros

              </button>

            </section>

          ) : (

            <section className="favoritos-grid">

              {favoritosFiltrados.map((produto) => (

                <article

                  key={produto.id}

                  className="favorito-cartao"

                >

                  {/* IMAGEM DO PRODUTO */}

                  <div className="favorito-imagem">

                    <Link

                      to={`/produto/${encodeURIComponent(

                        produto.id

                      )}`}

                      aria-label={`Ver ${produto.nome}`}

                    >

                      <ImagemFavorito

                        key={produto.foto || produto.id}

                        produto={produto}

                      />

                    </Link>

                    <button

                      type="button"

                      className="favorito-coracao"

                      title="Remover dos favoritos"

                      aria-label={`Remover ${produto.nome} dos favoritos`}

                      onClick={() =>

                        excluirFavorito(produto)

                      }

                    >

                      ❤️

                    </button>

                  </div>

                  {/* INFORMACOES DO PRODUTO */}

                  <div className="favorito-conteudo">

                    <span className="favorito-etiqueta">

                      ✓ Salvo nos favoritos

                    </span>

                    <h2>

                      <Link

                        to={`/produto/${encodeURIComponent(

                          produto.id

                        )}`}

                      >

                        {produto.nome}

                      </Link>

                    </h2>

                    {produto.variedade && (

                      <p className="favorito-variedade">

                        {produto.variedade}

                      </p>

                    )}

                    {/* PRODUTOR */}

                    <div className="favorito-produtor">

                      <span aria-hidden="true">🚜</span>

                      {produto.produtorId != null ? (

                        <Link

                          to={`/produtor/${encodeURIComponent(

                            produto.produtorId

                          )}`}

                        >

                          {produto.produtorNome || "Produtor"}

                        </Link>

                      ) : (

                        <span>

                          {produto.produtorNome || "Produtor"}

                        </span>

                      )}

                    </div>

                    {/* PRECO REGISTRADO */}

                    <div className="favorito-preco">

                      <strong>

                        {formatarMoeda(

                          produto.precoCentavos

                        )}

                      </strong>

                      {produto.unidadeNome && (

                        <span>

                          / {produto.unidadeNome}

                        </span>

                      )}

                    </div>

                    <small className="favorito-data">

                      Adicionado em {

                        formatarData(

                          produto.adicionadoEm

                        )

                      }

                    </small>

                    <small className="favorito-aviso-preco">

                      Preço registrado ao salvar.

                      Consulte o valor atualizado.

                    </small>

                    {/* ACOES */}

                    <div className="favorito-acoes">

                      <Link

                        to={`/produto/${encodeURIComponent(

                          produto.id

                        )}`}

                        className="cliente-botao-primario"

                      >

                        🛒 Ver produto

                      </Link>

                      <button

                        type="button"

                        className="favorito-botao-remover"

                        onClick={() =>

                          excluirFavorito(produto)

                        }

                      >

                        Remover dos favoritos

                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </section>

          )}

        </>

      )}

      {/* ====================================
          21. INFORMACOES IMPORTANTES
          ==================================== */}

      <section className="perfil-secao favoritos-orientacoes">

        <h2>💡 Sobre seus favoritos</h2>

        <ul>

          <li>

            Os favoritos são associados à sua

            conta demonstrativa.

          </li>

          <li>

            Sua lista permanece armazenada

            neste navegador.

          </li>

          <li>

            Salvar um produto não reserva

            unidades do estoque.

          </li>

          <li>

            Os preços registrados podem sofrer

            alterações no catálogo.

          </li>

          <li>

            Consulte a página do produto para

            verificar preço e disponibilidade

            antes de adicionar ao carrinho.

          </li>

          <li>

            Remover um favorito não altera

            seus pedidos ou seu carrinho.

          </li>

        </ul>

      </section>

      {/* ====================================
          22. NAVEGACAO RAPIDA
          ==================================== */}

      <div className="favoritos-acoes-finais">

        <Link

          to="/perfil"

          className="cliente-botao-secundario"

        >

          ← Minha conta

        </Link>

        <Link

          to="/carrinho"

          className="cliente-botao-secundario"

        >

          🛒 Meu carrinho

        </Link>

        <Link

          to="/catalogo"

          className="cliente-botao-primario"

        >

          Continuar comprando →

        </Link>

      </div>

      {/* ====================================
          23. AVISO ACADEMICO
          ==================================== */}

      <div className="cliente-aviso">

        <span aria-hidden="true">ℹ️</span>

        <div>

          <strong>

            Ambiente de demonstração acadêmica

          </strong>

          <p>

            Os produtos favoritos são armazenados

            localmente. Nenhuma reserva de estoque

            ou operação comercial real é realizada.

          </p>

        </div>

      </div>

      {/* ====================================
          24. RODAPE
          ==================================== */}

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
   FIM DO ARQUIVO FAVORITOS.JSX
   AGROFEIRA - ETAPA 11.8
   ========================================== */
