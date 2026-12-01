# IAMEI

Aplicativo de controle de estoque pensado para microempreendedores individuais (MEI) que ainda anotam tudo em caderno, planilha ou de cabeça.

A ideia: cadastrar produtos de um jeito simples (no futuro, só com a foto de uma lista), registrar vendas e ver rápido o que está acabando.

Teste online: https://SEU-USUARIO.github.io/iamei/

## O que já funciona

- Cadastro e login (de demonstração)
- Cadastro, edição e exclusão de produtos
- Registro de venda, que baixa o estoque sozinho
- Alerta de estoque baixo, valor total do estoque e produto mais vendido do mês
- Relatório simples do mês
- Adicionar produtos a partir de uma lista digitada (protótipo do recurso de foto)

## Como rodar

Baixe o repositório e abra o `index.html` no navegador. Os dados ficam no `localStorage`, ou seja, não existe servidor nem conta de verdade por enquanto.

## Estrutura

- `index.html`: página base
- `css/style.css`: visual (as cores ficam no começo do arquivo)
- `js/app.js`: dados, telas e ações

## Identidade visual

Verde `#4FC398`, fundo creme `#F4F1EA` e logo em azul-marinho. As telas foram desenhadas no Figma.

## Próximos passos

- Ler a foto da lista com IA/OCR e cadastrar os produtos automaticamente
- Login de verdade e dados na nuvem (Supabase ou Firebase)
- Versão instalável (PWA) e versão mobile em Flutter

## Créditos

Ideia, documentação e design das telas: Pedro Henrik.
