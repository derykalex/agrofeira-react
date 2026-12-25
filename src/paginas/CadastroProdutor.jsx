
/* ==========================================
   AGROFEIRA REACT
   CADASTRO DO PRODUTOR RURAL
   ETAPA 12.5
   Arquivo: src/paginas/CadastroProdutor.jsx
   ========================================== */

import { useState } from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router";

import useProdutor from "../hooks/useProdutor.js";

/* ESTADO INICIAL DO FORMULARIO */

const FORMULARIO_INICIAL = {
  nome: "",
  email: "",
  confirmarEmail: "",
  telefone: "",
  propriedade: "",
  comunidade: "",
  cidade: "Paragominas",
  uf: "PA",
  descricao: "",
  aceite: false,
};

/* ESTADOS BRASILEIROS */

const ESTADOS = [
  "AC", "AL", "AP", "AM", "BA",
  "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB",
  "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP",
  "SE", "TO",
];

/* FORMATAR TELEFONE */

function formatarTelefone(valor) {
  const numeros = valor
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

  const divisao =
    numeros.length === 11 ? 5 : 4;

  return (
    `(${ddd}) ` +
    telefone.slice(0, divisao) +
    "-" +
    telefone.slice(divisao)
  );
}

/* ==========================================
   COMPONENTE PRINCIPAL
   ========================================== */

export default function CadastroProdutor() {

  const navigate = useNavigate();

  const {
    autenticado,
    cadastrar,
    erro: erroContexto,
  } = useProdutor();

  const [formulario, setFormulario] =
    useState(FORMULARIO_INICIAL);

  const [erro, setErro] = useState("");

  const [processando, setProcessando] =
    useState(false);

  /* PRODUTOR JA CONECTADO */

  if (autenticado) {
    return (
      <Navigate
        to="/painel-produtor"
        replace
      />
    );
  }

  /* ATUALIZAR CAMPOS */

  function alterarCampo(evento) {

    const {
      name,
      value,
      type,
      checked,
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

    setErro("");
  }

  /* ========================================
     VALIDAR FORMULARIO
     ======================================== */

  function validarFormulario() {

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

    if (nome.length < 3) {
      return "Informe o nome completo do produtor.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "Informe um e-mail válido.";
    }

    if (email !== confirmarEmail) {
      return "Os e-mails informados não coincidem.";
    }

    if (
      telefone &&
      ![10, 11].includes(telefone.length)
    ) {
      return "Informe um telefone válido com DDD.";
    }

    if (formulario.propriedade.trim().length < 2) {
      return "Informe o nome da propriedade rural.";
    }

    if (formulario.comunidade.trim().length < 2) {
      return "Informe a comunidade ou localidade.";
    }

    if (formulario.cidade.trim().length < 2) {
      return "Informe o município.";
    }

    if (!ESTADOS.includes(formulario.uf)) {
      return "Selecione um estado válido.";
    }

    if (formulario.descricao.length > 500) {
      return "A descrição deve ter até 500 caracteres.";
    }

    if (!formulario.aceite) {
      return "Confirme o aceite da demonstração acadêmica.";
    }

    return "";
  }

  /* ========================================
     REALIZAR CADASTRO
     ======================================== */

  function realizarCadastro(evento) {

    evento.preventDefault();

    if (processando || erroContexto) return;

    setErro("");

    const erroValidacao = validarFormulario();

    if (erroValidacao) {
      setErro(erroValidacao);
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

        propriedade:
          formulario.propriedade.trim(),

        comunidade:
          formulario.comunidade.trim(),

        cidade:
          formulario.cidade.trim(),

        uf: formulario.uf,

        descricao:
          formulario.descricao.trim(),

      });

      if (!resultado.sucesso) {

        setErro(
          resultado.mensagem ||
          "Não foi possível realizar o cadastro."
        );

        return;
      }

      navigate("/login-produtor", {
        replace: true,
      });

    } catch (error) {

      console.error(error);

      setErro(
        "Ocorreu um erro ao cadastrar o produtor."
      );

    } finally {

      setProcessando(false);

    }
  }

  /* ========================================
     LIMPAR FORMULARIO
     ======================================== */

  function limparFormulario() {

    const confirmar = window.confirm(
      "Deseja limpar todas as informações preenchidas?"
    );

    if (!confirmar) return;

    setFormulario({
      ...FORMULARIO_INICIAL,
    });

    setErro("");
  }

  /* ========================================
     INTERFACE PRINCIPAL
     ======================================== */

  return (
    <section className="pagina-produtor">

      <div className="produtor-acesso-layout produtor-cadastro-layout">

        {/* APRESENTACAO */}

        <aside className="produtor-apresentacao">

          <div className="produtor-marca">

            <span aria-hidden="true">
              🌱
            </span>

            <strong>AgroFeira</strong>

          </div>

          <span className="produtor-etiqueta">

            Agricultura familiar

          </span>

          <h1>
            Sua produção merece novos caminhos.
          </h1>

          <p>
            Cadastre sua propriedade e participe
            de uma plataforma que valoriza
            o trabalho dos produtores rurais
            e aproxima o campo da cidade.
          </p>

          <div className="produtor-beneficios">

            <article>

              <span aria-hidden="true">🌾</span>

              <div>

                <h3>Valorize sua produção</h3>

                <p>
                  Apresente seus produtos
                  diretamente aos consumidores.
                </p>

              </div>

            </article>

            <article>

              <span aria-hidden="true">📱</span>

              <div>

                <h3>Gerenciamento digital</h3>

                <p>
                  Organize preços, estoques
                  e disponibilidade dos produtos.
                </p>

              </div>

            </article>

            <article>

              <span aria-hidden="true">🤝</span>

              <div>

                <h3>Comércio local</h3>

                <p>
                  Fortaleça a economia regional
                  e a agricultura familiar.
                </p>

              </div>

            </article>

            <article>

              <span aria-hidden="true">🌎</span>

              <div>

                <h3>Sustentabilidade</h3>

                <p>
                  Incentive o consumo consciente
                  e a produção de alimentos locais.
                </p>

              </div>

            </article>

          </div>

          <div className="produtor-localizacao">

            📍 Paragominas — Pará

          </div>

        </aside>

        {/* CONTEUDO DO CADASTRO */}

        <div className="produtor-acesso-conteudo">

          <Link
            to="/login-produtor"
            className="produtor-voltar"
          >
            ← Voltar ao login
          </Link>

          <section className="produtor-acesso-cartao produtor-cadastro-cartao">

            <div className="produtor-acesso-icone">

              🚜

            </div>

            <h2>Cadastro do produtor rural</h2>

            <p>
              Preencha as informações abaixo
              para criar sua conta AgroFeira.
            </p>

            <form
              className="produtor-formulario"
              onSubmit={realizarCadastro}
              noValidate
            >

              <fieldset disabled={processando}>

                {/* DADOS DO RESPONSAVEL */}

                <section className="produtor-formulario-secao">

                  <h3>
                    👤 Dados do responsável
                  </h3>

                  <p>
                    Informações de identificação
                    e acesso à plataforma.
                  </p>

                  <div className="produtor-campo">

                    <label htmlFor="produtor-nome">
                      Nome completo *
                    </label>

                    <input
                      id="produtor-nome"
                      name="nome"
                      type="text"
                      placeholder="Nome do produtor"
                      autoComplete="name"
                      value={formulario.nome}
                      onChange={alterarCampo}
                      maxLength={120}
                      required
                    />

                  </div>

                  <div className="produtor-campo">

                    <label htmlFor="produtor-email">
                      E-mail *
                    </label>

                    <input
                      id="produtor-email"
                      name="email"
                      type="email"
                      placeholder="produtor@example.com"
                      autoComplete="email"
                      value={formulario.email}
                      onChange={alterarCampo}
                      required
                    />

                  </div>

                  <div className="produtor-campo">

                    <label htmlFor="produtor-confirmar-email">
                      Confirmar e-mail *
                    </label>

                    <input
                      id="produtor-confirmar-email"
                      name="confirmarEmail"
                      type="email"
                      placeholder="Repita seu e-mail"
                      value={formulario.confirmarEmail}
                      onChange={alterarCampo}
                      required
                    />

                  </div>

                  <div className="produtor-campo">

                    <label htmlFor="produtor-telefone">
                      Telefone / WhatsApp
                    </label>

                    <input
                      id="produtor-telefone"
                      name="telefone"
                      type="tel"
                      placeholder="(91) 90000-0000"
                      autoComplete="tel"
                      value={formulario.telefone}
                      onChange={alterarCampo}
                    />

                    <small>
                      Campo opcional.
                    </small>

                  </div>

                </section>

                {/* DADOS DA PROPRIEDADE */}

                <section className="produtor-formulario-secao">

                  <h3>
                    🌱 Dados da propriedade rural
                  </h3>

                  <p>
                    Identifique sua propriedade
                    e região de produção.
                  </p>

                  <div className="produtor-campo">

                    <label htmlFor="produtor-propriedade">
                      Nome da propriedade *
                    </label>

                    <input
                      id="produtor-propriedade"
                      name="propriedade"
                      type="text"
                      placeholder="Ex.: Sítio Boa Esperança"
                      value={formulario.propriedade}
                      onChange={alterarCampo}
                      maxLength={120}
                      required
                    />

                  </div>

                  <div className="produtor-campo">

                    <label htmlFor="produtor-comunidade">
                      Comunidade / Localidade *
                    </label>

                    <input
                      id="produtor-comunidade"
                      name="comunidade"
                      type="text"
                      placeholder="Ex.: Colônia Boa Vista"
                      value={formulario.comunidade}
                      onChange={alterarCampo}
                      maxLength={120}
                      required
                    />

                  </div>

                  <div className="produtor-linha-campos">

                    <div className="produtor-campo">

                      <label htmlFor="produtor-cidade">
                        Município *
                      </label>

                      <input
                        id="produtor-cidade"
                        name="cidade"
                        type="text"
                        value={formulario.cidade}
                        onChange={alterarCampo}
                        maxLength={100}
                        required
                      />

                    </div>

                    <div className="produtor-campo">

                      <label htmlFor="produtor-uf">
                        Estado *
                      </label>

                      <select
                        id="produtor-uf"
                        name="uf"
                        value={formulario.uf}
                        onChange={alterarCampo}
                        required
                      >

                        {ESTADOS.map((uf) => (

                          <option
                            key={uf}
                            value={uf}
                          >
                            {uf}
                          </option>

                        ))}

                      </select>

                    </div>

                  </div>

                  <div className="produtor-campo">

                    <label htmlFor="produtor-descricao">
                      Sobre sua propriedade
                    </label>

                    <textarea
                      id="produtor-descricao"
                      name="descricao"
                      rows={5}
                      maxLength={500}
                      placeholder="Descreva os produtos cultivados, as atividades desenvolvidas e as características da propriedade."
                      value={formulario.descricao}
                      onChange={alterarCampo}
                    />

                    <small>
                      {formulario.descricao.length}/500
                      caracteres
                    </small>

                  </div>

                </section>

                {/* CONFIGURACAO INICIAL */}

                <section className="produtor-formulario-secao">

                  <h3>
                    📦 Configuração inicial
                  </h3>

                  <div className="produtor-aviso">

                    <p>
                      Após o cadastro, você poderá
                      configurar os seguintes recursos
                      pelo painel do produtor:
                    </p>

                    <ul>

                      <li>
                        Cadastro de produtos.
                      </li>

                      <li>
                        Preços e unidades de venda.
                      </li>

                      <li>
                        Estoque e disponibilidade.
                      </li>

                      <li>
                        Períodos de safra.
                      </li>

                      <li>
                        Pedido mínimo.
                      </li>

                      <li>
                        Entrega e pontos de retirada.
                      </li>

                    </ul>

                  </div>

                </section>

                {/* ACEITE ACADEMICO */}

                <section className="produtor-formulario-secao">

                  <h3>
                    📋 Termo de demonstração
                  </h3>

                  <div className="produtor-aviso">

                    <strong>
                      Ambiente acadêmico
                    </strong>

                    <p>
                      O AgroFeira é um protótipo
                      acadêmico. Os dados são
                      armazenados localmente
                      neste navegador.
                    </p>

                    <p>
                      Nenhuma venda, cobrança
                      ou transação financeira real
                      será realizada.
                    </p>

                  </div>

                  <label className="produtor-checkbox">

                    <input
                      type="checkbox"
                      name="aceite"
                      checked={formulario.aceite}
                      onChange={alterarCampo}
                      required
                    />

                    <span>
                      Estou ciente de que este
                      ambiente é demonstrativo
                      e utilizarei somente dados
                      fictícios. *
                    </span>

                  </label>

                </section>

              </fieldset>

              {/* MENSAGENS */}

              {(erro || erroContexto) && (

                <div
                  className="produtor-mensagem-erro"
                  role="alert"
                >

                  ⚠ {erro || erroContexto}

                </div>

              )}

              <small>
                * Campos obrigatórios.
              </small>

              {/* BOTOES */}

              <div className="produtor-formulario-acoes">

                <button
                  type="submit"
                  className="produtor-botao-primario"
                  disabled={
                    processando ||
                    Boolean(erroContexto)
                  }
                >

                  {processando
                    ? "Cadastrando..."
                    : "🌱 Criar conta de produtor"}

                </button>

                <button
                  type="button"
                  className="produtor-botao-secundario"
                  onClick={limparFormulario}
                  disabled={processando}
                >

                  Limpar formulário

                </button>

              </div>

            </form>

            <div className="produtor-separador">

              <span>
                Já possui cadastro?
              </span>

            </div>

            <Link
              to="/login-produtor"
              className="produtor-botao-secundario"
            >

              Entrar na minha conta

            </Link>

            <div className="produtor-acesso-cliente">

              <p>
                Deseja comprar produtos?
              </p>

              <Link to="/cadastro">

                Criar conta de cliente →

              </Link>

            </div>

          </section>

          <footer className="produtor-acesso-rodape">

            <strong>AgroFeira</strong>

            <p>
              Do campo para sua mesa.
            </p>

            <p>
              Tecnologia e agricultura familiar.
            </p>

          </footer>

        </div>

      </div>

    </section>
  );
}

/* ==========================================
   FIM DO CADASTRO DO PRODUTOR
   AGROFEIRA REACT - ETAPA 12.5
   ========================================== */
