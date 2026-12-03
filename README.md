# Portfólio de Thaís Teixeira

Site editorial em React, TypeScript, Vite, Tailwind CSS e Motion. A versão estática renderiza o acervo no HTML e funciona com a cópia salva em `public/data/portfolio.json` quando a consulta ao Google Sheets estiver indisponível.

## Hospedagem gratuita

O deploy principal usa **GitHub Pages** com o endereço HTTPS padrão do repositório. Em **Settings → Pages**, a fonte é **GitHub Actions**. O workflow `deploy-pages.yml` publica o site a partir da branch `main`. O domínio próprio é opcional.

Para hospedar a mesma versão na Vercel ou no Cloudflare Pages, importe o repositório, selecione a branch `main`, use Node.js 22 ou superior e mantenha `npm run build` como comando e `dist` como saída. Para usar o endereço do provedor como URL canônica, preencha `pagesUrl` em `src/config/profile.ts` com esse endereço HTTPS e uma barra final.

## Desenvolvimento

Com Node.js 22 ou superior, rode `npm ci`, `npm run dev` e, para validar a entrega, `npm run build`. A saída fica em `dist/`.

Edite [src/config/profile.ts](src/config/profile.ts) para ajustar a apresentação, o e-mail, os links profissionais e o domínio. Os contatos aparecem assim que os campos forem preenchidos. Ao definir o hostname, o build preenche o modelo `public/CNAME` na saída `dist/CNAME` e adiciona a URL canônica. O build também gera metadados de SEO e compartilhamento, dados estruturados em JSON-LD e os arquivos `robots.txt` e `sitemap.xml`. Sem domínio próprio, as URLs usam o endereço do GitHub Pages em `pagesUrl`.

## Planilha e publicação

A aba com `gid=0` é a fonte do acervo. Para cadastrar uma matéria, preencha **Título, Subtítulo, Veículo, Link, Tipo, Editoria, Caso Outros Escreva Aqui**. Use uma URL HTTP(S) na coluna Link. Em Outros, o texto da última coluna vira a tag exibida.

Para ativar a atualização no navegador, abra a [planilha](https://docs.google.com/spreadsheets/d/1owEOEkvfbH0S_uHOToXR-lxG9Z9gEXzEGXCMhwoaWPk/edit?gid=0), clique em **Compartilhar** e selecione **Acesso geral → Qualquer pessoa com o link → Leitor → Concluído**. Mantenha na planilha apenas conteúdo destinado à publicação. Com a leitura pública ativa, o site consulta a planilha ao abrir, ao voltar para a aba e a cada minuto enquanto estiver visível. O agendamento do GitHub é de 15 minutos e pode atrasar conforme a fila do serviço.

| Workflow | Gatilho | Operação |
| --- | --- | --- |
| `sync-drive.yml` | Agenda e manual | Espelha o Drive exclusivamente em `drive-mirror/`, com `DRIVE_RCLONE_TOKEN`. |
| `update-sheet.yml` | Manual | Migra o cabeçalho antigo, formata e verifica os dropdowns, com `GOOGLE_CREDENTIALS`. |
| `sync-portfolio.yml` | A cada 15 min e manual | Exporta as sete colunas pelo Sheets v4, grava apenas o JSON e chama o deploy quando há mudança ou em execução manual. |
| `deploy-pages.yml` | Push relevante, manual e chamada interna | Compila a versão estática e publica o artefato no GitHub Pages. |

`GOOGLE_CREDENTIALS` deve ser o JSON de uma conta de serviço com acesso à planilha e API Sheets habilitada. A migração requer acesso de edição. A atualização do snapshot usa o mesmo Secret e não depende da opção de compartilhamento público.

## Domínio próprio

1. No repositório, acesse **Settings → Pages**, use **GitHub Actions** como fonte e informe o hostname em **Custom domain**. Registre o mesmo hostname em `src/config/profile.ts` e publique a alteração.
2. No provedor DNS, configure os registros abaixo conforme o hostname escolhido. Após a propagação e emissão do certificado, ative **Enforce HTTPS** em **Settings → Pages**.

| Tipo | Nome | Valor |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` ou outro subdomínio escolhido | `dhferreira13.github.io` |

Os registros A servem ao domínio raiz. Para publicar somente em um subdomínio, use o CNAME correspondente. O destino do CNAME é um hostname, sem `https://` e sem `/Portifolios`.
