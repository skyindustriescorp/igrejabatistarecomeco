# Site da Igreja Batista Recomeço · v2 (com editor)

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
- Aprovação das fotos pelos pastores; vídeo curto do culto para o hero, se quiserem.
- Textos reais: história, valores, missão, propósito, história do pastor André e da pastora Renata.
- Lista real de ministérios.
- WhatsApp da igreja (hoje os botões de contato abrem conversa no Instagram).
- Tema do ano de 2027, quando sair.
- Domínio próprio, se houver (hoje o endereço previsto é ibrecomeco.online).

## Decisões técnicas da v1
- Fontes Fraunces (títulos) e Figtree (texto) via Google Fonts. Próximo passo de performance: hospedar subconjunto WOFF2 local.
- Sem 3D: o logo entra "crescendo" de baixo para cima e tem parallax leve.
- Mapa do Google só carrega no clique.
- "Próximo culto" é calculado no horário de Brasília e marca o cartão do próximo culto.

## Página Mídia (v1.1, 21/12/2026)
- `midia/index.html`: culto ao vivo, cultos anteriores (playlists do YouTube) e galeria de fotos. Script próprio: `assets/js/midia.js`.
- Ao vivo: o YouTube não informa se o canal está no ar sem chave de API, então o site usa a agenda (quarta 19h30, domingo 10h e 19h; de 15 min antes até 2h30 depois). Fora desse horário mostra a próxima transmissão e o último culto. O botão "Abrir transmissão ao vivo" funciona a qualquer hora (cultos extras). Para mudar os horários: `STREAMS` no topo de `midia.js`.
- Playlists automáticas do canal UCb6bBa4aac96uaNBrrMfPEA: UULV… (transmissões ao vivo) e UULF… (vídeos). Atualizam sozinhas, sem mexer no site.
- Os vídeos só carregam no clique (youtube-nocookie nas playlists).
- Fotos: 20 escolhidas da pasta enviada, sem crianças (pedido do Felipe), em `assets/img/fotos/` (AVIF + WebP, 480/960/1440–1600 px, sem EXIF). Mapa para os arquivos originais em `_fonte/fotos.json`. Galeria com lightbox (setas, ESC, arrastar no celular).
- Página inicial: foto da igreja reunida em Quem somos, foto em Células, faixa "Culto ao vivo e fotos" antes de Visite, e link Mídia no menu e no rodapé.

## v2 (21/12/2026): editor do site e endereços limpos
- **Editor:** Pages CMS (https://app.pagescms.org). Configuração em `.pages.yml`. A igreja edita avisos, fotos, horários, textos, ministérios e pastores sem mexer em código; ao salvar, o GitHub Pages publica sozinho em 1 a 2 minutos.
- **Acesso:** o dono do repositório entra no Pages CMS com o GitHub, abre este repositório e convida as pessoas por e-mail em *Collaborators*. Quem foi convidado entra só com o e-mail (link mágico), sem conta no GitHub.
- **Conteúdo editável:** `_data/*.yml` (um arquivo por parte do site). Fotos enviadas vão para `assets/img/uploads/` e são reduzidas pela Action `otimizar-fotos.yml`.
- **Site agora é Jekyll** (o GitHub Pages monta sozinho): `_layouts/base.html` (cabeçalho, rodapé), `_includes/home.html` (página inicial), `midia.html`.
- **Manual para a igreja:** `MANUAL-DO-EDITOR.pdf` (fonte em `_fonte/manual-do-editor.html`, gerar PDF com Chrome/Playwright).
- **Páginas novas:** pasta `_paginas/` (uma por arquivo .md), criadas pelo editor em "Páginas extras". Endereço = nome do arquivo.
- **Endereços limpos:** `/`, `/quem-somos`, `/celulas`, `/ministerios`, `/pastores`, `/visite`, `/valores`, `/midia`… Cada seção tem um arquivo `.html` na raiz que mostra a página inicial já na seção. Endereços antigos com `.html` ou `/midia/` são corrigidos sozinhos.
- Versões estáticas antigas guardadas em `_fonte/`.
