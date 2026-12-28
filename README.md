# Ashlar Engenharia: landing page

Vite, GSAP (ScrollTrigger) e Lenis. O mesmo edifício vai do terreno vazio à obra pronta conforme a rolagem.

    npm install
    npm run dev       # desenvolvimento
    npm run build     # gera dist/, pronta para qualquer hospedagem estática

## O que preencher

- **`src/config.js`**: contato, endereço, serviços, dados institucionais, SEO e portfólio. Campo vazio não aparece no site.
- **`.env`** (copie de `.env.example`): `VITE_WHATSAPP` e `VITE_SITE_URL`. Sem número de WhatsApp, os botões de contato abrem o e-mail da empresa.
- **Projetos**: coloque as fotos em `public/projetos/` e adicione um item em `portfolio.projetos`. Os espaços reservados somem sozinhos.

## Onde está cada coisa

| Pasta | Conteúdo |
|---|---|
| `src/secoes/` | HTML de cada seção, montado no build por `vite.config.js` |
| `src/js/obra.js`, `fita.js` | Sequência da obra controlada pela rolagem |
| `src/js/animacoes.js` | Demais animações |
| `src/desenhos.js` | Desenhos técnicos em linha |
| `src/marca/tracos.js` | Logotipo vetorizado a partir de `midia/logo-original.jpg` |
| `public/obra/d` e `m` | Quadros da obra: desktop e celular |
| `obra3d/` | Modelo 3D e composição das imagens. Não entra no site |

## Como a obra foi feita

`midia/pronto.png` é uma imagem gerada por IA, não uma obra da Ashlar. `obra3d/obra.js` reconstrói o mesmo prédio em 3D com a câmera dessa imagem.

    npm run obra:render    # renderiza as etapas (placa de vídeo e Chrome; retoma se parar)
    npm run obra:quadros   # compõe e grava tudo em public/

A abertura usa `midia/hero.webp`. `obra3d/hero.mjs` abre espaço para o texto e calcula os raios de sol; `src/js/particulas.js` desenha a poeira ao vivo.

A estrutura iluminada do comparador é um render procedural:

- `obra3d/materiais.js`: cor, mapa de normais e mapa de rugosidade do concreto, terra, madeira, pintura e piso.
- `obra3d/ceu.js`: o céu. A mesma função pinta o fundo e ilumina a cena em HDR.
- `obra3d/estrutura-noite.mjs`: renderiza luz, oclusão e profundidade em ponto flutuante. `limpar.mjs` tira o ruído.
- `obra3d/noite.mjs`: luz volumétrica, brilho e correção de cor.

## Maquete 3D, comparador e portfólio

- **Maquete 3D** (`src/js/maquete.js`): cada peça tem sistema, pavimento e momento de entrada na obra. As cores ficam em `CORES`. É ilustrativa e só é baixada quando a seção se aproxima.
- **Comparador** (`src/secoes/comparar.js`): usa a estrutura iluminada, um quadro da sequência em `public/obra` e o prédio pronto, todos na mesma câmera.
- **Portfólio** (`src/config.js`): com `area` preenchida, a página soma os m² e mostra o total; com duas ou mais categorias, aparecem os filtros. Do quarto projeto em diante, eles ficam no botão "Ver mais projetos".
