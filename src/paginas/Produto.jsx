
/* ==========================================
   AGROFEIRA REACT
   DETALHES INTEGRADOS DO PRODUTO
   ETAPA 12.15.4
   Arquivo: src/paginas/Produto.jsx
   ========================================== */

import { useState } from "react";

import { Link, useParams } from "react-router";

import useApi from "../hooks/useApi.js";

import useCarrinho from "../hooks/useCarrinho.js";

import BotaoFavoritar from "../componentes/BotaoFavoritar.jsx";

import {
  API_BASE,
  formatarPreco,
  estaNaSafra,
} from "../api.js";

import "../detalhes.css";

/* ==========================================
   01. MESES DO ANO
   ========================================== */

const meses = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/* ==========================================
   02. FORMATAR PERIODO DE SAFRA
   ========================================== */

function formatarSafra(safra) {

  if (!safra) {

    return "Período não informado.";
  }

  // Formato dos produtores cadastrados.

  if (Array.isArray(safra)) {

    const selecionados = [

      ...new Set(

        safra

          .map(Number)

          .filter(

            (mes) =>

              Number.isInteger(mes) &&

              mes >= 1 &&

              mes <= 12

          )

      ),

    ].sort((a, b) => a - b);

    if (selecionados.length === 0) {

      return "Período não informado.";
    }

    if (selecionados.length === 12) {

      return "Disponível durante todo o ano.";
    }

    return selecionados

      .map((mes) => meses[mes - 1])

      .join(", ");
  }

  // Formato original da API do professor.

  const inicio = Number(safra.inicio);

  const fim = Number(safra.fim);

  if (

    !Number.isInteger(inicio) ||

    !Number.isInteger(fim) ||

    inicio < 1 ||

    inicio > 12 ||

    fim < 1 ||

    fim > 12

  ) {

    return "Período não informado.";
  }

  if (inicio === 1 && fim === 12) {

    return "Disponível durante todo o ano.";
  }

  if (inicio === fim) {

    return meses[inicio - 1];
  }

  return `De ${meses[inicio - 1]} a ${meses[fim - 1]}`;
}

/* ==========================================
   03. FORMATAR QUANTIDADE
   ========================================== */

function formatarQuantidade(valor) {

  return Number(valor).toLocaleString(

    "pt-BR",

    {

      maximumFractionDigits: 6,

    }

  );
}

/* ==========================================
   04. PAGINA PRINCIPAL
   ========================================== */

export default function Produto() {

  const { id } = useParams();

  const {

    dados: produto,

    carregando,

    erro,

    status,

    tentarNovamente,

  } = useApi(

    `${API_BASE}/produtos/${encodeURIComponent(id)}.json`

  );

  /* CARREGAMENTO */

  if (carregando) {

    return (

      <p role="status">

        Carregando informações do produto...

      </p>

    );
  }

  /* PRODUTO INEXISTENTE OU INATIVO */

  if (status === 404) {

    return (

      <section className="estado-vazio">

        <span aria-hidden="true">🧺</span>

        <h1>Produto não encontrado</h1>

        <p>

          O produto solicitado não existe ou

          não está mais disponível no catálogo.

        </p>

        <Link className="botao" to="/catalogo">

          Voltar ao catálogo

        </Link>

      </section>

    );
  }

  /* TRATAMENTO DE ERROS */

  if (erro) {

    return (

      <section role="alert">

        <h1>Erro ao carregar o produto</h1>

        <p>

          Não foi possível consultar as informações.

        </p>

        <p>{erro}</p>

        <button

          type="button"

          className="botao"

          onClick={tentarNovamente}

        >

          Tentar novamente

        </button>

        <p>

          <Link to="/catalogo">

            Voltar ao catálogo

          </Link>

        </p>

      </section>

    );
  }

  if (!produto) return null;

  return (

    <DetalheProduto

      key={produto.id}

      produto={produto}

      atualizar={tentarNovamente}

    />

  );
}

/* ==========================================
   05. COMPONENTE DE DETALHES
   ========================================== */

function DetalheProduto({

  produto,

  atualizar,

}) {

  const {

    adicionar: adicionarAoCarrinho,

    itens,

  } = useCarrinho();

  /* ========================================
     06. VALIDACAO DOS DADOS
     ======================================== */

  const passoOriginal = Number(

    produto.unidadeDetalhe?.passo ?? 1

  );

  const passoValido =

    Number.isFinite(passoOriginal) &&

    passoOriginal > 0;

  const passo = passoValido

    ? passoOriginal

    : 1;

  const minimoQuantidade = produto.unidadeDetalhe?.fracionavel ? 0.1 : 1;
  const estoqueOriginal = Number(

    produto.estoque

  );

  const estoqueValido =

    Number.isFinite(estoqueOriginal) &&

    estoqueOriginal >= 0;

  const estoque = estoqueValido

    ? estoqueOriginal

    : 0;

  const preco = Number(

    produto.precoCentavos

  );

  const precoValido =

    Number.isSafeInteger(preco) &&

    preco > 0;

  const produtoInativo =

    produto.ativo === false;

  const esgotado = estoque <= 0;

  const vendaSuspensa =

    produtoInativo ||

    (

      produto.disponivel === false &&

      !esgotado

    );

  const dadosInvalidos =

    !precoValido ||

    !passoValido ||

    !estoqueValido;

  const compraBloqueada =

    vendaSuspensa ||

    esgotado ||

    dadosInvalidos;

  /* ========================================
     07. ESTADOS DO COMPONENTE
     ======================================== */

  const [quantidade, setQuantidade] =

    useState(String(Math.min(passo, estoque || passo)));

  const [mensagem, setMensagem] =

    useState("");

  const [sucesso, setSucesso] =

    useState(false);

  const [fotoComErro, setFotoComErro] =

    useState(false);

  /* ========================================
     08. CONSULTA AO CARRINHO
     ======================================== */

  const quantidadeNoCarrinho = itens

    .filter(

      (item) =>

        String(item.produto.id) ===

        String(produto.id)

    )

    .reduce(

      (total, item) =>

        total + (Number(item.quantidade) || 0),

      0

    );

  const disponivel = Math.max(

    0,

    Number(

      (estoque - quantidadeNoCarrinho)

        .toFixed(6)

    )

  );

  const limiteAtingido =

    disponivel + 0.000001 < minimoQuantidade;

  const bloquearFormulario =

    compraBloqueada ||

    limiteAtingido;

  const quantidadeNumerica =

    Number(quantidade);

  const quantidadeValida =

    Number.isFinite(quantidadeNumerica) &&

    quantidadeNumerica >= minimoQuantidade &&

    quantidadeNumerica <= disponivel + 0.000001 &&

    (

      produto.unidadeDetalhe?.fracionavel ||

      Number.isInteger(quantidadeNumerica)

    ) &&

    Math.abs(

      quantidadeNumerica * 10 -

      Math.round(quantidadeNumerica * 10)

    ) <= 0.000001;

  const total =

    precoValido && quantidadeValida

      ? Math.round(preco * quantidadeNumerica)

      : 0;

  const comunidade =

    produto.comunidade ||

    produto.produtor?.comunidade ||

    "Não informada";

  /* ========================================
     09. MENSAGENS
     ======================================== */

  function informar(texto, resultado = false) {

    setMensagem(texto);

    setSucesso(resultado);
  }

  /* ========================================
     10. CONTROLE DA QUANTIDADE
     ======================================== */

  function modificarQuantidade(diferenca) {

    if (bloquearFormulario) return;

    const atual =

      Number(quantidade) || passo;

    const nova = Number(

      (atual + diferenca).toFixed(6)

    );

    if (

      nova >= minimoQuantidade &&

      nova <= disponivel + 0.000001

    ) {

      setQuantidade(String(nova));

      setMensagem("");
    }
  }

  /* ========================================
     11. ADICIONAR AO CARRINHO
     ======================================== */

  function adicionar(evento) {

    evento.preventDefault();

    if (compraBloqueada) {

      informar(

        "Este produto não está disponível para compra."

      );

      return;
    }

    const q = Number(quantidade);

    if (!Number.isFinite(q) || q < minimoQuantidade) {

      informar("Informe uma quantidade válida.");

      return;
    }

    if (

      !produto.unidadeDetalhe?.fracionavel &&

      !Number.isInteger(q)

    ) {

      informar(

        "Esta unidade não permite quantidade fracionada."

      );

      return;
    }

    if (q > disponivel + 0.000001) {

      informar(

        `Quantidade disponível: ${formatarQuantidade(disponivel)}.`

      );

      return;
    }

    if (

      Math.abs(

        q * 10 - Math.round(q * 10)

      ) > 0.000001

    ) {

      informar(

        "Informe uma quantidade com no máximo uma casa decimal."

      );

      return;
    }

    /* ADICIONAR O PRODUTO AO CARRINHO */

    const resultado = adicionarAoCarrinho(

      produto,

      q

    );

    if (resultado === true) {

      informar(

        "Produto adicionado ao carrinho com sucesso!",

        true

      );

      setQuantidade(String(passo));

    } else {

      informar(

        "Não foi possível adicionar. Verifique o estoque."

      );
    }
  }

  /* ========================================
     12. TEXTO DO BOTAO DE COMPRA
     ======================================== */

  function textoBotaoCompra() {

    if (dadosInvalidos) {

      return "Compra indisponível";
    }

    if (vendaSuspensa) {

      return "Venda temporariamente suspensa";
    }

    if (esgotado) {

      return "Produto esgotado";
    }

    if (limiteAtingido) {

      return "Limite do estoque atingido";
    }

    return "🛒 Adicionar ao carrinho";
  }

  /* ========================================
     13. INTERFACE DO PRODUTO
     ======================================== */

  return (

    <section>

      <Link className="voltar" to="/catalogo">

        ← Voltar ao catálogo

      </Link>

      <article className="detalhe-produto">

        {/* IMAGEM DO PRODUTO */}

        <div className="detalhe-imagem">

          {produto.foto && !fotoComErro ? (

            <img

              src={produto.foto}

              alt={produto.fotoAlt || produto.nome}

              onError={() => setFotoComErro(true)}

            />

          ) : (

            <div

              style={{

                minHeight: "280px",

                display: "grid",

                placeContent: "center",

                textAlign: "center",

                background: "var(--paleta-fundo-076)",

                borderRadius: "16px",

                padding: "24px",

              }}

            >

              <span

                aria-hidden="true"

                style={{ fontSize: "64px" }}

              >

                🧺

              </span>

              <p>Imagem não disponível</p>

            </div>

          )}

        </div>

        {/* INFORMACOES DO PRODUTO */}

        <div className="detalhe-informacoes">

          {/* SELOS */}

          <div className="selos">

            <span className="etiqueta">

              {estaNaSafra(produto.safra)

                ? "🌿 Na safra"

                : "Fora da safra"}

            </span>

            {produto.origem === "local" && (

              <span className="etiqueta">

                👨‍🌾 Cadastrado pelo produtor

              </span>

            )}

            {esgotado && (

              <span className="esgotado">

                Esgotado

              </span>

            )}

            {vendaSuspensa && (

              <span className="esgotado">

                Venda suspensa

              </span>

            )}

            {dadosInvalidos && (

              <span className="esgotado">

                Compra indisponível

              </span>

            )}

            {!compraBloqueada && (

              <span className="etiqueta">

                ✓ Disponível

              </span>

            )}

          </div>

          {/* IDENTIFICACAO */}

          <p>

            {produto.categoriaNome ||

              produto.categoria ||

              "Produto rural"}

          </p>

          <h1>{produto.nome}</h1>

          {produto.variedade && (

            <p className="variedade">

              {produto.variedade}

            </p>

          )}

          {/* PRECO */}

          <p className="preco-detalhe">

            {precoValido

              ? formatarPreco(preco)

              : "Preço indisponível"}

            {precoValido && (

              <small>

                {" "}por {produto.unidadeNome}

              </small>

            )}

          </p>

          {/* FAVORITOS */}

          <div

            className="detalhe-favoritos"

            style={{

              display: "flex",

              flexWrap: "wrap",

              alignItems: "center",

              gap: "12px",

              marginTop: "16px",

              marginBottom: "24px",

            }}

          >

            <BotaoFavoritar produto={produto} />

            <Link

              to="/favoritos"

              style={{

                color: "var(--paleta-texto-030)",

                fontSize: "0.85rem",

                fontWeight: 600,

              }}

            >

              Ver meus favoritos →

            </Link>

          </div>

          {/* DESCRICAO */}

          <h2>Descrição</h2>

          <p>

            {produto.descricao ||

              "Descrição não informada."}

          </p>

          {/* CONSERVACAO */}

          <h2>Conservação</h2>

          <p>

            {produto.conservacao ||

              "Orientações não informadas pelo produtor."}

          </p>

          {/* SAFRA */}

          <h2>Período de safra</h2>

          <p>

            {formatarSafra(produto.safra)}

          </p>

          {/* PRODUTOR */}

          <h2>Produtor rural</h2>

          <Link

            className="link-produtor"

            to={`/produtor/${encodeURIComponent(produto.produtorId)}`}

          >

            🌱 {produto.produtorNome ||

              "Conhecer produtor"} →

          </Link>

          <p>

            Comunidade: {comunidade}

          </p>

          {/* DISPONIBILIDADE */}

          <h2>Disponibilidade</h2>

          <p>

            Estoque total:{" "}

            <strong>

              {formatarQuantidade(estoque)}

            </strong>

            {" "}{produto.unidadeNome}

          </p>

          <p>

            No carrinho:{" "}

            {formatarQuantidade(quantidadeNoCarrinho)}

          </p>

          <p>

            Disponível para adicionar:{" "}

            <strong>

              {formatarQuantidade(

                compraBloqueada ? 0 : disponivel

              )}

            </strong>

          </p>

          {/* ATUALIZAR INFORMACOES */}

          <button

            type="button"

            className="botao-limpar"

            onClick={atualizar}

            style={{ marginBottom: "16px" }}

          >

            🔄 Atualizar preço e estoque

          </button>

          {/* AVISO DE ESTOQUE BAIXO */}

          {!compraBloqueada &&

            estoque <= Number(produto.estoqueMinimo ?? 5) && (

              <div

                role="status"

                style={{

                  padding: "12px",

                  background: "var(--paleta-fundo-208)",

                  color: "var(--paleta-texto-090)",

                  borderRadius: "8px",

                  marginBottom: "16px",

                }}

              >

                ⚠️ Restam poucas unidades deste produto.

              </div>

            )}

          {/* AVISO DE ESTOQUE ALTERADO */}

          {quantidadeNoCarrinho > estoque && (

            <div

              className="mensagem-erro"

              role="alert"

            >

              A quantidade no carrinho supera o estoque

              atual. Revise seu carrinho antes de comprar.

            </div>

          )}

          {/* FORMULARIO DE COMPRA */}

          <form

            className="form-compra"
            noValidate

            onSubmit={adicionar}

          >

            <label htmlFor="quantidade">

              Quantidade ({produto.unidadeNome})

            </label>

            <div className="seletor-quantidade">

              {/* DIMINUIR */}

              <button

                type="button"

                className="botao-quantidade"

                aria-label="Diminuir quantidade"

                disabled={

                  bloquearFormulario ||

                  quantidadeNumerica - passo < minimoQuantidade

                }

                onClick={() =>

                  modificarQuantidade(-passo)

                }

              >

                −

              </button>

              {/* QUANTIDADE */}

              <input

                id="quantidade"

                type="number"

                min={minimoQuantidade}

                max={disponivel}

                step={passo}

                value={quantidade}

                disabled={bloquearFormulario}

                required

                onChange={(e) => {

                  setQuantidade(e.target.value);

                  setMensagem("");

                }}

              />

              {/* AUMENTAR */}

              <button

                type="button"

                className="botao-quantidade"

                aria-label="Aumentar quantidade"

                disabled={

                  bloquearFormulario ||

                  quantidadeNumerica + passo >

                    disponivel + 0.000001

                }

                onClick={() =>

                  modificarQuantidade(passo)

                }

              >

                +

              </button>

            </div>

            {/* TOTAL */}

            {!bloquearFormulario && (

              <div className="total-compra">

                <span>Total da compra</span>

                <strong>

                  {quantidadeValida

                    ? formatarPreco(total)

                    : "—"}

                </strong>

              </div>

            )}

            {/* BOTAO DE COMPRA */}

            <button

              className="botao"

              type="submit"

              disabled={

                bloquearFormulario

              }

            >

              {textoBotaoCompra()}

            </button>

            {/* MENSAGENS */}

            {mensagem && (

              <div

                className={

                  sucesso

                    ? "mensagem-sucesso"

                    : "mensagem-erro"

                }

                role="status"

              >

                {mensagem}

              </div>

            )}

            {/* NAVEGACAO */}

            <Link

              className="botao-ver-carrinho"

              to="/carrinho"

            >

              Ver meu carrinho →

            </Link>

            <Link

              className="continuar-comprando"

              to="/catalogo"

            >

              ← Continuar comprando

            </Link>

            <small>

              Os preços e a disponibilidade serão

              conferidos novamente na finalização

              da compra após a integração do checkout.

            </small>

          </form>

        </div>

      </article>

    </section>

  );
}

/* ==========================================
   FIM DO ARQUIVO PRODUTO.JSX
   AGROFEIRA REACT - ETAPA 12.15.4
   ========================================== */
