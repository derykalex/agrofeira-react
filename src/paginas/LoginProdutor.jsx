
/* ==========================================
   AGROFEIRA REACT
   LOGIN DO PRODUTOR RURAL
   ETAPA 12.4
   Arquivo: src/paginas/LoginProdutor.jsx
   ========================================== */

import { useState } from "react";

import {
  Link,
  Navigate,
  useNavigate,
} from "react-router";

import useProdutor from "../hooks/useProdutor.js";

/* COMPONENTE PRINCIPAL */

export default function LoginProdutor() {

  const navigate = useNavigate();

  const {
    autenticado,
    login,
    erro: erroContexto,
  } = useProdutor();

  const [email, setEmail] = useState("");

  const [erro, setErro] = useState("");

  const [processando, setProcessando] =
    useState(false);

  /* REDIRECIONAR PRODUTOR CONECTADO */

  if (autenticado) {
    return (
      <Navigate
        to="/painel-produtor"
        replace
      />
    );
  }

  /* VALIDAR E REALIZAR LOGIN */

  function entrar(evento) {

    evento.preventDefault();

    setErro("");

    if (processando) return;

    const emailNormalizado = email
      .trim()
      .toLowerCase();

    if (!emailNormalizado) {
      setErro("Informe seu e-mail.");
      return;
    }

    const emailValido =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(emailNormalizado);

    if (!emailValido) {
      setErro("Informe um e-mail válido.");
      return;
    }

    setProcessando(true);

    try {

      const resultado = login(
        emailNormalizado
      );

      if (!resultado.sucesso) {

        setErro(
          resultado.mensagem ||
          "Não foi possível acessar sua conta."
        );

        return;
      }

      navigate("/painel-produtor", {
        replace: true,
      });

    } catch (error) {

      console.error(error);

      setErro(
        "Ocorreu um erro ao acessar sua conta."
      );

    } finally {

      setProcessando(false);

    }
  }

  /* INTERFACE PRINCIPAL */

  return (
    <section className="pagina-produtor">

      <div className="produtor-acesso-layout">

        {/* APRESENTACAO DO PORTAL */}

        <aside className="produtor-apresentacao">

          <div className="produtor-marca">

            <span aria-hidden="true">
              🌱
            </span>

            <strong>AgroFeira</strong>

          </div>

          <span className="produtor-etiqueta">
            Portal do produtor rural
          </span>

          <h1>
            Do campo para novas oportunidades.
          </h1>

          <p>
            Conecte sua produção aos consumidores
            de Paragominas e fortaleça a agricultura
            familiar da nossa região.
          </p>

          <div className="produtor-beneficios">

            <article>

              <span aria-hidden="true">🥬</span>

              <div>

                <h3>Gerencie seus produtos</h3>

                <p>
                  Cadastre produtos, preços
                  e informações de safra.
                </p>

              </div>

            </article>

            <article>

              <span aria-hidden="true">📦</span>

              <div>

                <h3>Controle seu estoque</h3>

                <p>
                  Acompanhe quantidades disponíveis
                  e produtos com estoque baixo.
                </p>

              </div>

            </article>

            <article>

              <span aria-hidden="true">📋</span>

              <div>

                <h3>Acompanhe seus pedidos</h3>

                <p>
                  Organize pedidos, entregas
                  e retiradas presenciais.
                </p>

              </div>

            </article>

            <article>

              <span aria-hidden="true">📊</span>

              <div>

                <h3>Visualize seus resultados</h3>

                <p>
                  Consulte indicadores de desempenho
                  e vendas simuladas.
                </p>

              </div>

            </article>

          </div>

          <div className="produtor-localizacao">

            📍 Paragominas — Pará

          </div>

        </aside>

        {/* FORMULARIO DE LOGIN */}

        <div className="produtor-acesso-conteudo">

          <Link
            to="/"
            className="produtor-voltar"
          >
            ← Voltar ao AgroFeira
          </Link>

          <section className="produtor-acesso-cartao">

            <div className="produtor-acesso-icone">
              👨‍🌾
            </div>

            <h2>Área do produtor</h2>

            <p>
              Acesse sua conta para gerenciar
              sua propriedade rural.
            </p>

            <form
              className="produtor-formulario"
              onSubmit={entrar}
              noValidate
            >

              <div className="produtor-campo">

                <label htmlFor="email-produtor">

                  E-mail cadastrado

                </label>

                <input
                  id="email-produtor"
                  name="email"
                  type="email"
                  placeholder="produtor@example.com"
                  autoComplete="email"
                  value={email}
                  required
                  disabled={processando}
                  onChange={(evento) => {
                    setEmail(evento.target.value);
                    setErro("");
                  }}
                />

                <small>
                  Utilize o e-mail informado
                  no cadastro do produtor.
                </small>

              </div>

              {(erro || erroContexto) && (

                <div
                  className="produtor-mensagem-erro"
                  role="alert"
                >

                  ⚠ {erro || erroContexto}

                </div>

              )}

              <button
                type="submit"
                className="produtor-botao-primario"
                disabled={
                  processando ||
                  Boolean(erroContexto)
                }
              >

                {processando
                  ? "Acessando..."
                  : "Entrar no painel"}

              </button>

            </form>

            <div className="produtor-separador">

              <span>Ainda não possui cadastro?</span>

            </div>

            <Link
              to="/cadastro-produtor"
              className="produtor-botao-secundario"
            >

              🌱 Cadastrar minha propriedade

            </Link>

            <div className="produtor-acesso-cliente">

              <p>Você deseja comprar produtos?</p>

              <Link to="/login">

                Acessar área do cliente →

              </Link>

            </div>

            <div className="produtor-aviso">

              <strong>
                🔒 Ambiente de demonstração acadêmica
              </strong>

              <p>
                O acesso é demonstrativo e utiliza
                armazenamento local no navegador.
                Não informe dados pessoais reais.
                Nenhuma senha é solicitada.
              </p>

            </div>

          </section>

          <footer className="produtor-acesso-rodape">

            <strong>AgroFeira</strong>

            <p>
              Tecnologia, sustentabilidade
              e agricultura familiar.
            </p>

          </footer>

        </div>

      </div>

    </section>
  );
}

/* ==========================================
   FIM DO LOGIN DO PRODUTOR
   AGROFEIRA REACT - ETAPA 12.4
   ========================================== */
