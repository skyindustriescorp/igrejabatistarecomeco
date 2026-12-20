# Site da Igreja Batista Recomeço · v1

Site estático (HTML + CSS + JS sem dependências), seguindo o padrão técnico do time (PADRAO-TECNICO-SITES.md).
Abre com dois cliques no `index.html` ou por qualquer servidor estático. Publicação prevista: GitHub Pages.

## Estrutura
- `index.html`: página única com as seções (início, horários, quem somos, história, valores, missão e propósito, células, ministérios, pastores, visite, Instagram).
- `assets/css/style.css`: tokens (cores, fontes, espaços, movimento) no topo; seções numeradas.
- `assets/js/app.js`: menu, revelações no scroll, próximo culto, copiar endereço, mapa sob demanda, botões magnéticos.
- `assets/img/`: logo leve (WebP, cruz vazada), imagem de compartilhamento `og.jpg`.
- `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, ícones.
- `_fonte/`: logo original em alta e a página usada para gerar o `og.jpg` (não é usada pelo site).

## Conteúdo provisório (marcado no site com selo amarelo)
- Quem somos, Nossa história, Valores, Missão, Propósito: textos genéricos, a confirmar com o pastor.
- Ministérios: lista comum de igrejas, a confirmar quais existem.
- Pastores: sem fotos e sem história ainda.

## Falta da igreja
- Fotos (e vídeo curto do culto para o hero).
- Textos reais: história, valores, missão, propósito, história do pastor André e da pastora Renata.
- Lista real de ministérios.
- WhatsApp da igreja (hoje os botões de contato abrem conversa no Instagram).
- Tema do ano de 2027, quando sair.
- Domínio próprio, se houver (hoje o endereço previsto é skyindustriescorp.github.io/igrejabatistarecomeco).

## Decisões técnicas da v1
- Fontes Fraunces (títulos) e Figtree (texto) via Google Fonts. Próximo passo de performance: hospedar subconjunto WOFF2 local.
- Sem 3D: o logo entra "crescendo" de baixo para cima e tem parallax leve.
- Mapa do Google só carrega no clique.
- "Próximo culto" é calculado no horário de Brasília e marca o cartão do próximo culto.
