# Portfólio de Thaís Teixeira

Site editorial em React, TypeScript, Vite, Tailwind CSS e Motion. A versão estática renderiza o acervo no HTML e funciona com a cópia salva em `public/data/portfolio.json` quando a consulta ao Google Sheets estiver indisponível.

## Live Demo / Deploy

[Abrir o portfólio publicado](https://dhferreira13.github.io/Portifolios/)

O deploy principal usa **GitHub Pages** com o endereço HTTPS padrão do repositório. Em **Settings → Pages**, a fonte é **GitHub Actions**. O workflow `deploy-pages.yml` publica o site a partir da branch `main`. O domínio próprio é opcional.

### Cloudflare Pages

O workflow **Publicar portfólio no Cloudflare Pages** roda manualmente na branch `main`. Ele verifica a conta, cria o projeto Direct Upload `portfolio-thais` se necessário, compila em `dist/` e valida a URL de produção. O endereço HTTPS fornecido pelo Cloudflare aparece no resumo da execução e é usado no SEO dessa versão.

No GitHub, em **Settings → Secrets and variables → Actions**, configure:

- `CLOUDFLARE_API_TOKEN` com a permissão **Account → Cloudflare Pages → Edit**, limitada à conta de publicação.
- `CLOUDFLARE_ACCOUNT_ID` com o ID dessa conta.

Depois execute **Actions → Publicar portfólio no Cloudflare Pages → Run workflow**, selecionando `main`. Se já houver um projeto com esse nome, ele deve aceitar Direct Upload e ter `main` como branch de produção.


## Desenvolvimento

Com Node.js 22 ou superior, rode `npm ci`, `npm run dev` e, para validar a entrega, `npm run build`. A saída fica em `dist/`.

Edite [src/config/profile.ts](src/config/profile.ts) para publicar a foto oficial, os contatos profissionais e os trabalhos da seção Mídias Sociais. Coloque as imagens locais em `public/images/` e use o caminho relativo a `public/`. Os ícones aparecem quando seus contatos estão configurados. Após preencher os campos, eles abrem o canal direto, e o botão de telefone usa o número internacional em `phone.number` ou o WhatsApp configurado. A fonte Atkinson Hyperlegible do Google Fonts é servida localmente nos quatro estilos usados pelo projeto.

Ao definir o domínio, o build gera `dist/CNAME` e atualiza a URL canônica, os metadados de compartilhamento, os dados estruturados e o sitemap. Sem domínio próprio, usa o endereço GitHub Pages configurado em `pagesUrl`.

## Planilha e publicação

A aba com `gid=0` é a fonte do acervo. Para cadastrar uma matéria, preencha **Título, Subtítulo, Veículo, Link, Tipo, Editoria, Caso Outros Escreva Aqui, Destaques**. Use uma URL HTTP(S) na coluna Link. Em Outros, o texto da última coluna vira a tag exibida. Na coluna Destaques, selecione Sim para mostrar o selo e priorizar a matéria no acervo.

Para ativar a atualização no navegador, abra a [planilha](https://docs.google.com/spreadsheets/d/1owEOEkvfbH0S_uHOToXR-lxG9Z9gEXzEGXCMhwoaWPk/edit?gid=0), clique em **Compartilhar** e selecione **Acesso geral → Qualquer pessoa com o link → Leitor → Concluído**. Mantenha na planilha apenas conteúdo destinado à publicação. Com a leitura pública ativa, o site consulta a planilha ao abrir, ao voltar para a aba e a cada minuto enquanto estiver visível. O agendamento do GitHub é de 15 minutos e pode atrasar conforme a fila do serviço.

| Workflow | Gatilho | Operação |
| --- | --- | --- |
| `sync-drive.yml` | Agenda e manual | Espelha o Drive em `drive-mirror/`, com `DRIVE_RCLONE_TOKEN`. Quando o PDF do currículo muda, atualiza `public/cv-thais-teixeira.pdf` e publica o site. |
| `update-sheet.yml` | Manual | Migra o cabeçalho antigo, formata e verifica os dropdowns, com `GOOGLE_CREDENTIALS`. |
| `sync-portfolio.yml` | A cada 15 min e manual | Exporta as oito colunas pelo Sheets v4, grava apenas o JSON e chama o deploy quando há mudança ou em execução manual. |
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
