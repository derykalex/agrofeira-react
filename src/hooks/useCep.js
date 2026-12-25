
import { useState, useRef, useEffect } from "react";

export default function useCep() {
  const [endereco, setEndereco] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const requisicao = useRef(null);

  useEffect(() => {
    return () => requisicao.current?.abort();
  }, []);

  async function consultarCep(valor) {
    const cep = String(valor ?? "").replace(/\D/g, "");

    requisicao.current?.abort();
    requisicao.current = null;

    setErro("");
    setEndereco(null);
    setCarregando(false);

    if (cep.length !== 8) {
      setErro("Informe um CEP válido com 8 números.");
      return null;
    }

    const controller = new AbortController();
    requisicao.current = controller;

    setCarregando(true);

    try {
      const resposta = await fetch(
        `https://viacep.com.br/ws/${cep}/json/`,
        { signal: controller.signal }
      );

      if (!resposta.ok) {
        throw new Error("Não foi possível consultar o CEP.");
      }

      const dados = await resposta.json();

      if (dados.erro) {
        throw new Error("CEP não encontrado.");
      }

      if (controller.signal.aborted) {
        return null;
      }

      const resultado = {
        cep: dados.cep,
        logradouro: dados.logradouro || "",
        bairro: dados.bairro || "",
        cidade: dados.localidade || "",
        uf: dados.uf || "",
        complemento: dados.complemento || "",
        ibge: dados.ibge || "",
      };

      setEndereco(resultado);

      return resultado;

    } catch (error) {
      if (error.name !== "AbortError") {
        setErro(
          error.message ||
          "Erro ao consultar o endereço."
        );
      }

      return null;

    } finally {
      if (requisicao.current === controller) {
        setCarregando(false);
      }
    }
  }

  function limparEndereco() {
    requisicao.current?.abort();
    requisicao.current = null;

    setEndereco(null);
    setErro("");
    setCarregando(false);
  }

  return {
    endereco,
    carregando,
    erro,
    consultarCep,
    limparEndereco,
  };
}
