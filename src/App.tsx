import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useScroll } from 'motion/react'
import { ArrowDown, ArrowUpRight, AtSign, Camera, BriefcaseBusiness, Mail, MessageCircle, Search } from 'lucide-react'
import { profile } from './config/profile'
import { type Article, deskLabel, desks, livePortfolio, safeUrl, searchKey, snapshot, types } from './portfolio'

const reveal = {
  rest: {},
  enter: { transition: { staggerChildren: 0.08 } },
}
const rise = {
  rest: { y: 15 },
  enter: { y: 0, transition: { duration: 0.5 } },
}

const contactLinks = [
  { label: 'E-mail', url: profile.contacts.email ? `mailto:${profile.contacts.email}` : '', Icon: Mail },
  { label: 'WhatsApp', url: safeUrl(profile.contacts.whatsapp), Icon: MessageCircle },
  { label: 'LinkedIn', url: safeUrl(profile.contacts.linkedin), Icon: BriefcaseBusiness },
  { label: 'Instagram', url: safeUrl(profile.contacts.instagram), Icon: Camera },
  { label: 'X', url: safeUrl(profile.contacts.x), Icon: AtSign },
].filter(({ url }) => url)

function Contacts({ iconsOnly = false }: { iconsOnly?: boolean }) {
  return <ul className={iconsOnly ? 'social-icons' : 'social-links'}>
    {contactLinks.map(({ label, url, Icon }) => (
      <li key={label}>
        <a href={url} aria-label={label}
          target={url.startsWith('mailto:') ? undefined : '_blank'}
          rel={url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}>
          <Icon size={18} aria-hidden="true" />{!iconsOnly && label}
        </a>
      </li>
    ))}
  </ul>
}

function usePortfolio() {
  const [articles, setArticles] = useState(snapshot)
  const [live, setLive] = useState(false)
  useEffect(() => {
    let controller: AbortController | undefined
    let mounted = true
    async function refresh() {
      controller?.abort()
      const request = new AbortController()
      controller = request
      const deadline = window.setTimeout(() => request.abort(), 8000)
      try {
        const items = await livePortfolio(request.signal)
        if (mounted && controller === request) {
          setArticles(items)
          setLive(true)
        }
      } catch {
        if (mounted && controller === request) setLive(false)
      } finally {
        window.clearTimeout(deadline)
      }
    }
    function refreshVisible() {
      if (document.visibilityState === 'visible') void refresh()
    }
    void refresh()
    window.addEventListener('focus', refreshVisible)
    window.addEventListener('pageshow', refreshVisible)
    const interval = window.setInterval(refreshVisible, 60_000)
    return () => {
      mounted = false
      controller?.abort()
      window.removeEventListener('focus', refreshVisible)
      window.removeEventListener('pageshow', refreshVisible)
      window.clearInterval(interval)
    }
  }, [])
  return { articles, live }
}

function distinct(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

function ArticleCard({ article, index }: { article: Article; index: number }) {
  const label = deskLabel(article)
  return (
    <motion.article layout className="article-card"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.13 } }}
      transition={{ layout: { type: 'spring', stiffness: 330, damping: 32 }, delay: Math.min(index, 5) * 0.04 }}>
      <div className="card-meta">
        {article.outlet && <span className="outlet">{article.outlet}</span>}
        {article.type && <span className="badge type" data-tone={(types.indexOf(article.type) + 4) % 4}>{article.type}</span>}
        {label && <span className="badge desk" data-tone={(desks.indexOf(article.desk) + 5) % 5}>{label}</span>}
      </div>
      <h3>{article.title}</h3>
      {article.subtitle && <p>{article.subtitle}</p>}
      {article.url && <a className="read-link" href={article.url} target="_blank" rel="noopener noreferrer"
        aria-label={`Ler matéria: ${article.title}`}>
        Ler matéria <ArrowUpRight size={17} aria-hidden="true" />
      </a>}
    </motion.article>
  )
}

export function App() {
  const { articles, live } = usePortfolio()
  const { scrollYProgress } = useScroll()
  const [query, setQuery] = useState('')
  const [desk, setDesk] = useState('')
  const [type, setType] = useState('')
  const [outlet, setOutlet] = useState('')
  const outlets = distinct(articles.map(article => article.outlet))
  const custom = distinct(articles.filter(article => article.desk === 'Outros').map(article => article.customDesk))
  const keywords = searchKey(query).split(/\s+/).filter(Boolean)
  const results = articles
    .map((article, index) => ({ article, index }))
    .filter(({ article }) =>
      (!desk || (desk.startsWith('custom:') ? article.desk === 'Outros' && article.customDesk === desk.slice(7) : article.desk === desk))
      && (!type || article.type === type)
      && (!outlet || article.outlet === outlet)
      && keywords.every(word => searchKey([article.title, article.subtitle, article.outlet, deskLabel(article)].join(' ')).includes(word)),
    )
  const metrics = [
    [articles.length, 'Matérias publicadas'],
    [outlets.length, 'Veículos'],
    [articles.filter(article => ['Reportagem', 'Entrevista'].includes(article.type)).length, 'Reportagens e entrevistas'],
    [distinct(articles.map(deskLabel)).length, 'Editorias cobertas'],
  ] as const

  function clearFilters() {
    setQuery('')
    setDesk('')
    setType('')
    setOutlet('')
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <header className="masthead">
        <div className="shell masthead-inner">
          <a className="wordmark" href="#inicio">{profile.name}</a>
          <nav aria-label="Navegação principal"><a href="#acervo">Acervo</a><a href="#contato">Contato</a></nav>
          {contactLinks.length > 0 && <Contacts iconsOnly />}
        </div>
      </header>
      <main id="inicio">
        <section className="shell hero" aria-labelledby="hero-title">
          <motion.div className="hero-copy" variants={reveal} initial="rest" animate="enter">
            <motion.p className="role" variants={rise}>{profile.role}</motion.p>
            <motion.h1 id="hero-title" variants={rise}>{profile.name}</motion.h1>
            <motion.p className="intro" variants={rise}>{profile.introduction}</motion.p>
            <motion.div className="hero-actions" variants={rise}>
              <a className="button" href="#acervo">Explorar acervo <ArrowDown size={17} aria-hidden="true" /></a>
              <a className="text-button" href="#contato">Contato <ArrowUpRight size={17} aria-hidden="true" /></a>
            </motion.div>
          </motion.div>
          <motion.figure className="hero-photo" initial={{ y: 18 }} animate={{ y: 0 }} transition={{ duration: 0.65 }}>
            <img src={`${import.meta.env.BASE_URL}images/redacao.webp`} alt="Caderno de anotações, caneta e jornal sobre uma mesa azul" width="900" height="670" fetchPriority="high" />
          </motion.figure>
          <dl className="metrics">
            {metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value.toLocaleString('pt-BR')}</dd></div>)}
          </dl>
        </section>
        <section className="archive" id="acervo" aria-labelledby="archive-title">
          <div className="shell">
            <div className="section-heading">
              <h2 id="archive-title">Acervo</h2>
              <p className="status" role="status"><span data-live={live} />{live ? 'Acervo atualizado automaticamente' : 'Exibindo o acervo salvo'}</p>
            </div>
            <motion.div className="filters" variants={reveal} initial="rest" animate="enter" role="search" aria-label="Buscar matérias">
              <motion.label variants={rise} className="search-field">
                <span>Busca</span>
                <span className="input-wrap"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar no acervo" /></span>
              </motion.label>
              <motion.label variants={rise}>Editoria
                <select value={desk} onChange={e => setDesk(e.target.value)}>
                  <option value="">Todas</option>
                  {desks.map(item => <option key={item}>{item}</option>)}
                  {custom.length > 0 && <optgroup label="Editorias personalizadas">
                    {custom.map(item => <option key={item} value={`custom:${item}`}>{item}</option>)}
                  </optgroup>}
                </select>
              </motion.label>
              <motion.label variants={rise}>Tipo
                <select value={type} onChange={e => setType(e.target.value)}>
                  <option value="">Todos</option>
                  {types.map(item => <option key={item}>{item}</option>)}
                </select>
              </motion.label>
              <motion.label variants={rise}>Veículo
                <select value={outlet} onChange={e => setOutlet(e.target.value)}>
                  <option value="">Todos os veículos</option>
                  {outlets.map(item => <option key={item}>{item}</option>)}
                </select>
              </motion.label>
            </motion.div>
            <div className="result-bar">
              <p aria-live="polite">{results.length} {results.length === 1 ? 'matéria' : 'matérias'}</p>
              {(query || desk || type || outlet) && <button onClick={clearFilters}>Limpar filtros</button>}
            </div>
            <div className="article-grid">
              <AnimatePresence initial={false}>
                {results.map(({ article, index }, position) => <ArticleCard key={`${index}:${article.title}:${article.url}`} article={article} index={position} />)}
              </AnimatePresence>
            </div>
            {results.length === 0 && <p className="empty">{articles.length ? 'Nenhuma matéria encontrada com esses filtros.' : 'As matérias cadastradas na planilha aparecerão aqui.'}</p>}
          </div>
        </section>
        <section className="contact" id="contato" aria-labelledby="contact-title">
          <div className="shell contact-inner">
            <div><h2 id="contact-title">Contato</h2><p>{profile.contactText}</p></div>
            {contactLinks.length > 0 ? <Contacts /> : <p>Contatos profissionais em breve.</p>}
          </div>
        </section>
      </main>
      <footer><div className="shell"><span>{profile.name}</span><a href="#inicio">Voltar ao início ↑</a></div></footer>
    </MotionConfig>
  )
}
