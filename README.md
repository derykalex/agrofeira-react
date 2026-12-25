# AgroFeira React

Projeto final da Aula 12 — agricultura familiar de Paragominas, PA.
Autor acadêmico: **Alex da Silva Oliveira**, Bacharelado em Sistemas de Informação, UFRA — Campus Paragominas.

## Executar

Na pasta com package.json, com Node e npm instalados:

```sh
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite (normalmente http://localhost:5173). A conexão à internet é necessária para as consultas à API da disciplina, ViaCEP e Open-Meteo.

```sh
npm test
npm run lint
npm run build
npm run preview
```

O build escreve em docs, inclui 404.html igual a index.html e usa a base /agrofeira-react/. A prévia normalmente abre em http://localhost:4173/agrofeira-react/.

## Projeto

- src/paginas: rotas públicas, carrinho, pedidos, área de cliente e área de agricultor.
- src/componentes: cabeçalho, rodapé, cartões, campos de endereço, seleção de ponto.
- src/contextos: tema, carrinho (useReducer), cliente e produtor.
- src/hooks: consulta HTTP (useApi), CEP, leitura dos contextos.
- src/utils: cálculo e validação do pedido, frete, pontos comuns.
- src/tokens.css: paleta clara e escura; camadas declaradas em camadas.css.
- tests: testes unitários das regras do domínio.

O catálogo lê a API da disciplina. Cadastros, estoque demonstrativo de produtores locais, carrinho, pedidos e tema persistem no localStorage. A compra é simulada; o visitante pode finalizar sem conta, e as contas locais mantêm históricos separados. A API não grava pedidos. Não use senhas ou dados pessoais reais: autenticação e persistência são demonstrativas, não equivalem a um sistema de produção com servidor.

## Publicação

Repositório: https://github.com/derykalex/agrofeira-react

Endereço previsto do Pages: https://derykalex.github.io/agrofeira-react/

Após gerar o build, enviar docs e os fontes à branch main. No GitHub Settings > Pages, escolher Deploy from a branch > main > /docs. Conferir o endereço direto /agrofeira-react/produto/7. Não considerar publicado antes de verificar no navegador.

## Registro e limites

Revisão assistida sobre o ZIP original enviado pelo aluno, com preservação dos módulos extras. O aluno deve testar, compreender o código, revisar as respostas com suas próprias palavras e produzir as capturas exigidas pelo professor. A validação de rede, de contraste e dos fluxos completos deve ser confirmada no navegador antes da entrega.
