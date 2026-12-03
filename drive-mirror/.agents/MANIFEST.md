# MANIFEST — Portifólios

Auditoria em 02/12/2026 às 22:48 (Brasília).

## Sincronização Drive → GitHub

O GitHub Actions executa a sincronização a cada 15 minutos e aceita execução manual. O destino é a pasta `drive-mirror/` da branch `main`. A origem é lida via OAuth de leitura e o token fica em GitHub Secrets.

- [Pasta de origem](https://drive.google.com/drive/folders/1rm-Dn2dVzeKVjf1koos7VZFFVhTjvtZ5)
- [Workflow](https://github.com/dhferreira13/Portifolios/actions/workflows/sync-drive.yml)
- Marcador localizado no histórico. [Commit](https://github.com/dhferreira13/Portifolios/commit/55d9635ee9cd519803475a81eef2a45c84f3c19e)
- Execução workflow_dispatch: success. [Log](https://github.com/dhferreira13/Portifolios/actions/runs/47014386346)
- Execução workflow_dispatch: cancelled. [Log](https://github.com/dhferreira13/Portifolios/actions/runs/47013685435)
- Execução workflow_dispatch: cancelled. [Log](https://github.com/dhferreira13/Portifolios/actions/runs/47012254214)
- Arquivos armazenados são comparados por checksum. Arquivos sem MD5, entre eles documentos nativos do Google, são exportados em formatos portáveis. O Git não representa diretórios vazios. Atalhos do Drive e metadados Git internos ficam fora do espelho.
- A pasta de instalação é filha da origem. O repositório público recebe os artefatos depositados sob ela.

## Inventário das 30 fontes

A triagem dos tópicos usou estrelas e atividade recente na API do GitHub, com seleção de três ou quatro fontes por tópico. As coleções foram filtradas pela árvore de arquivos. Os ZIPs contêm snapshots sem histórico Git.

| Nº | Fonte | Artefato e estado |
|---:|---|---|
| 1 | [topic:free-website](https://github.com/topics/free-website) | `tools-and-libs/Dan-Duran--hak3r/source.zip` (Dan-Duran/hak3r em 8c9f13f1c933, snapshot sem histórico)<br>`tools-and-libs/bhargav-rathod--json-folio/source.zip` (bhargav-rathod/json-folio em bb48f9e6913a, snapshot sem histórico)<br>`tools-and-libs/got-a-page--website/source.zip` (got-a-page/website em 86c7c740ab5a, snapshot sem histórico) |
| 2 | [topic:desenvolvimento-web](https://github.com/topics/desenvolvimento-web) | `tools-and-libs/DesignLiquido--liquido/liquido-1.5.2.tgz` (DesignLiquido/liquido, pacote npm empacotado)<br>`tools-and-libs/DesignLiquido--FolEs/source.zip` (DesignLiquido/FolEs em c7977e0b0ad2, snapshot sem histórico)<br>`tools-and-libs/gabrielaraujo-eng--JavaScript-Visualmente/source.zip` (gabrielaraujo-eng/JavaScript-Visualmente em 54eb96598596, snapshot sem histórico) |
| 3 | [kursku/skills](https://github.com/kursku/skills) | `skills/kursku--skills` (117 arquivos em 346c313fd2ec) |
| 4 | [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md) | `skills/anthropics--claude-plugins-official` (5 arquivos em e599fbcef8b3) |
| 5 | [flitzrrr/frontend-design-skills4](https://github.com/flitzrrr/frontend-design-skills4) | gh: Not Found (HTTP 404) |
| 6 | [topic:claude-code-skill](https://github.com/topics/claude-code-skill) | `mcp-servers/mksglu--context-mode/context-mode-2.2.4.tgz` (mksglu/context-mode, pacote npm empacotado)<br>`skills/QingYunA--answer-me-with-html` (QingYunA/answer-me-with-html em 4b65906f3133, skills extraídas)<br>`skills/oil-oil--oil-ui` (oil-oil/oil-ui em f0febcebb4ce, skills extraídas)<br>`tools-and-libs/glitternetwork--pinme/pinme-2.0.12.tgz` (glitternetwork/pinme, pacote npm empacotado) |
| 7 | [zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides) | `skills/zarazhangrui--frontend-slides` (8 arquivos em 9906a34d640d) |
| 8 | [withastro/astro](https://github.com/withastro/astro) | `tools-and-libs/withastro--astro/astro-7.4.14.tgz` (Distribuição npm) |
| 9 | [topic:astro-template](https://github.com/topics/astro-template) | `tools-and-libs/arthelokyo--astrowind/source.zip` (arthelokyo/astrowind em 14e1a691f805, snapshot sem histórico)<br>`tools-and-libs/surjithctly--astroship/source.zip` (surjithctly/astroship em da1272bb141a, snapshot sem histórico)<br>`tools-and-libs/chrismwilliams--astro-theme-cactus/source.zip` (chrismwilliams/astro-theme-cactus em a6f7485cf89d, snapshot sem histórico) |
| 10 | [topic:nextjs-boilerplate](https://github.com/topics/nextjs-boilerplate) | `tools-and-libs/theodorusclarence--ts-nextjs-tailwind-starter/source.zip` (theodorusclarence/ts-nextjs-tailwind-starter em c8fa9bab311a, snapshot sem histórico)<br>`tools-and-libs/ixartz--Next-JS-Landing-Page-Starter-Template/source.zip` (ixartz/Next-JS-Landing-Page-Starter-Template em cd6694e6c69e, snapshot sem histórico)<br>`tools-and-libs/NextJSTemplates--startup-nextjs/source.zip` (NextJSTemplates/startup-nextjs em 857b08bd0b28, snapshot sem histórico) |
| 11 | [tiagopgr/skills-ia](https://github.com/tiagopgr/skills-ia) | `skills/tiagopgr--skills-ia` (2 arquivos em 1983bef1bf86) |
| 12 | [topic:spreadsheet](https://github.com/topics/spreadsheet) | `tools-and-libs/handsontable--handsontable/handsontable-19.0.0.tgz` (handsontable/handsontable, pacote npm empacotado)<br>`tools-and-libs/qax-os--excelize/source.zip` (qax-os/excelize em 07dd409146ba, snapshot sem histórico)<br>`tools-and-libs/PHPOffice--PhpSpreadsheet/source.zip` (PHPOffice/PhpSpreadsheet em 136fb89009b6, snapshot sem histórico) |
| 13 | [htmlybr/skills](https://github.com/htmlybr/skills) | `skills/htmlybr--skills` (4 arquivos em b7b182ff1282) |
| 14 | [nexu-io/open-design](https://github.com/nexu-io/open-design) | `skills/nexu-io--open-design` (234 arquivos em 829d4c638608) |
| 15 | [motiondivision/motion](https://github.com/motiondivision/motion) | `tools-and-libs/motiondivision--motion/motion-14.14.0.tgz` (Distribuição npm) |
| 16 | [juliangarnier/anime](https://github.com/juliangarnier/anime) | `tools-and-libs/juliangarnier--anime/animejs-5.0.0.tgz` (Distribuição npm) |
| 17 | [animate-css/animate.css](https://github.com/animate-css/animate.css) | `tools-and-libs/animate-css--animate.css/animate.css-4.1.1.tgz` (Distribuição npm) |
| 18 | [airbnb/lottie-android](https://github.com/airbnb/lottie-android) | `tools-and-libs/airbnb--lottie-android/lottie-web-5.13.0.tgz` (Distribuição npm da implementação web, sem SDK Android) |
| 19 | [whaleyxbt/claude-motion](https://github.com/whaleyxbt/claude-motion) | `skills/whaleyxbt--claude-motion` (47 arquivos em 6f80380b9185) |
| 20 | [t3knobox/klik-anim-skill-creation](https://github.com/t3knobox/klik-anim-skill-creation) | `skills/t3knobox--klik-anim-skill-creation` (21 arquivos em 3e54925f685d) |
| 21 | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman) | `skills/juliusbrussee--caveman` (17 arquivos em 41d4d9afb04a) |
| 22 | [4pixeltechBR/Token-Saver](https://github.com/4pixeltechBR/Token-Saver) | `skills/4pixeltechBR--Token-Saver` (9 arquivos em b79f98d78faf) |
| 23 | [JayPokale/Chisle](https://github.com/JayPokale/Chisle) | `skills/JayPokale--Chisle` (7 arquivos em 2f927e7bfaf2) |
| 24 | [headroomlabs-ai/headroom](https://github.com/headroomlabs-ai/headroom) | `mcp-servers/headroomlabs-ai--headroom` (Documentação e metadados do projeto. Consulte a tabela de executáveis.) |
| 25 | [rtk-ai/rtk](https://github.com/rtk-ai/rtk) | `tools-and-libs/rtk-ai--rtk` (Documentação e metadados do projeto. Consulte a tabela de executáveis.) |
| 26 | [zdk/lowfat](https://github.com/zdk/lowfat) | `tools-and-libs/zdk--lowfat` (Documentação e metadados do projeto. Consulte a tabela de executáveis.) |
| 27 | [ojuschugh1/sqz](https://github.com/ojuschugh1/sqz) | `mcp-servers/ojuschugh1--sqz` (Documentação e metadados do projeto. Consulte a tabela de executáveis.) |
| 28 | [felixsim/bonsai-memory](https://github.com/felixsim/bonsai-memory) | `skills/felixsim--bonsai-memory` (12 arquivos em a57bd217d12a) |
| 29 | [jgravelle/jcodemunch-mcp](https://github.com/jgravelle/jcodemunch-mcp) | `mcp-servers/jgravelle--jcodemunch-mcp` (Documentação e metadados do projeto. Consulte a tabela de executáveis.) |
| 30 | [alexgreensh/token-optimizer](https://github.com/alexgreensh/token-optimizer) | `skills/alexgreensh--token-optimizer` (394 arquivos em 21c31fe1535c) |

## Execução local e dependências

- Skills: abra o `SKILL.md` na pasta da fonte e mantenha os arquivos auxiliares junto dele.
- Pacotes npm: a pasta `tools-and-libs/npm-runtime/` inclui um lockfile para reinstalar Astro, Motion, Anime.js, Animate.css, Lottie, Handsontable, Líquido e PinMe com `npm ci --ignore-scripts`. Os pacotes também foram resolvidos neste computador. Para Astro, use `npx astro --version` dentro do ambiente npm.
- Templates em ZIP: extraia para uma pasta de projeto e use o gerenciador indicado pelo projeto. Dependências dos templates e das bibliotecas foram resolvidas localmente conforme a tabela abaixo. Os builds completos dos templates não foram executados.
- RTK v1.3.0: execute `tools-and-libs/rtk-ai--rtk/bin/rtk.exe --version`. O executável oficial foi validado pelo checksum e iniciado em Windows.
- SQZ v2.2.0: execute `mcp-servers/ojuschugh1--sqz/bin/sqz.exe --version`. O mesmo diretório contém o executável MCP para Windows.
- Token Saver v3.0.0: executável oficial para Windows em `tools-and-libs/4pixeltechBR--Token-Saver/`. Para uma prévia use `audit --harness codex --dry-run`.
- Lowfat v0.9.0: pacote Linux x86-64 em `tools-and-libs/zdk--lowfat/`. A versão upstream não oferece binário Windows e a compilação nesse ambiente não foi validada.
- Claude Motion e Open Design: foram selecionadas skills e componentes de interface. O aplicativo Open Design completo e o build dos exemplos de Claude Motion não foram validados.

## Servidores MCP

| Servidor | Protocolo negociado | Ferramentas listadas | Estado |
|---|---|---:|---|
| headroom | 2024-11-05 | 3 | Registrado no Codex |
| jcodemunch | 2024-11-05 | 6 | Registrado no Codex |
| sqz | 2024-11-05 | 7 | Registrado no Codex |
| context-mode | 2024-11-05 | 9 | Registrado no Codex |
| playwright | 2024-11-05 | 25 | Registrado no Codex |

- Headroom 0.45.0 em modo offline e jCodeMunch 1.108.522 foram instalados com uv e têm wheels na pasta `mcp-servers/`.
- Context Mode e Playwright usam o runtime npm. O lockfile está em `mcp-servers/npm-runtime/`. O teste cobriu `initialize` e `tools/list` via stdio.
- RTK é CLI e Bonsai Memory é uma skill. O MCP de documentação do Remotion foi descontinuado pelo fornecedor.

## Ação Manual Pendente

- HTMLy pede OAuth. Para habilitar publicação, execute `codex mcp add htmly --url https://htmly.com.br/api/mcp` e `codex mcp login htmly`.
- Figma pede OAuth. Para habilitar, execute `codex mcp add figma --url https://mcp.figma.com/mcp` e `codex mcp login figma`.
- ElevenLabs exige `ELEVENLABS_API_KEY`. Modelo de configuração no `.mcp.json.example` de Claude Motion.

## Verificações

- 30 fontes com artefato ou indisponibilidade registrada. 29 com artefatos.
- Caminhos do inventário, integridade dos ZIPs e ausência de diretórios Git internos verificados.
- 5 servidores locais responderam e foram conferidos na configuração ativa do Codex.

## Dependências dos projetos selecionados

| Projeto | Estado |
|---|---|
| arthelokyo--astrowind | Dependências npm instaladas |
| bhargav-rathod--json-folio | Dependências npm instaladas |
| chrismwilliams--astro-theme-cactus | Dependências instaladas com pnpm@10 |
| Dan-Duran--hak3r | Dependências npm instaladas |
| DesignLiquido--FolEs | Dependências npm instaladas |
| gabrielaraujo-eng--JavaScript-Visualmente | Snapshot sem package.json na raiz |
| got-a-page--website | Snapshot sem package.json na raiz |
| ixartz--Next-JS-Landing-Page-Starter-Template | Dependências npm instaladas |
| NextJSTemplates--startup-nextjs | Dependências npm instaladas |
| PHPOffice--PhpSpreadsheet | Dependências de produção instaladas via Composer; classe Spreadsheet iniciada |
| qax-os--excelize | Dependências baixadas com Go e pacotes verificados com go list |
| surjithctly--astroship | Dependências instaladas com pnpm@10 |
| theodorusclarence--ts-nextjs-tailwind-starter | Dependências instaladas com pnpm@12.0.0 |
| whaleyxbt--claude-motion | Dependências npm instaladas |
- O snapshot inicial incluiu 1.028 arquivos inventariados no Drive e os 1.027 checksums MD5 disponíveis corresponderam. A execução do workflow confirmou a edição do marcador e a remoção do arquivo temporário.
