
import useCep from "../hooks/useCep.js";

export default function FormularioEndereco({
  endereco,
  onChange,
}) {
  const {
    carregando,
    erro,
    consultarCep,
    limparEndereco,
  } = useCep();

  function atualizarCampo(campo, valor) {
    onChange((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  }

  function formatarCep(valor) {
    return valor
      .replace(/\D/g, "")
      .slice(0, 8)
      .replace(/^(\d{5})(\d)/, "$1-$2");
  }

  function alterarCep(valor) {
    limparEndereco();

    onChange((anterior) => ({
      ...anterior,
      cep: formatarCep(valor),
      logradouro: "",
      bairro: "",
      cidade: "",
      uf: "",
    }));
  }

  async function buscarEndereco() {
    const resultado = await consultarCep(endereco.cep);

    if (!resultado) return;

    onChange((anterior) => {
      const cepAtual = anterior.cep.replace(/\D/g, "");
      const cepConsultado = resultado.cep.replace(/\D/g, "");

      if (cepAtual !== cepConsultado) {
        return anterior;
      }

      return {
        ...anterior,
        cep: resultado.cep,
        logradouro: resultado.logradouro,
        bairro: resultado.bairro,
        cidade: resultado.cidade,
        uf: resultado.uf,
        ibge: resultado.ibge,
      };
    });
  }

  return (
    <section className="formulario-endereco">

      <h2>📍 Endereço de entrega</h2>

      <p className="descricao-entrega">
        Informe o CEP para localizar seu endereço.
      </p>

      {/* CONSULTA DO CEP */}

      <div className="campo-endereco">
        <label htmlFor="cep">CEP *</label>

        <div className="consulta-cep">
          <input
            id="cep"
            name="cep"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
            maxLength={9}
            value={endereco.cep || ""}
            onChange={(evento) =>
              alterarCep(evento.target.value)
            }
            required
          />

          <button
            type="button"
            className="botao-buscar-cep"
            onClick={buscarEndereco}
            disabled={
              carregando ||
              (endereco.cep || "").replace(/\D/g, "")
                .length !== 8
            }
          >
            {carregando
              ? "Consultando..."
              : "Buscar CEP"}
          </button>
        </div>

        {carregando && (
          <p className="mensagem-cep" role="status">
            Localizando endereço...
          </p>
        )}

        {erro && (
          <p className="erro-cep" role="alert">
            {erro} Você também pode preencher
            o endereço manualmente.
          </p>
        )}
      </div>

      {/* RUA E NÚMERO */}

      <div className="linha-endereco rua-numero">

        <div className="campo-endereco">
          <label htmlFor="logradouro">
            Rua ou avenida *
          </label>

          <input
            id="logradouro"
            name="logradouro"
            type="text"
            autoComplete="address-line1"
            placeholder="Nome da rua"
            value={endereco.logradouro || ""}
            onChange={(evento) =>
              atualizarCampo(
                "logradouro",
                evento.target.value
              )
            }
            required
          />
        </div>

        <div className="campo-endereco">
          <label htmlFor="numero">
            Número *
          </label>

          <input
            id="numero"
            name="numero"
            type="text"
            placeholder="Nº ou S/N"
            value={endereco.numero || ""}
            onChange={(evento) =>
              atualizarCampo(
                "numero",
                evento.target.value
              )
            }
            required
          />
        </div>

      </div>

      {/* BAIRRO E COMPLEMENTO */}

      <div className="linha-endereco">

        <div className="campo-endereco">
          <label htmlFor="bairro">Bairro *</label>

          <input
            id="bairro"
            name="bairro"
            type="text"
            placeholder="Nome do bairro"
            value={endereco.bairro || ""}
            onChange={(evento) =>
              atualizarCampo(
                "bairro",
                evento.target.value
              )
            }
            required
          />
        </div>

        <div className="campo-endereco">
          <label htmlFor="complemento">
            Complemento
          </label>

          <input
            id="complemento"
            name="complemento"
            type="text"
            autoComplete="address-line2"
            placeholder="Casa, apartamento..."
            value={endereco.complemento || ""}
            onChange={(evento) =>
              atualizarCampo(
                "complemento",
                evento.target.value
              )
            }
          />
        </div>

      </div>

      {/* CIDADE E ESTADO */}

      <div className="linha-endereco cidade-uf">

        <div className="campo-endereco">
          <label htmlFor="cidade">Cidade *</label>

          <input
            id="cidade"
            name="cidade"
            type="text"
            autoComplete="address-level2"
            placeholder="Paragominas"
            value={endereco.cidade || ""}
            onChange={(evento) =>
              atualizarCampo(
                "cidade",
                evento.target.value
              )
            }
            required
          />
        </div>

        <div className="campo-endereco">
          <label htmlFor="uf">UF *</label>

          <input
            id="uf"
            name="uf"
            type="text"
            autoComplete="address-level1"
            placeholder="PA"
            maxLength={2}
            value={endereco.uf || ""}
            onChange={(evento) =>
              atualizarCampo(
                "uf",
                evento.target.value
                  .replace(/[^a-zA-Z]/g, "")
                  .toUpperCase()
              )
            }
            required
          />
        </div>

      </div>

      {/* PONTO DE REFERÊNCIA */}

      <div className="campo-endereco">
        <label htmlFor="referencia">
          Ponto de referência
        </label>

        <textarea
          id="referencia"
          name="referencia"
          rows={3}
          placeholder="Próximo à escola, mercado, igreja..."
          value={endereco.referencia || ""}
          onChange={(evento) =>
            atualizarCampo(
              "referencia",
              evento.target.value
            )
          }
        />
      </div>

      <div className="aviso-endereco">
        🔒 Seu endereço será utilizado para
        organizar a entrega do pedido.
      </div>

      <small>* Campos obrigatórios.</small>

    </section>
  );
}
