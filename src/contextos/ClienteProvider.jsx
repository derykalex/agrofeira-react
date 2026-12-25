
/* ==========================================
   AGROFEIRA REACT
   GERENCIAMENTO GLOBAL DE CLIENTES
   ETAPA 11.2
   Arquivo: src/contextos/ClienteProvider.jsx
   ========================================== */

import {
  useState,
  useMemo,
  useRef,
} from "react";

import {
  ClienteContext,
} from "./ClienteContext.js";

/* ==========================================
   1. CONFIGURACOES DE ARMAZENAMENTO
   ========================================== */

const CHAVE_CLIENTES =
  "agrofeira-clientes";

const CHAVE_SESSAO =
  "agrofeira-sessao-cliente";

/* ==========================================
   2. FUNCOES AUXILIARES
   ========================================== */

function gerarId(prefixo = "CLI") {

  return `${prefixo}-${crypto.randomUUID()}`;

}

function normalizarEmail(email) {

  return String(email || "")
    .trim()
    .toLowerCase();

}

function validarEmail(email) {

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    .test(email);

}

function sucesso(mensagem, dados = null) {

  return {
    sucesso: true,
    mensagem,
    dados,
  };

}

function falha(mensagem) {

  return {
    sucesso: false,
    mensagem,
  };

}

/* ==========================================
   3. RECUPERAR CLIENTES
   ========================================== */

function carregarClientes() {

  const dados = localStorage.getItem(
    CHAVE_CLIENTES
  );

  if (!dados) return [];

  const registros = JSON.parse(dados);

  if (!Array.isArray(registros)) {

    throw new Error(
      "Cadastro de clientes inválido."
    );

  }

  return registros;

}

/* ==========================================
   4. RECUPERAR SESSAO
   ========================================== */

function carregarEstadoInicial() {

  try {

    const clientes = carregarClientes();

    const sessao = localStorage.getItem(
      CHAVE_SESSAO
    );

    const clienteId = clientes.some(
      (cliente) => cliente.id === sessao
    )
      ? sessao
      : null;

    return {
      clientes,
      clienteId,
      erro: "",
    };

  } catch (error) {

    console.error(
      "Erro ao recuperar clientes:",
      error
    );

    return {
      clientes: [],
      clienteId: null,
      erro:
        "Não foi possível recuperar os dados locais.",
    };

  }

}

/* ==========================================
   5. COMPONENTE PRINCIPAL
   ========================================== */

export default function ClienteProvider({
  children,
}) {

  const [estado, setEstado] = useState(
    carregarEstadoInicial
  );

  const estadoRef = useRef(estado);

  const {
    clientes,
    clienteId,
    erro,
  } = estado;

  /* CLIENTE ATUAL */

  const cliente = useMemo(() => {

    return clientes.find(
      (registro) =>
        registro.id === clienteId
    ) || null;

  }, [clientes, clienteId]);

  const autenticado = Boolean(cliente);

  /* ========================================
     6. ATUALIZAR ESTADO
     ======================================== */

  function atualizarEstado(novoEstado) {

    estadoRef.current = novoEstado;

    setEstado(novoEstado);

  }

  /* ========================================
     7. PERSISTIR CLIENTES
     ======================================== */

  function salvarClientes(novosClientes) {

    if (estadoRef.current.erro) {

      return falha(
        "O armazenamento local precisa ser verificado."
      );

    }

    try {

      localStorage.setItem(
        CHAVE_CLIENTES,
        JSON.stringify(novosClientes)
      );

      atualizarEstado({

        ...estadoRef.current,

        clientes: novosClientes,

      });

      return sucesso(
        "Dados salvos com sucesso."
      );

    } catch (error) {

      console.error(error);

      return falha(
        "Não foi possível salvar os dados."
      );

    }

  }

  /* ========================================
     8. ATUALIZAR SESSAO
     ======================================== */

  function salvarSessao(id) {

    try {

      if (id) {

        localStorage.setItem(
          CHAVE_SESSAO,
          id
        );

      } else {

        localStorage.removeItem(
          CHAVE_SESSAO
        );

      }

      atualizarEstado({

        ...estadoRef.current,

        clienteId: id,

      });

      return sucesso(
        "Sessão atualizada."
      );

    } catch (error) {

      console.error(error);

      return falha(
        "Não foi possível atualizar a sessão."
      );

    }

  }

  /* ========================================
     9. CADASTRAR CLIENTE
     ======================================== */

  function cadastrar(dados = {}) {

    if (estadoRef.current.erro) {

      return falha(
        estadoRef.current.erro
      );

    }

    const nome = String(
      dados.nome || ""
    ).trim();

    const email = normalizarEmail(
      dados.email
    );

    const telefone = String(
      dados.telefone || ""
    ).trim();

    if (nome.length < 3) {

      return falha(
        "Informe um nome válido."
      );

    }

    if (!validarEmail(email)) {

      return falha(
        "Informe um e-mail válido."
      );

    }

    const existente =
      estadoRef.current.clientes.some(
        (registro) =>
          registro.email === email
      );

    if (existente) {

      return falha(
        "Este e-mail já está cadastrado."
      );

    }

    const data = new Date().toISOString();

    const novoCliente = {

      id: gerarId("CLI"),

      nome,

      email,

      telefone,

      perfil: "cliente",

      enderecos: [],

      favoritos: [],

      enderecoPadraoId: null,

      criadoEm: data,

      atualizadoEm: data,

      demonstracao: true,

    };

    const resultado = salvarClientes([

      ...estadoRef.current.clientes,

      novoCliente,

    ]);

    if (!resultado.sucesso) {

      return resultado;

    }

    const sessao = salvarSessao(
      novoCliente.id
    );

    if (!sessao.sucesso) {

      return sucesso(
        "Cadastro realizado. Acesse sua conta pela tela de login.",
        novoCliente
      );

    }

    return sucesso(
      "Cadastro realizado com sucesso!",
      novoCliente
    );

  }

  /* ========================================
     10. LOGIN DEMONSTRATIVO
     ======================================== */

  function login(emailInformado) {

    if (estadoRef.current.erro) {

      return falha(
        estadoRef.current.erro
      );

    }

    const email = normalizarEmail(
      emailInformado
    );

    if (!validarEmail(email)) {

      return falha(
        "Informe um e-mail válido."
      );

    }

    const encontrado =
      estadoRef.current.clientes.find(
        (registro) =>
          registro.email === email
      );

    if (!encontrado) {

      return falha(
        "Cliente não encontrado. Realize seu cadastro."
      );

    }

    const resultado = salvarSessao(
      encontrado.id
    );

    if (!resultado.sucesso) {

      return resultado;

    }

    return sucesso(
      `Bem-vindo(a), ${encontrado.nome}!`,
      encontrado
    );

  }

  /* ========================================
     11. LOGOUT
     ======================================== */

  function logout() {

    const resultado = salvarSessao(null);

    if (!resultado.sucesso) {

      return resultado;

    }

    return sucesso(
      "Você saiu da sua conta."
    );

  }

  /* ========================================
     12. OBTER CLIENTE ATUAL
     ======================================== */

  function obterClienteAtual() {

    const atual = estadoRef.current;

    return atual.clientes.find(
      (registro) =>
        registro.id === atual.clienteId
    ) || null;

  }

  /* ========================================
     13. SALVAR ALTERACOES DO CLIENTE
     ======================================== */

  function salvarClienteAtual(dados) {

    const atual = obterClienteAtual();

    if (!atual) {

      return falha(
        "Acesse sua conta para continuar."
      );

    }

    const atualizado = {

      ...atual,

      ...dados,

      id: atual.id,

      atualizadoEm:
        new Date().toISOString(),

    };

    const novosClientes =
      estadoRef.current.clientes.map(
        (registro) =>

          registro.id === atual.id

            ? atualizado

            : registro

      );

    const resultado = salvarClientes(
      novosClientes
    );

    if (!resultado.sucesso) {

      return resultado;

    }

    return sucesso(
      "Dados atualizados com sucesso.",
      atualizado
    );

  }

  /* ========================================
     14. ATUALIZAR PERFIL
     ======================================== */

  function atualizarPerfil(dados = {}) {

    const atual = obterClienteAtual();

    if (!atual) {

      return falha(
        "Cliente não identificado."
      );

    }

    const nome = String(
      dados.nome ?? atual.nome
    ).trim();

    const email = normalizarEmail(
      dados.email ?? atual.email
    );

    const telefone = String(
      dados.telefone ?? atual.telefone
    ).trim();

    if (nome.length < 3) {

      return falha(
        "Informe um nome válido."
      );

    }

    if (!validarEmail(email)) {

      return falha(
        "Informe um e-mail válido."
      );

    }

    const emailUtilizado =
      estadoRef.current.clientes.some(
        (registro) =>

          registro.email === email &&

          registro.id !== atual.id

      );

    if (emailUtilizado) {

      return falha(
        "Este e-mail pertence a outro cadastro."
      );

    }

    return salvarClienteAtual({

      nome,

      email,

      telefone,

    });

  }

  /* ========================================
     15. VALIDAR ENDERECO
     ======================================== */

  function prepararEndereco(dados = {}) {

    return {

      titulo: String(
        dados.titulo || "Minha residência"
      ).trim(),

      cep: String(
        dados.cep || ""
      ).replace(/\D/g, ""),

      logradouro: String(
        dados.logradouro || ""
      ).trim(),

      numero: String(
        dados.numero || ""
      ).trim(),

      bairro: String(
        dados.bairro || ""
      ).trim(),

      cidade: String(
        dados.cidade || ""
      ).trim(),

      uf: String(
        dados.uf || ""
      ).trim().toUpperCase(),

      complemento: String(
        dados.complemento || ""
      ).trim(),

      referencia: String(
        dados.referencia || ""
      ).trim(),

      ibge: String(
        dados.ibge || ""
      ).trim(),

    };

  }

  function enderecoValido(endereco) {

    return Boolean(

      endereco.cep.length === 8 &&

      endereco.logradouro &&

      endereco.numero &&

      endereco.bairro &&

      endereco.cidade &&

      /^[A-Z]{2}$/.test(endereco.uf)

    );

  }

  /* ========================================
     16. CADASTRAR ENDERECO
     ======================================== */

  function adicionarEndereco(dados = {}) {

    const atual = obterClienteAtual();

    if (!atual) {

      return falha(
        "Acesse sua conta."
      );

    }

    const endereco = prepararEndereco(
      dados
    );

    if (!enderecoValido(endereco)) {

      return falha(
        "Preencha todos os campos obrigatórios do endereço."
      );

    }

    const novoEndereco = {

      ...endereco,

      id: gerarId("END"),

      criadoEm:
        new Date().toISOString(),

    };

    const enderecos = [

      ...(atual.enderecos || []),

      novoEndereco,

    ];

    const enderecoPadraoId =

      atual.enderecoPadraoId ||

      novoEndereco.id;

    const resultado = salvarClienteAtual({

      enderecos,

      enderecoPadraoId,

    });

    if (!resultado.sucesso) {

      return resultado;

    }

    return sucesso(
      "Endereço cadastrado com sucesso.",
      novoEndereco
    );

  }

  /* ========================================
     17. EDITAR ENDERECO
     ======================================== */

  function atualizarEndereco(
    enderecoId,
    dados = {}
  ) {

    const atual = obterClienteAtual();

    if (!atual) {

      return falha(
        "Acesse sua conta."
      );

    }

    const existente =
      (atual.enderecos || []).find(
        (endereco) =>
          endereco.id === enderecoId
      );

    if (!existente) {

      return falha(
        "Endereço não encontrado."
      );

    }

    const endereco = prepararEndereco({

      ...existente,

      ...dados,

    });

    if (!enderecoValido(endereco)) {

      return falha(
        "Verifique os dados do endereço."
      );

    }

    const enderecos =
      atual.enderecos.map(
        (registro) =>

          registro.id === enderecoId

            ? {

                ...registro,

                ...endereco,

                atualizadoEm:
                  new Date().toISOString(),

              }

            : registro

      );

    return salvarClienteAtual({

      enderecos,

    });

  }

  /* ========================================
     18. REMOVER ENDERECO
     ======================================== */

  function removerEndereco(enderecoId) {

    const atual = obterClienteAtual();

    if (!atual) {

      return falha(
        "Acesse sua conta."
      );

    }

    const existentes =
      atual.enderecos || [];

    if (!existentes.some(
      (endereco) =>
        endereco.id === enderecoId
    )) {

      return falha(
        "Endereço não encontrado."
      );

    }

    const enderecos = existentes.filter(
      (endereco) =>
        endereco.id !== enderecoId
    );

    let enderecoPadraoId =
      atual.enderecoPadraoId;

    if (enderecoPadraoId === enderecoId) {

      enderecoPadraoId =
        enderecos[0]?.id || null;

    }

    return salvarClienteAtual({

      enderecos,

      enderecoPadraoId,

    });

  }

  /* ========================================
     19. DEFINIR ENDERECO PADRAO
     ======================================== */

  function definirEnderecoPadrao(
    enderecoId
  ) {

    const atual = obterClienteAtual();

    if (!atual) {

      return falha(
        "Acesse sua conta."
      );

    }

    const existe =
      (atual.enderecos || []).some(
        (endereco) =>
          endereco.id === enderecoId
      );

    if (!existe) {

      return falha(
        "Endereço não encontrado."
      );

    }

    return salvarClienteAtual({

      enderecoPadraoId: enderecoId,

    });

  }

  /* ========================================
     20. RECUPERAR ENDERECO PADRAO
     ======================================== */

  const enderecos =
    cliente?.enderecos || [];

  const enderecoPadrao =
    enderecos.find(
      (endereco) =>

        endereco.id ===
        cliente?.enderecoPadraoId

    ) || null;

  /* ========================================
     21. ADICIONAR FAVORITO
     ======================================== */

  function adicionarFavorito(produto) {

    const atual = obterClienteAtual();

    if (!atual) {

      return falha(
        "Acesse sua conta para salvar favoritos."
      );

    }

    if (
      !produto ||
      produto.id == null
    ) {

      return falha(
        "Produto inválido."
      );

    }

    const favoritos =
      atual.favoritos || [];

    const existe = favoritos.some(
      (registro) =>

        String(registro.id) ===
        String(produto.id)

    );

    if (existe) {

      return sucesso(
        "O produto já está nos favoritos."
      );

    }

    const favorito = {

      id: produto.id,

      nome: produto.nome || "",

      variedade: produto.variedade || "",

      foto: produto.foto || "",

      fotoAlt: produto.fotoAlt || "",

      precoCentavos:
        produto.precoCentavos ?? null,

      unidadeNome:
        produto.unidadeNome || "",

      produtorId:
        produto.produtorId ?? null,

      produtorNome:
        produto.produtorNome || "",

      adicionadoEm:
        new Date().toISOString(),

    };

    return salvarClienteAtual({

      favoritos: [

        ...favoritos,

        favorito,

      ],

    });

  }

  /* ========================================
     22. REMOVER FAVORITO
     ======================================== */

  function removerFavorito(produtoId) {

    const atual = obterClienteAtual();

    if (!atual) {

      return falha(
        "Acesse sua conta."
      );

    }

    const favoritos =
      (atual.favoritos || []).filter(
        (produto) =>

          String(produto.id) !==
          String(produtoId)

      );

    return salvarClienteAtual({

      favoritos,

    });

  }

  /* ========================================
     23. VERIFICAR FAVORITO
     ======================================== */

  function ehFavorito(produtoId) {

    const atual = obterClienteAtual();

    return Boolean(

      atual?.favoritos?.some(
        (produto) =>

          String(produto.id) ===
          String(produtoId)

      )

    );

  }

  /* ========================================
     24. ALTERNAR FAVORITO
     ======================================== */

  function alternarFavorito(produto) {

    if (!produto || produto.id == null) {

      return falha(
        "Produto inválido."
      );

    }

    if (ehFavorito(produto.id)) {

      return removerFavorito(
        produto.id
      );

    }

    return adicionarFavorito(
      produto
    );

  }

  /* ========================================
     25. LIMPAR FAVORITOS
     ======================================== */

  function limparFavoritos() {

    return salvarClienteAtual({

      favoritos: [],

    });

  }

  /* ========================================
     26. VALORES DO CONTEXTO
     ======================================== */

  const favoritos =
    cliente?.favoritos || [];

  const valor = {

    /* INFORMACOES */

    cliente,

    autenticado,

    erro,

    enderecos,

    enderecoPadrao,

    favoritos,

    quantidadeFavoritos:
      favoritos.length,

    quantidadeEnderecos:
      enderecos.length,

    /* AUTENTICACAO DEMONSTRATIVA */

    cadastrar,

    login,

    logout,

    /* PERFIL */

    atualizarPerfil,

    /* ENDERECOS */

    adicionarEndereco,

    atualizarEndereco,

    removerEndereco,

    definirEnderecoPadrao,

    /* FAVORITOS */

    adicionarFavorito,

    removerFavorito,

    alternarFavorito,

    ehFavorito,

    limparFavoritos,

  };

  /* ========================================
     27. DISPONIBILIZAR CONTEXTO
     ======================================== */

  return (

    <ClienteContext.Provider
      value={valor}
    >

      {children}

    </ClienteContext.Provider>

  );

}

/* ==========================================
   FIM DO ARQUIVO CLIENTEPROVIDER.JSX
   AGROFEIRA - ETAPA 11.2
   ========================================== */
