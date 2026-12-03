export const sheetId = '1owEOEkvfbH0S_uHOToXR-lxG9Z9gEXzEGXCMhwoaWPk'
export const headers = ['Título', 'Subtítulo', 'Veículo', 'Link', 'Tipo', 'Editoria', 'Caso Outros Escreva Aqui', 'Destaques']
export const types = ['Nota', 'Notícia', 'Reportagem', 'Entrevista']
export const desks = ['Cidades', 'Esportes', 'Divulgação Científica', 'Política', 'Outros']

export interface Article {
  title: string
  subtitle: string
  outlet: string
  url: string
  type: string
  desk: string
  customDesk: string
  highlight?: string
}

declare const __PORTFOLIO__: Article[]
export const snapshot = __PORTFOLIO__

export function safeUrl(value: string) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
  } catch {
    return ''
  }
}

export function deskLabel(article: Article) {
  return article.desk === 'Outros' && article.customDesk ? article.customDesk : article.desk
}

export function searchKey(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').trim()
}

type Cell = { v?: unknown; f?: string } | null
type Visualization = {
  status: string
  table?: { cols: { label?: string }[]; rows: { c: Cell[] }[] }
}

export function parseVisualization(raw: string): Article[] {
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start < 0 || end < start) throw new Error('Resposta da planilha inválida')
  const { status, table } = JSON.parse(raw.slice(start, end + 1)) as Visualization
  if (status !== 'ok' || !table || !headers.every((name, index) => table.cols[index]?.label?.trim() === name)) {
    throw new Error('Cabeçalhos da planilha divergentes')
  }
  const value = (cell: Cell | undefined) => String(cell?.v ?? cell?.f ?? '').trim()
  return table.rows.flatMap(({ c }) => {
    const [title, subtitle, outlet, link, type, desk, customDesk, highlight] = headers.map((_, index) => value(c[index]))
    return title ? [{ title, subtitle, outlet, url: safeUrl(link), type, desk, customDesk, highlight }] : []
  })
}

export async function livePortfolio(signal: AbortSignal) {
  const url = new URL(`https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq`)
  url.search = new URLSearchParams({
    tqx: 'out:json',
    gid: '0',
    range: 'A:H',
    headers: '1',
    t: String(Date.now()),
  }).toString()
  const response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal })
  if (!response.ok) throw new Error('Planilha indisponível')
  return parseVisualization(await response.text())
}
