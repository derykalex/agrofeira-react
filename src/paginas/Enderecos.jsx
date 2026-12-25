
/* ==========================================
   AGROFEIRA REACT
   GERENCIAMENTO DE ENDERECOS
   ETAPA 11.7
   Arquivo: src/paginas/Enderecos.jsx
   ========================================== */

import { useState } from "react";

import {
  Link,
  Navigate,
} from "react-router";

import useCliente from "../hooks/useCliente.js";

import FormularioEndereco
  from "../componentes/FormularioEndereco.jsx";

import {
  validarEndereco,
  calcularFrete,
} from "../utils/calcularFrete.js";

/* ==========================================
   1. ESTADO INICIAL
   ========================================== */

const ENDERECO_INICIAL = {

  titulo: "Minha residência",

  cep: "",

  logradouro: "",

  numero: "",

  bairro: "",

  complemento: "",

  cidade: "",

  uf: "",

  referencia: "",

  ibge: "",

};

/* ==========================================
   2. TIPOS DE ENDERECO
   ========================================== */

const TIPOS_ENDERECO = [

  {
    nome: "Minha residência",
    icone: "🏠",
  },

  {
    nome: "Meu trabalho",
    icone: "🏢",
  },

  {
    nome: "Casa de familiares",
    icone: "👨‍👩‍👧‍👦",
  },

  {
    nome: "Outro endereço",
    icone: "📍",
  },

];

/* ==========================================
   3. FUNCOES AUXILIARES
   ========================================== */

function formatarCep(cep) {

  const numeros = String(cep || "")
    .replace(/\D/g, "");

  if (numeros.length !== 8) {

    return cep || "";

  }

  return `${numeros.slice(0, 5)}-${numeros.slice(5)}`;

}

function obterIcone(titulo) {

  return TIPOS_ENDERECO.find(

    (tipo) => tipo.nome === titulo

  )?.icone || "📍";

}

function verificarEntrega(endereco) {

  const validacao = validarEndereco(endereco);

  if (!validacao.valido) {

    return false;

  }

  const frete = calcularFrete({

    modalidade: "entrega",

    endereco,

    subtotal: 0,

  });

  return frete.disponivel;

}

/* ==========================================
   4. COMPONENTE PRINCIPAL
   ========================================== */

export default function Enderecos() {

  const {

    cliente,

    autenticado,

    enderecos,

    enderecoPadrao,

    adicionarEndereco,

    atualizarEndereco,

    removerEndereco,

    definirEnderecoPadrao,

    erro: erroContexto,

  } = useCliente();

  /* ========================================
     5. ESTADOS DA PAGINA
     ======================================== */

  const [formularioAberto, setFormularioAberto] =
    useState(false);

  const [endereco, setEndereco] =
    useState({ ...ENDERECO_INICIAL });

  const [editandoId, setEditandoId] =
    useState(null);

  const [excluindoId, setExcluindoId] =
    useState(null);

  const [mensagem, setMensagem] =
    useState("");

  const [erro, setErro] =
    useState("");

  const [processando, setProcessando] =
    useState(false);

  const [versaoFormulario, setVersaoFormulario] =
    useState(0);

  /* ========================================
     6. PROTEGER ACESSO
     ======================================== */

  if (!autenticado || !cliente) {

    return (

      <Navigate

        to="/login"

        state={{ destino: "/enderecos" }}

        replace

      />

    );

  }

  /* ========================================
     7. LIMPAR MENSAGENS
     ======================================== */

  function limparMensagens() {

    setMensagem("");

    setErro("");

  }

  /* ========================================
     8. NOVO ENDERECO
     ======================================== */

  function novoEndereco() {

    limparMensagens();

    setEndereco({

      ...ENDERECO_INICIAL,

    });

    setEditandoId(null);

    setExcluindoId(null);

    setVersaoFormulario(

      (anterior) => anterior + 1

    );

    setFormularioAberto(true);

  }

  /* ========================================
     9. EDITAR ENDERECO
     ======================================== */

  function editarEndereco(registro) {

    limparMensagens();

    setEndereco({

      ...ENDERECO_INICIAL,

      ...registro,

    });

    setEditandoId(registro.id);

    setExcluindoId(null);

    setVersaoFormulario(

      (anterior) => anterior + 1

    );

    setFormularioAberto(true);

  }

  /* ========================================
     10. CANCELAR FORMULARIO
     ======================================== */

  function cancelarFormulario() {

    setFormularioAberto(false);

    setEditandoId(null);

    setEndereco({

      ...ENDERECO_INICIAL,

    });

    setErro("");

  }

  /* ========================================
     11. ALTERAR IDENTIFICACAO
     ======================================== */

  function alterarTitulo(evento) {

    setEndereco((anterior) => ({

      ...anterior,

      titulo: evento.target.value,

    }));

    setErro("");

  }

  /* ========================================
     12. SALVAR ENDERECO
     ======================================== */

  function salvarEndereco(evento) {

    evento.preventDefault();

    if (processando) return;

    limparMensagens();

    const validacao = validarEndereco(

      endereco

    );

    if (!validacao.valido) {

      setErro(

        "Preencha corretamente todos os campos obrigatórios."

      );

      return;

    }

    if (!endereco.titulo?.trim()) {

      setErro(

        "Informe uma identificação para o endereço."

      );

      return;

    }

    setProcessando(true);

    try {

      const resultado = editandoId

        ? atualizarEndereco(

            editandoId,

            endereco

          )

        : adicionarEndereco(

            endereco

          );

      if (!resultado.sucesso) {

        setErro(resultado.mensagem);

        return;

      }

      setMensagem(

        editandoId

          ? "Endereço atualizado com sucesso!"

          : "Endereço cadastrado com sucesso!"

      );

      setFormularioAberto(false);

      setEditandoId(null);

      setEndereco({

        ...ENDERECO_INICIAL,

      });

    } catch (error) {

      console.error(

        "Erro ao salvar endereço:",

        error

      );

      setErro(

        "Não foi possível salvar o endereço."

      );

    } finally {

      setProcessando(false);

    }

  }

  /* ========================================
     13. DEFINIR ENDERECO PADRAO
     ======================================== */

  function selecionarPadrao(enderecoId) {

    limparMensagens();

    try {

      const resultado =

        definirEnderecoPadrao(enderecoId);

      if (!resultado.sucesso) {

        setErro(resultado.mensagem);

        return;

      }

      setMensagem(

        "Endereço preferencial atualizado!"

      );

    } catch (error) {

      console.error(error);

      setErro(

        "Não foi possível definir o endereço padrão."

      );

    }

  }

  /* ========================================
     14. SOLICITAR EXCLUSAO
     ======================================== */

  function solicitarExclusao(enderecoId) {

    limparMensagens();

    setExcluindoId(enderecoId);

  }

  /* ========================================
     15. CONFIRMAR EXCLUSAO
     ======================================== */

  function confirmarExclusao(enderecoId) {

    limparMensagens();

    try {

      const resultado =

        removerEndereco(enderecoId);

      if (!resultado.sucesso) {

        setErro(resultado.mensagem);

        return;

      }

      if (editandoId === enderecoId) {

        cancelarFormulario();

      }

      setExcluindoId(null);

      setMensagem(

        "Endereço removido com sucesso."

      );

    } catch (error) {

      console.error(error);

      setErro(

        "Não foi possível remover o endereço."

      );

    }

  }

  /* ========================================
     16. INDICADORES
     ======================================== */

  const totalEnderecos = enderecos.length;

  const enderecosAtendidos = enderecos.filter(

    verificarEntrega

  ).length;

  const enderecosNaoAtendidos =

    totalEnderecos - enderecosAtendidos;

  /* ========================================
     17. VALIDACAO DO FORMULARIO ATUAL
     ======================================== */

  const formularioValido =

    validarEndereco(endereco).valido;

  const entregaDisponivel =

    formularioValido &&

    verificarEntrega(endereco);

  /* ========================================
     18. INTERFACE PRINCIPAL
     ======================================== */

  return (

    <section className="pagina-cliente pagina-enderecos">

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
          19. CABECALHO
          ==================================== */}

      <section className="enderecos-cabecalho">

        <div>

          <span className="cliente-etiqueta">

            Minha conta AgroFeira

          </span>

          <h1>📍 Meus endereços</h1>

          <p>

            Cadastre e organize seus locais

            preferenciais de entrega.

          </p>

        </div>

        {!formularioAberto && (

          <button

            type="button"

            className="cliente-botao-primario"

            onClick={novoEndereco}

          >

            + Adicionar endereço

          </button>

        )}

      </section>

      {/* ====================================
          20. MENSAGENS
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
          21. INDICADORES
          ==================================== */}

      <section

        className="enderecos-indicadores"

        aria-label="Resumo dos endereços"

      >

        <article className="perfil-indicador">

          <span

            className="perfil-indicador-icone"

            aria-hidden="true"

          >

            📍

          </span>

          <span>Endereços cadastrados</span>

          <strong>{totalEnderecos}</strong>

        </article>

        <article className="perfil-indicador">

          <span

            className="perfil-indicador-icone"

            aria-hidden="true"

          >

            🚚

          </span>

          <span>Na área de entrega</span>

          <strong>{enderecosAtendidos}</strong>

        </article>

        <article className="perfil-indicador">

          <span

            className="perfil-indicador-icone"

            aria-hidden="true"

          >

            🗺️

          </span>

          <span>Fora da área de entrega</span>

          <strong>{enderecosNaoAtendidos}</strong>

        </article>

      </section>

      {/* ====================================
          22. AREA DE COBERTURA
          ==================================== */}

      <section className="enderecos-cobertura">

        <span aria-hidden="true">🚚</span>

        <div>

          <h2>Área de entrega AgroFeira</h2>

          <p>

            Neste protótipo, as entregas

            domiciliares estão disponíveis

            para Paragominas — PA.

          </p>

          <p>

            Endereços de outras cidades podem

            ser cadastrados, mas não serão

            elegíveis para entrega domiciliar.

          </p>

        </div>

      </section>

      {/* ====================================
          23. FORMULARIO DE ENDERECO
          ==================================== */}

      {formularioAberto && (

        <section

          className="perfil-secao enderecos-formulario"

        >

          <header className="perfil-secao-cabecalho">

            <div>

              <h2>

                {editandoId

                  ? "✏️ Editar endereço"

                  : "📍 Cadastrar novo endereço"

                }

              </h2>

              <p>

                Informe os dados do local.

              </p>

            </div>

            <button

              type="button"

              className="perfil-botao-editar"

              onClick={cancelarFormulario}

            >

              Fechar

            </button>

          </header>

          <form

            className="cliente-formulario"

            onSubmit={salvarEndereco}

            noValidate

          >

            {/* IDENTIFICACAO DO ENDERECO */}

            <div className="cliente-campo">

              <label htmlFor="endereco-titulo">

                Identificação do endereço

              </label>

              <select

                id="endereco-titulo"

                value={endereco.titulo}

                onChange={alterarTitulo}

              >

                {TIPOS_ENDERECO.map((tipo) => (

                  <option

                    key={tipo.nome}

                    value={tipo.nome}

                  >

                    {tipo.icone} {tipo.nome}

                  </option>

                ))}

              </select>

            </div>

            {/* REUTILIZAR FORMULARIO DA ETAPA 9 */}

            <FormularioEndereco

              key={versaoFormulario}

              endereco={endereco}

              onChange={setEndereco}

            />

            {/* VALIDACAO DA COBERTURA */}

            {formularioValido && (

              <div

                className={

                  entregaDisponivel

                    ? "cliente-mensagem cliente-sucesso"

                    : "cliente-mensagem cliente-alerta"

                }

                role="status"

              >

                {entregaDisponivel

                  ? "✓ Endereço dentro da área de entrega."

                  : "⚠️ Endereço fora da área de entrega domiciliar."

                }

              </div>

            )}

            {/* BOTOES */}

            <div className="perfil-formulario-acoes">

              <button

                type="submit"

                className="cliente-botao-primario"

                disabled={

                  processando ||

                  Boolean(erroContexto)

                }

              >

                {processando

                  ? "Salvando..."

                  : editandoId

                    ? "Salvar alterações"

                    : "Cadastrar endereço"

                }

              </button>

              <button

                type="button"

                className="cliente-botao-secundario"

                onClick={cancelarFormulario}

                disabled={processando}

              >

                Cancelar

              </button>

            </div>

          </form>

        </section>

      )}

      {/* ====================================
          24. LISTA DE ENDERECOS
          ==================================== */}

      <section className="enderecos-listagem">

        <div className="perfil-secao-cabecalho">

          <div>

            <h2>Endereços cadastrados</h2>

            <p>

              Escolha seu endereço preferencial.

            </p>

          </div>

        </div>

        {enderecos.length === 0 ? (

          <div className="perfil-estado-vazio">

            <span aria-hidden="true">🏡</span>

            <h3>Nenhum endereço cadastrado</h3>

            <p>

              Adicione seu primeiro endereço

              para facilitar suas próximas compras.

            </p>

            {!formularioAberto && (

              <button

                type="button"

                className="cliente-botao-primario"

                onClick={novoEndereco}

              >

                + Cadastrar meu primeiro endereço

              </button>

            )}

          </div>

        ) : (

          <div className="enderecos-grid">

            {enderecos.map((registro) => {

              const padrao =

                enderecoPadrao?.id === registro.id;

              const atendido =

                verificarEntrega(registro);

              return (

                <article

                  key={registro.id}

                  className={

                    `endereco-cartao ${

                      padrao

                        ? "endereco-cartao-padrao"

                        : ""

                    }`

                  }

                >

                  {/* CABECALHO DO CARTAO */}

                  <div className="endereco-cartao-topo">

                    <div className="endereco-cartao-identificacao">

                      <span

                        className="endereco-cartao-icone"

                        aria-hidden="true"

                      >

                        {obterIcone(registro.titulo)}

                      </span>

                      <h3>{registro.titulo}</h3>

                    </div>

                    {padrao && (

                      <span className="perfil-endereco-padrao">

                        ✓ Padrão

                      </span>

                    )}

                  </div>

                  {/* DADOS DO ENDERECO */}

                  <div className="endereco-cartao-dados">

                    <strong>

                      {registro.logradouro},

                      {" "}{registro.numero}

                    </strong>

                    <p>{registro.bairro}</p>

                    <p>

                      {registro.cidade}

                      {" — "}

                      {registro.uf}

                    </p>

                    <p>

                      CEP: {formatarCep(registro.cep)}

                    </p>

                    {registro.complemento && (

                      <p>

                        Complemento: {

                          registro.complemento

                        }

                      </p>

                    )}

                    {registro.referencia && (

                      <p>

                        Referência: {

                          registro.referencia

                        }

                      </p>

                    )}

                  </div>

                  {/* STATUS DA ENTREGA */}

                  <div

                    className={

                      atendido

                        ? "endereco-entrega-disponivel"

                        : "endereco-entrega-indisponivel"

                    }

                  >

                    {atendido

                      ? "🚚 Entrega disponível"

                      : "⚠️ Fora da área de entrega"

                    }

                  </div>

                  {/* ACOES */}

                  <div className="endereco-cartao-acoes">

                    {!padrao && (

                      <button

                        type="button"

                        className="cliente-botao-secundario"

                        onClick={() =>

                          selecionarPadrao(registro.id)

                        }

                      >

                        ☆ Definir como padrão

                      </button>

                    )}

                    <button

                      type="button"

                      className="perfil-botao-editar"

                      onClick={() =>

                        editarEndereco(registro)

                      }

                    >

                      ✏️ Editar

                    </button>

                    <button

                      type="button"

                      className="endereco-botao-excluir"

                      onClick={() =>

                        solicitarExclusao(registro.id)

                      }

                    >

                      🗑️ Excluir

                    </button>

                  </div>

                  {/* CONFIRMACAO DE EXCLUSAO */}

                  {excluindoId === registro.id && (

                    <div className="endereco-confirmacao-exclusao">

                      <strong>

                        Deseja excluir este endereço?

                      </strong>

                      <p>

                        Esta ação não poderá ser desfeita.

                        Pedidos anteriores não serão alterados.

                      </p>

                      <div className="perfil-formulario-acoes">

                        <button

                          type="button"

                          className="endereco-botao-excluir"

                          onClick={() =>

                            confirmarExclusao(registro.id)

                          }

                        >

                          Confirmar exclusão

                        </button>

                        <button

                          type="button"

                          className="cliente-botao-secundario"

                          onClick={() =>

                            setExcluindoId(null)

                          }

                        >

                          Cancelar

                        </button>

                      </div>

                    </div>

                  )}

                </article>

              );

            })}

          </div>

        )}

      </section>

      {/* ====================================
          25. ORIENTACOES
          ==================================== */}

      <section className="perfil-secao enderecos-orientacoes">

        <h2>💡 Informações importantes</h2>

        <ul>

          <li>

            Você pode cadastrar mais de um endereço.

          </li>

          <li>

            O primeiro endereço cadastrado será

            definido automaticamente como padrão.

          </li>

          <li>

            Você poderá alterar o endereço preferencial

            sempre que desejar.

          </li>

          <li>

            A disponibilidade de entrega será

            verificada novamente durante o checkout.

          </li>

          <li>

            A exclusão de um endereço não modifica

            o histórico de pedidos anteriores.

          </li>

        </ul>

      </section>

      {/* ====================================
          26. NAVEGACAO RAPIDA
          ==================================== */}

      <div className="enderecos-acoes-finais">

        <Link

          to="/perfil"

          className="cliente-botao-secundario"

        >

          ← Minha conta

        </Link>

        <Link

          to="/catalogo"

          className="cliente-botao-primario"

        >

          Continuar comprando →

        </Link>

      </div>

      {/* ====================================
          27. AVISO ACADEMICO
          ==================================== */}

      <div className="cliente-aviso">

        <span aria-hidden="true">ℹ️</span>

        <div>

          <strong>

            Ambiente de demonstração acadêmica

          </strong>

          <p>

            Os endereços são armazenados localmente

            neste navegador. A consulta de CEP utiliza

            o serviço externo ViaCEP e necessita

            de conexão com a internet.

            Utilize somente dados fictícios.

          </p>

        </div>

      </div>

      {/* ====================================
          28. RODAPE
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
   FIM DO ARQUIVO ENDERECOS.JSX
   AGROFEIRA - ETAPA 11.7
   ========================================== */
