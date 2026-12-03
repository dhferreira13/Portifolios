import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useScroll } from 'motion/react'
import { ArrowRight, Mail, MessageCircle, Phone, Search, Menu, X, Copy } from 'lucide-react'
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
  { id: 'linkedin', label: 'LinkedIn', url: safeUrl(profile.contacts.linkedin), icon: <span className="linkedin-mark">in</span> },
  { id: 'instagram', label: 'Instagram', url: safeUrl(profile.contacts.instagram), icon: <span className="instagram-mark" /> },
  { id: 'email', label: 'E-mail', url: profile.contacts.email ? `mailto:${profile.contacts.email}` : '',
    icon: <span className="email-mark"><Mail size="64%" /></span> },
  { id: 'whatsapp', label: 'WhatsApp', url: safeUrl(profile.contacts.whatsapp),
    icon: <span className="whatsapp-mark"><MessageCircle size="100%" /><Phone size="53%" /></span> },
]
const telephone = /^\+[1-9]\d{7,14}$/.test(profile.phone.number) ? `tel:${profile.phone.number}` : ''
const phoneHref = telephone || safeUrl(profile.contacts.whatsapp)
const asset = (path: string) => safeUrl(path) || `${import.meta.env.BASE_URL}${path}`

function ContactIcons() {
  return <ul className="social-icons">
    {contactLinks.map(({ id, label, url, icon }) => (
      <li key={id}>
        <a href={url || `#canal-${id}`} aria-label={label}
          target={url.startsWith('https:') || url.startsWith('http:') ? '_blank' : undefined}
          rel={url.startsWith('https:') || url.startsWith('http:') ? 'noopener noreferrer' : undefined}>
          <span className="social-mark" aria-hidden="true">{icon}</span>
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
        <a className="wordmark" href="#topo" onClick={() => setOpen(false)}>Portifólio Profissional</a>
        <button ref={toggle} className="menu-toggle" type="button" aria-expanded={open}
          aria-controls="main-nav" aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setOpen(value => !value)}>
          {open ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
        </button>
        <nav id="main-nav" className="main-nav" data-open={open} aria-label="Navegação principal">
          <a href="#materias" onClick={() => setOpen(false)}>Matérias</a>
          <a href="#galeria" onClick={() => setOpen(false)}>Galeria</a>
          <a href="#contato" onClick={() => setOpen(false)}>Contato</a>
          <a className="header-phone" href={phoneHref || '#canal-telefone'} onClick={() => setOpen(false)}>
            <Phone aria-hidden="true" /> {profile.phone.label}
          </a>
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
          <ContactIcons />
          <ul className="contact-details">
            {contactLinks.filter(channel => !channel.url).map(({ id, label }) => (
              <li id={`canal-${id}`} tabIndex={-1} key={id}>{label} a publicar</li>
            ))}
            {!phoneHref && <li id="canal-telefone" tabIndex={-1}>Telefone a publicar</li>}
          </ul>
          {phoneHref && <a className="contact-phone" href={phoneHref}><Phone size={17} aria-hidden="true" /> {profile.phone.label}</a>}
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

function Gallery() {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [selected, setSelected] = useState<(typeof profile.gallery)[number]>()
  return (
    <section className="gallery" id="galeria" aria-labelledby="gallery-title" tabIndex={-1}>
      <div className="shell">
        <div className="section-heading"><h2 id="gallery-title">Galeria</h2></div>
        <div className="gallery-grid">
          {profile.gallery.map(photo => (
            <figure key={photo.src}>
              <button type="button" aria-label={`Ampliar: ${photo.caption}`} onClick={event => {
                trigger.current = event.currentTarget
                setSelected(photo)
                dialog.current?.showModal()
              }}>
                <img src={asset(photo.src)} alt={photo.alt} loading="lazy" />
              </button>
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <dialog ref={dialog} className="lightbox" aria-label="Imagem ampliada"
        onClose={() => trigger.current?.focus()}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}>
        <div className="lightbox-content">
          <button type="button" aria-label="Fechar imagem" onClick={() => dialog.current?.close()}>
            <X size={24} aria-hidden="true" />
          </button>
          {selected && <figure><img src={asset(selected.src)} alt={selected.alt} /><figcaption>{selected.caption}</figcaption></figure>}
        </div>
      </dialog>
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
        {article.highlight === 'Sim' && <span className="badge highlight">Destaque</span>}
        {article.outlet && <span className="outlet">{article.outlet}</span>}
        {article.type && <span className="badge type" data-tone={(types.indexOf(article.type) + 4) % 4}>{article.type}</span>}
        {label && <span className="badge desk" data-tone={(desks.indexOf(article.desk) + 5) % 5}>{label}</span>}
      </div>
      <h3>{article.title}</h3>
      {article.subtitle && <p>{article.subtitle}</p>}
      {article.url && <a className="read-link" href={article.url} target="_blank" rel="noopener noreferrer"
        aria-label={`Ler matéria: ${article.title}`}>
        Ler matéria <ArrowRight size={17} aria-hidden="true" />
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
  const [highlightsOnly, setHighlightsOnly] = useState(false)
  const outlets = distinct(articles.map(article => article.outlet))
  const custom = distinct(articles.filter(article => article.desk === 'Outros').map(article => article.customDesk))
  const keywords = searchKey(query).split(/\s+/).filter(Boolean)
  const results = articles
    .map((article, index) => ({ article, index }))
    .filter(({ article }) =>
      (!desk || (desk.startsWith('custom:') ? article.desk === 'Outros' && article.customDesk === desk.slice(7) : article.desk === desk))
      && (!type || article.type === type)
      && (!outlet || article.outlet === outlet)
      && (!highlightsOnly || article.highlight === 'Sim')
      && keywords.every(word => searchKey([article.title, article.subtitle, article.outlet, article.desk, deskLabel(article)].join(' ')).includes(word)),
    )
    .sort((a, b) => Number(b.article.highlight === 'Sim') - Number(a.article.highlight === 'Sim'))
  function clearFilters() {
    setQuery('')
    setDesk('')
    setType('')
    setOutlet('')
    setHighlightsOnly(false)
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <div id="topo"><Header /></div>
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="shell hero-inner">
            <motion.div className="hero-copy" variants={reveal} initial="rest" animate="enter">
              <motion.h1 id="hero-title" variants={rise}>{profile.name.split(' ').map(word => <span key={word}>{word}</span>)}</motion.h1>
              <motion.p className="role" variants={rise}>{profile.role} . {profile.institution.acronym}</motion.p>
            </motion.div>
            <motion.div className="hero-photo" initial={{ y: 12 }} animate={{ y: 0 }} transition={{ duration: 0.55 }}>
              {profile.portrait.src
                ? <img src={asset(profile.portrait.src)} alt={profile.portrait.alt} fetchPriority="high" />
                : <div className="portrait-placeholder" aria-hidden="true"><span className="cloud" /></div>}
            </motion.div>
            <div className="hero-social"><ContactIcons /></div>
          </div>
        </section>
        <section className="archive" id="materias" aria-labelledby="archive-title" tabIndex={-1}>
          <div className="shell">
            <div className="section-heading">
              <h2 id="archive-title">Matérias</h2>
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
              <motion.div variants={rise}>
                <button className="filter-chip" type="button" aria-pressed={highlightsOnly}
                  onClick={() => setHighlightsOnly(value => !value)}>Somente destaques</button>
              </motion.div>
            </motion.div>
            <div className="result-bar">
              <p aria-live="polite">{results.length} {results.length === 1 ? 'matéria' : 'matérias'}</p>
              {(query || desk || type || outlet || highlightsOnly) && <button onClick={clearFilters}>Limpar filtros</button>}
            </div>
            <div className="article-grid">
              <AnimatePresence initial={false}>
                {results.map(({ article, index }, position) => <ArticleCard key={`${index}:${article.title}:${article.url}`} article={article} index={position} />)}
              </AnimatePresence>
            </div>
            {results.length === 0 && <p className="empty">{articles.length ? 'Nenhuma matéria encontrada com esses filtros.' : 'As matérias cadastradas na planilha aparecerão aqui.'}</p>}
          </div>
        </section>
        <Gallery />
        <ContactSection />
      </main>
      <footer><div className="shell footer-inner"><span>{profile.name}</span>
        <a className="back-top" href="#topo">Voltar ao início ↑</a>
      </div></footer>
    </MotionConfig>
  )
}
