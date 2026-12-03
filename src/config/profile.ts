// Preencha apenas com contatos profissionais autorizados.
export const profile = {
  name: 'Thaís Teixeira',
  role: 'Jornalista',
  institution: { acronym: 'UFG', name: 'Universidade Federal de Goiás' },
  bio: {
    introduction: 'Sou Thaís Teixeira, jornalista. Neste portfólio, reúno matérias publicadas e registros do meu trabalho.',
    background: [
      'Minha trajetória no jornalismo passa pela Universidade Federal de Goiás (UFG).',
      'Meu acervo reúne coberturas de esportes e de outros temas de interesse público em Goiás.',
    ],
  },
  description: 'Portfólio de Thaís Teixeira, jornalista. Explore o acervo de matérias, reportagens e entrevistas.',
  keywords: ['Thaís Teixeira', 'jornalismo', 'portfólio jornalístico', 'reportagens', 'entrevistas'],
  pagesUrl: 'https://dhferreira13.github.io/Portifolios/',
  image: 'images/redacao.webp',
  imageAlt: 'Caderno de anotações, caneta e jornal sobre uma mesa azul',
  // Caminhos relativos à pasta public/ ou URLs HTTPS.
  portrait: { src: '', alt: 'Retrato oficial de Thaís Teixeira' },
  gallery: [
    {
      src: 'images/redacao.webp',
      alt: 'Caderno de anotações, caneta e jornal sobre uma mesa azul',
      caption: 'Imagem editorial de apresentação',
    },
  ],
  phone: { label: '(ddd) 9 9999-9999', number: '' }, // Número internacional, como +55…
  contactText: 'Para conversar sobre pautas, projetos editoriais e oportunidades.',
  // Use apenas o hostname, sem https:// ou barra. O build gera dist/CNAME.
  domain: '',
  contacts: {
    email: '', // Endereço sem mailto:
    whatsapp: '', // URL completa, como https://wa.me/…
    linkedin: '',
    instagram: '',
  },
}
