import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useScroll } from 'motion/react'
import { ArrowRight, Mail, Phone, Search, Menu, X, Funnel, Download, Play, Newspaper } from 'lucide-react'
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

const telephone = /^\+[1-9]\d{7,14}$/.test(profile.phone.number) ? `tel:${profile.phone.number}` : ''
const phoneHref = telephone || safeUrl(profile.contacts.whatsapp)
const asset = (path: string) => safeUrl(path) || `./${path.replace(/^\/+/, "")}`
const contactLinks = [
  { id: 'linkedin', label: 'LinkedIn', url: safeUrl(profile.contacts.linkedin),
    icon: <span className="linkedin-mark">in</span> },
  { id: 'email', label: 'E-mail', url: profile.contacts.email ? `mailto:${profile.contacts.email}` : '',
    icon: <span className="email-mark"><Mail size="64%" /></span> },
  { id: 'telefone', label: 'Telefone', url: phoneHref,
    icon: <span className="phone-mark"><Phone size="62%" /></span> },
  { id: 'instagram', label: 'Instagram', url: safeUrl(profile.contacts.instagram),
    icon: <span className="instagram-mark" /> },
].filter(channel => channel.url)

function ContactIcons() {
  const [feedback, setFeedback] = useState('')

  async function copyEmail() {
    setFeedback('')
    try {
      await navigator.clipboard.writeText(profile.contacts.email)
      setFeedback('E-mail copiado para sua área de transferência.')
    } catch {
      setFeedback('Não foi possível copiar o e-mail.')
    }
  }

  return (
    <div className="contact-channels">
      <ul className="social-icons">
        {contactLinks.map(({ id, label, url, icon }) => {
          const external = /^https?:/.test(url)
          return (
            <li key={id}>
              <a href={url} aria-label={label}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                onClick={id === 'email' && url ? copyEmail : undefined}>
                <span className="social-mark" aria-hidden="true">{icon}</span>
              </a>
            </li>
          )
        })}
      </ul>
      <p className="contact-feedback" role="status">{feedback}</p>
    </div>
  )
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
          <a href="#sobre-mim" onClick={() => setOpen(false)}>Sobre mim</a>
          <a href="#materias" onClick={() => setOpen(false)}>Matérias</a>
          <a href="#galeria" onClick={() => setOpen(false)}>Galeria</a>
          <a href="#contato" onClick={() => setOpen(false)}>Contato</a>
        </nav>
      </div>
    </header>
  )
}

function BackToTop() {
  return <a className="back-top" href="#topo">Voltar ao início ↑</a>
}

function ResumeDownload() {
  return (
    <a className="cv-download" href={profile.resume.url} download={profile.resume.filename}>
      <Download size={20} aria-hidden="true" /> Baixar Currículo (PDF)
    </a>
  )
}

function ContactSection() {
  return (
    <section className="contact" id="contato" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="shell contact-inner">
        <div className="contact-copy"><h2 id="contact-title">Contato</h2><p>{profile.contactText}</p></div>
        <div className="contact-actions">
          <ContactIcons />
          <ResumeDownload />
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
        <section className="gallery-videos" id="videos" aria-labelledby="gallery-videos-title">
          <h3 id="gallery-videos-title">Vídeos e publicações</h3>
          <ul className="video-grid">
            {profile.videos.map(({ title, credit, url }) => (
              <li key={url}>
                <a className="video-link" href={url} target="_blank" rel="noopener noreferrer"
                  aria-label={`${title} — ${credit} (nova aba)`}>
                  <span className="video-play" aria-hidden="true">
                    {url.startsWith('https://www.instagram.com/reel/') ? <Play size={22} /> : <Newspaper size={22} />}
                  </span>
                  <span>{title}<small className="video-credit">{credit}</small></span>
                  <ArrowRight size={20} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="section-end"><BackToTop /></div>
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

function isFeatured(article: Article) {
  return article.highlight?.trim().toLowerCase() === 'sim'
}

function ArticleCard({ article, index, wide = false }: { article: Article; index: number; wide?: boolean }) {
  const label = deskLabel(article)
  return (
    <motion.article layout className={wide ? 'article-card article-card-wide' : 'article-card'}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.13 } }}
      transition={{ layout: { type: 'spring', stiffness: 330, damping: 32 }, delay: Math.min(index, 5) * 0.04 }}>
      <h4>{article.title}</h4>
      {article.subtitle && <p>{article.subtitle}</p>}
      <div className="card-footer">
        <div className="card-meta">
          {article.outlet && <span className="outlet">{article.outlet}</span>}
          {article.type && <span className="badge">{article.type}</span>}
          {label && <span className="badge">{label}</span>}
          {!wide && isFeatured(article) && <span className="badge highlight">Destaque</span>}
        </div>
        {article.url && <a className="read-link" href={article.url} target="_blank" rel="noopener noreferrer"
          aria-label={`Ler matéria: ${article.title}`}>
          Ler matéria <ArrowRight size={24} aria-hidden="true" />
        </a>}
      </div>
    </motion.article>
  )
}

const emptyFilters = { query: '', desk: '', type: '', outlet: '', highlightsOnly: false }

function EditorialArchive({ articles, live }: { articles: Article[]; live: boolean }) {
  const [filters, setFilters] = useState(emptyFilters)
  const [draft, setDraft] = useState(emptyFilters)
  const [expanded, setExpanded] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const filterButton = useRef<HTMLButtonElement>(null)
  const searchInput = useRef<HTMLInputElement>(null)
  const archiveTitle = useRef<HTMLHeadingElement>(null)
  const outlets = distinct(articles.map(article => article.outlet))
  const custom = distinct(articles.filter(article => article.desk === 'Outros').map(article => article.customDesk))
  const keywords = searchKey(filters.query).split(/\s+/).filter(Boolean)
  const indexedArticles = articles.map((article, index) => ({ article, key: `${index}:${article.title}:${article.url}` }))
  const featured = indexedArticles.filter(({ article }) => isFeatured(article))
  const results = indexedArticles.filter(({ article }) => {
    const { desk, type, outlet, highlightsOnly } = filters
    const matchesDesk = desk.startsWith('custom:') ? article.desk === 'Outros' && article.customDesk === desk.slice(7) : article.desk === desk
    return (!desk || matchesDesk)
      && (!type || article.type === type)
      && (!outlet || article.outlet === outlet)
      && (!highlightsOnly || isFeatured(article))
      && keywords.every(word => searchKey([article.title, article.subtitle, article.outlet, article.desk, deskLabel(article)].join(' ')).includes(word))
  })

  function revealArchive() {
    setExpanded(true)
    requestAnimationFrame(() => archiveTitle.current?.focus())
  }

  return (
    <section className="archive" id="materias" aria-labelledby="archive-title" tabIndex={-1}>
      <div className="shell">
        <div className="section-heading archive-heading">
          <h2 id="archive-title">Matérias</h2>
          <button ref={filterButton} className="filter-toggle" type="button" aria-haspopup="dialog" aria-controls="article-filters"
            onClick={() => {
              setDraft(filters)
              if (dialog.current) {
                dialog.current.returnValue = ''
                dialog.current.showModal()
              }
              searchInput.current?.focus()
            }}>
            Filtro <Funnel aria-hidden="true" />
          </button>
        </div>
        <section className="featured" aria-labelledby="featured-title">
          <h3 id="featured-title">Em Destaque</h3>
          <div className="featured-list">
            <AnimatePresence initial={false}>
              {featured.map(({ article, key }, index) => <ArticleCard key={key} article={article} index={index} wide />)}
            </AnimatePresence>
          </div>
          {!featured.length && <p>Ainda não há matérias marcadas como destaque.</p>}
        </section>
        <button className="archive-button" type="button" aria-expanded={expanded} aria-controls="complete-archive"
          onClick={() => {
            if (expanded) setExpanded(false)
            else revealArchive()
          }}>{expanded ? 'Recolher acervo' : 'Mais matérias'} <ArrowRight size={20} aria-hidden="true" /></button>
        <section id="complete-archive" className="complete-archive" hidden={!expanded} aria-labelledby="complete-title">
          <h3 id="complete-title" ref={archiveTitle} tabIndex={-1}>Acervo completo</h3>
          <div className="result-bar">
            <p role="status">{results.length} {results.length === 1 ? 'matéria' : 'matérias'}</p>
            <p className="status"><span data-live={live} />{live ? 'Acervo atualizado automaticamente' : 'Exibindo o acervo salvo'}</p>
          </div>
          <div className="article-grid">
            <AnimatePresence initial={false}>
              {results.map(({ article, key }, index) => <ArticleCard key={key} article={article} index={index} />)}
            </AnimatePresence>
          </div>
          {!results.length && <p className="empty">{articles.length ? 'Nenhuma matéria encontrada com esses filtros.' : 'As matérias cadastradas na planilha aparecerão aqui.'}</p>}
        </section>

        <dialog ref={dialog} id="article-filters" className="filter-dialog" aria-labelledby="filter-title"
          onKeyDown={event => {
            if (event.key === 'Escape') {
              event.preventDefault()
              dialog.current?.close()
            }
          }}
          onClose={event => {
            if (event.currentTarget.returnValue === 'apply') revealArchive()
            else filterButton.current?.focus()
          }}
          onClick={event => { if (event.currentTarget === event.target) dialog.current?.close() }}>
          <form className="filters" onSubmit={event => {
            event.preventDefault()
            setFilters(draft)
            dialog.current?.close('apply')
          }}>
            <div className="filter-dialog-heading">
              <h3 id="filter-title">Filtrar matérias</h3>
              <button className="filter-close" type="button" aria-label="Fechar filtros" onClick={() => dialog.current?.close()}><X size={23} aria-hidden="true" /></button>
            </div>
            <div className="search-field">
              <label htmlFor="archive-search">Busca</label>
              <div className="input-wrap">
                <Search size={18} aria-hidden="true" />
                <input id="archive-search" ref={searchInput} type="search" value={draft.query}
                  onChange={event => setDraft({ ...draft, query: event.target.value })} placeholder="Buscar no acervo" />
                {draft.query && <button type="button" className="clear-search" aria-label="Limpar busca" onClick={() => {
                  setDraft({ ...draft, query: '' })
                  searchInput.current?.focus()
                }}><X size={18} aria-hidden="true" /></button>}
              </div>
            </div>
            <label>Veículo
              <select value={draft.outlet} onChange={event => setDraft({ ...draft, outlet: event.target.value })}>
                <option value="">Todos os veículos</option>
                {outlets.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
            <FilterChips label="Editoria" selected={draft.desk} onChange={desk => setDraft({ ...draft, desk })} options={[
              { value: '', label: 'Todas' },
              ...desks.map(label => ({ value: label, label })),
              ...custom.map(label => ({ value: `custom:${label}`, label })),
            ]} />
            <FilterChips label="Tipo" selected={draft.type} onChange={type => setDraft({ ...draft, type })} options={[
              { value: '', label: 'Todos' },
              ...types.map(label => ({ value: label, label })),
            ]} />
            <button className="filter-chip highlight-filter" type="button" aria-pressed={draft.highlightsOnly}
              onClick={() => setDraft({ ...draft, highlightsOnly: !draft.highlightsOnly })}>Somente destaques</button>
            <div className="filter-actions">
              <button type="button" className="filter-chip" onClick={() => setDraft(emptyFilters)}>Limpar filtros</button>
              <button type="submit" className="archive-button">Aplicar filtros</button>
            </div>
          </form>
        </dialog>
      </div>
      <div className="section-end"><BackToTop /></div>
    </section>
  )
}

export function App() {
  const { articles, live } = usePortfolio()
  const { scrollYProgress } = useScroll()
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
            <div className="hero-social">
              <ContactIcons />
              <ResumeDownload />
            </div>
          </div>
        </section>
        <section className="about" id="sobre-mim" aria-labelledby="about-title" tabIndex={-1}>
          <div className="shell">
            <div className="section-heading"><h2 id="about-title">Sobre mim</h2></div>
            <div className="about-content">
              <div>
                <p className="about-intro">{profile.bio.introduction}</p>
                <h3>Formação</h3>
                <p>{profile.bio.education}</p>
                <ResumeDownload />
              </div>
              <div>
                <h3>Experiência profissional</h3>
                <ul className="experience-list">
                  {profile.bio.experience.map(job => (
                    <li key={job.organization}>
                      <h4>{job.organization}</h4>
                      <p className="experience-period">{job.period}</p>
                      <p>{job.description}</p>
                    </li>
                  ))}
                </ul>
                <h3>Competências e qualificações</h3>
                <p>{profile.bio.skills}</p>
              </div>
            </div>
          </div>
          <div className="section-end"><BackToTop /></div>
        </section>
        <EditorialArchive articles={articles} live={live} />
        <Gallery />
        <ContactSection />
      </main>
      <footer><div className="shell footer-inner"><span>{profile.name}</span>
        <BackToTop />
      </div></footer>
    </MotionConfig>
  )
}
