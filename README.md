# Nexa — site demo

Site de uma IA fictícia para empresas: landing page, páginas institucionais, autenticação demo e painel com agentes, chat e dashboard. Feito em HTML, CSS e JavaScript puros (sem build).

**No ar:** https://s1k-creator.github.io/nexa-site/

## Páginas

| Arquivo | Conteúdo |
| --- | --- |
| `index.html` | Landing: benefícios, como funciona, planos e FAQ |
| `app.html` | Painel da IA: setores, chat e aba `#dashboard` |
| `setor.html` | Detalhe do setor (`?setor=financeiro`, `atendimento`, `marketing`, `vendas`...) |
| `sobre.html` | Sobre a Nexa |
| `integracoes.html` | Catálogo de integrações com filtros |
| `seguranca.html` | Segurança, privacidade e LGPD |
| `ajuda.html` | Central de ajuda |
| `status.html` | Status dos sistemas |
| `carreiras.html` | Vagas e cultura |
| `contato.html` | Canais de contato |
| `legal.html` | Privacidade, termos e cookies |
| `login.html` / `cadastro.html` | Autenticação demo |

## Rodar localmente

Abra `index.html` no navegador. Não precisa de servidor nem de instalação.

## Estrutura

- `styles.css` — estilos da landing
- `pages.css` — estilos das páginas institucionais
- `auth.css` — estilos de login/cadastro
- `app.css` / `sector.css` — painel e páginas de setor
- `site.js` — interações do site (menu, planos, filtros, formulários)
- `_content/`, `_partials/`, `_build.ps1` — fontes e gerador das páginas institucionais (não publicados)
- `_backup/` — cópias de segurança locais (não publicadas)

## Aviso

Todos os dados, agentes, preços e respostas do chat são fictícios. É um projeto de demonstração.
