import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useScroll } from 'motion/react'
import { ArrowDown, ArrowUpRight, AtSign, Camera, BriefcaseBusiness, Mail, MessageCircle, Search, Menu, X, Copy } from 'lucide-react'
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

function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  return (
    <header className="masthead" onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        toggle.current?.focus()
      }
    }}>
      <div className="shell masthead-inner">
        <a className="wordmark" href="#inicio" onClick={() => setOpen(false)}>Portfólio profissional</a>
        <button ref={toggle} className="menu-toggle" type="button" aria-expanded={open}
          aria-controls="main-nav" aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setOpen(value => !value)}>
          {open ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
        </button>
        <nav id="main-nav" className="main-nav" data-open={open} aria-label="Navegação principal">
          <a href="#acervo" onClick={() => setOpen(false)}>Matérias</a>
          <a href="#contato" onClick={() => setOpen(false)}>Contato</a>
          {contactLinks.length > 0 && <Contacts iconsOnly />}
        </nav>
      </div>
    </header>
  )
}

function ContactSection() {
  const [feedback, setFeedback] = useState('')
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.contacts.email)
      setFeedback('E-mail copiado.')
    } catch {
      setFeedback('Não foi possível copiar. Use o link de e-mail.')
    }
  }
  return (
    <section className="contact" id="contato" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="shell contact-inner">
        <div><h2 id="contact-title">Contato</h2><p>{profile.contactText}</p></div>
        <div>
          {contactLinks.length > 0 ? <Contacts /> : <p>Contatos profissionais em breve.</p>}
          {profile.contacts.email && (
            <>
              <button className="copy-email" type="button" onClick={copyEmail}>
                <Copy size={16} aria-hidden="true" /> Copiar e-mail
              </button>
              <p role="status">{feedback}</p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

function FilterChips({ label, options, selected, onChange }: {
  label: string
  options: { value: string; label: string }[]
  selected: string
  onChange: (value: string) => void
}) {
  return (
    <motion.fieldset className="chip-field" variants={rise}>
      <legend>{label}</legend>
      <div className="chip-list">
        {options.map(option => (
          <button className="filter-chip" type="button" key={option.value}
            aria-pressed={selected === option.value} onClick={() => onChange(option.value)}>
            {option.label}
          </button>
        ))}
      </div>
    </motion.fieldset>
  )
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
  const searchInput = useRef<HTMLInputElement>(null)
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
      <Header />
      <main id="inicio">
        <section className="shell hero" aria-labelledby="hero-title">
          <motion.div className="hero-copy" variants={reveal} initial="rest" animate="enter">
            <motion.h1 id="hero-title" variants={rise}>{profile.name}</motion.h1>
            <motion.p className="role" variants={rise}>{profile.role}</motion.p>
            <motion.p className="intro" variants={rise}>{profile.introduction}</motion.p>
            <motion.div className="hero-actions" variants={rise}>
              <a className="button" href="#acervo">Explorar acervo <ArrowDown size={17} aria-hidden="true" /></a>
              <a className="text-button" href="#contato">Contato <ArrowUpRight size={17} aria-hidden="true" /></a>
            </motion.div>
          </motion.div>
          <motion.figure className="hero-photo" initial={{ y: 18 }} animate={{ y: 0 }} transition={{ duration: 0.65 }}>
            <img src={`${import.meta.env.BASE_URL}${profile.image}`} alt={profile.imageAlt} width="900" height="670" fetchPriority="high" />
          </motion.figure>
          <dl className="metrics">
            {metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value.toLocaleString('pt-BR')}</dd></div>)}
          </dl>
        </section>
        <section className="archive" id="acervo" aria-labelledby="archive-title" tabIndex={-1}>
          <div className="shell">
            <div className="section-heading">
              <h2 id="archive-title">Acervo</h2>
              <p className="status" role="status"><span data-live={live} />{live ? 'Acervo atualizado automaticamente' : 'Exibindo o acervo salvo'}</p>
            </div>
            <motion.div className="filters" variants={reveal} initial="rest" animate="enter" role="search" aria-label="Buscar matérias">
              <motion.div variants={rise} className="search-field">
                <label htmlFor="archive-search">Busca</label>
                <div className="input-wrap">
                  <Search size={18} aria-hidden="true" />
                  <input id="archive-search" ref={searchInput} type="search" value={query}
                    onChange={event => setQuery(event.target.value)} placeholder="Buscar no acervo" />
                  {query && <button type="button" className="clear-search" aria-label="Limpar busca" onClick={() => {
                    setQuery('')
                    searchInput.current?.focus()
                  }}><X size={18} aria-hidden="true" /></button>}
                </div>
              </motion.div>
              <motion.label variants={rise}>Veículo
                <select value={outlet} onChange={e => setOutlet(e.target.value)}>
                  <option value="">Todos os veículos</option>
                  {outlets.map(item => <option key={item}>{item}</option>)}
                </select>
              </motion.label>
              <FilterChips label="Editoria" selected={desk} onChange={setDesk} options={[
                { value: '', label: 'Todas' },
                ...desks.map(label => ({ value: label, label })),
                ...custom.map(label => ({ value: `custom:${label}`, label })),
              ]} />
              <FilterChips label="Tipo" selected={type} onChange={setType} options={[
                { value: '', label: 'Todos' },
                ...types.map(label => ({ value: label, label })),
              ]} />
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
        <ContactSection />
      </main>
      <footer><div className="shell footer-inner"><span>{profile.name}</span>
        {contactLinks.length > 0 && <Contacts iconsOnly />}
        <a className="back-top" href="#inicio">Voltar ao início ↑</a>
      </div></footer>
    </MotionConfig>
  )
}
