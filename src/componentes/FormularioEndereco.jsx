import { useEffect } from "react";
import useCep from "../hooks/useCep.js";

export default function FormularioEndereco({ endereco, onChange }) {
  const { dados, carregando, erro, confirmado, tentarNovamente } = useCep(endereco.cep);

  function atualizarCampo(campo, valor) {
    onChange(anterior => ({ ...anterior, [campo]: valor }));
  }

  function alterarCep(valor) {
    const cep = valor.replace(/\D/g, "").slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2");
    onChange(anterior => ({
      ...anterior, cep, logradouro: "", bairro: "", cidade: "", uf: "", ibge: "", cepConfirmado: false,
    }));
  }

  // Sincroniza o formulário controlado com o resultado confirmado pela API ViaCEP.
  useEffect(() => {
    if (!confirmado) {
      if (endereco.cepConfirmado) onChange(a => ({ ...a, cepConfirmado: false }));
      return;
    }
    if (endereco.cepConfirmado && endereco.ibge === dados.ibge) return;
    onChange(anterior => ({
      ...anterior,
      cep: dados.cep,
      logradouro: dados.logradouro || anterior.logradouro || "",
      bairro: dados.bairro || anterior.bairro || "",
      cidade: dados.localidade,
      uf: dados.uf,
      ibge: dados.ibge,
      cepConfirmado: true,
    }));
  }, [confirmado, dados, endereco.cepConfirmado, endereco.ibge, onChange]);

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
            onClick={tentarNovamente}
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

        {confirmado && <p role="status">✓ CEP confirmado: {dados.logradouro}, {dados.bairro} – {dados.localidade}/{dados.uf}.</p>}

        {erro && (
          <p className="erro-cep" role="alert">
            {erro}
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
            readOnly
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
            readOnly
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
