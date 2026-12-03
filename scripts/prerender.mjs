import { copyFile, readFile, unlink, writeFile } from 'node:fs/promises'
import { profile, render, safeUrl, snapshot } from '../.ssr/entry-server.js'

const index = new URL('../dist/index.html', import.meta.url)
const cname = new URL('../dist/CNAME', import.meta.url)
const hostname = profile.domain.trim()
if (hostname && !/^(?:[a-z0-9-]+\.)+[a-z0-9-]+$/i.test(hostname)) {
  throw new Error('O domínio em src/config/profile.ts deve conter apenas o hostname.')
}

const deploymentUrl = process.env.PORTFOLIO_SITE_URL
const canonical = new URL(deploymentUrl || (hostname ? `https://${hostname}/` : profile.pagesUrl)).href
const title = `${profile.name} | Portfólio de jornalismo`
const image = new URL(profile.image, canonical).href
const escapeMarkup = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character])
const meta = (attribute, entries) => Object.entries(entries)
  .map(([name, content]) => `<meta ${attribute}="${name}" content="${escapeMarkup(content)}">`)
  .join('\n    ')

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${canonical}#thais-teixeira`,
      name: profile.name,
      alternateName: profile.fullName,
      jobTitle: profile.role,
      description: profile.description,
      affiliation: { '@type': 'CollegeOrUniversity', name: profile.institution.name, alternateName: profile.institution.acronym },
      url: canonical,
      sameAs: Object.values(profile.contacts).map(safeUrl).filter(Boolean),
    },
    {
      '@type': 'CollectionPage',
      '@id': `${canonical}#acervo`,
      name: `Acervo de ${profile.name}`,
      description: profile.description,
      url: canonical,
      author: { '@id': `${canonical}#thais-teixeira` },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: snapshot.length,
        itemListElement: snapshot.map((article, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'CreativeWork',
            name: article.title,
            ...(safeUrl(article.url) && { url: safeUrl(article.url) }),
          },
        })),
      },
    },
  ],
}
const metadata = [
  `<title>${escapeMarkup(title)}</title>`,
  `<link rel="canonical" href="${escapeMarkup(canonical)}">`,
  meta('name', { description: profile.description, keywords: profile.keywords.join(', ') }),
  meta('property', {
    'og:title': title,
    'og:description': profile.description,
    'og:type': 'website',
    'og:url': canonical,
    'og:image': image,
    'og:image:alt': profile.imageAlt,
    'og:locale': 'pt_BR',
  }),
  meta('name', {
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': profile.description,
    'twitter:image': image,
    'twitter:image:alt': profile.imageAlt,
  }),
  `<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>`,
].join('\n    ')

const template = await readFile(index, 'utf8')
const html = template
  .replace('<!--app-->', () => render())
  .replace(/<meta name="description"[^>]*>\s*<title>[^<]*<\/title>/, () => metadata)
await writeFile(index, html)
if (hostname && !deploymentUrl) await writeFile(cname, `${hostname}\n`)
else await unlink(cname)

const robots = `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', canonical).href}\n`
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${escapeMarkup(canonical)}</loc></url>\n</urlset>\n`
await Promise.all(['public', 'dist'].flatMap(directory => [
  writeFile(new URL(`../${directory}/robots.txt`, import.meta.url), robots),
  writeFile(new URL(`../${directory}/sitemap.xml`, import.meta.url), sitemap),
]))
await copyFile(index, new URL('../dist/404.html', import.meta.url))
