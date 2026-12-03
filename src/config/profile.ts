// Preencha apenas com contatos profissionais autorizados.
export const profile = {
  name: 'Thaís Teixeira',
  fullName: 'Thaís Cristina Teixeira',
  role: 'Jornalista',
  institution: { acronym: 'UFG', name: 'Universidade Federal de Goiás' },
  bio: {
    introduction: 'Sou Thais Teixeira, estudante de Jornalismo na Universidade Federal de Goiás (UFG). Gosto de esportes em geral e tenho o objetivo de atuar profissionalmente na área do jornalismo esportivo. No meu tempo livre gosto de assistir jogos de futebol, em especial os do meu time, ler, conversar com amigos e familiares e praticar esportes.',
    education: '8º período de Jornalismo, com previsão de conclusão em 2027.',
    experience: [
      {
        organization: 'Secretaria de Comunicação da UFG (Secom)',
        period: 'Jan 2026 – atual',
        description: 'Redação, cobertura de eventos, atendimento à imprensa e participação em campanhas institucionais e gravações de vídeo.',
      },
      {
        organization: 'Jornal O Hoje',
        period: 'Mai 2024 – Jun 2025',
        description: 'Repórter no impresso e na web nas editorias de Cidades e Esportes. Setorista do Goiás Esporte Clube, com cobertura de treinos e entrevistas coletivas.',
      },
      {
        organization: 'Rádio UFG',
        period: '2023 – 2025',
        description: 'Redação e ancoragem nos programas Estação Esportiva e Jornalismo Cultural.',
      },
      {
        organization: 'Projeto de Pesquisa e Extensão Doutores da Bola',
        period: 'Mar 2023 – atual',
        description: 'Produção e edição multimídia, criação de roteiros, apresentação e transmissões ao vivo de eventos esportivos.',
      },
    ],
    skills: 'Fotojornalismo, criação de roteiros, gravação e edição de vídeos, jornalismo esportivo e cobertura multiplataforma.',
  },
  resume: { url: './cv-thais-teixeira.pdf', filename: 'Thais-Teixeira-Curriculo.pdf' },
  description: 'Portfólio de Thaís Teixeira, jornalista. Explore o acervo de matérias, reportagens e entrevistas.',
  keywords: ['Thaís Teixeira', 'jornalismo', 'portfólio jornalístico', 'reportagens', 'entrevistas'],
  pagesUrl: 'https://dhferreira13.github.io/Portifolios/',
  image: 'images/redacao.webp',
  imageAlt: 'Caderno de anotações, caneta e jornal sobre uma mesa azul',
  // Caminhos relativos à pasta public/ ou URLs HTTPS.
  portrait: { src: 'images/thais-perfil.png', alt: 'Retrato de Thaís Teixeira' },
  videos: [
    {
      title: '23º Conpeex: campanha de inscrições',
      credit: 'Mídias sociais · UFG e Proex UFG',
      url: 'https://www.instagram.com/reel/DW4pM0_REpl/',
    },
    {
      title: 'Escala 6×1: o que dizem os trabalhadores',
      credit: 'Divulgação científica · Jornal UFG',
      url: 'https://www.instagram.com/reel/DK0HN_MyLnI/',
    },
    {
      title: 'Vestibular UFG 2027: lançamento do edital',
      credit: 'Comunicação institucional · Instituto Verbena/UFG',
      url: 'https://www.instagram.com/p/DZDkDjUvGtb/',
    },
    {
      title: 'Exercício físico, ansiedade e saúde mental',
      credit: 'Divulgação científica · Jornal UFG',
      url: 'https://www.instagram.com/reel/DVy4zkskXBm/',
    },
    {
      title: 'UFG: mudança de curso, transferência e reingresso',
      credit: 'Comunicação institucional · UFG',
      url: 'https://www.instagram.com/p/DPL9_CWEaA5/',
    },
  ],
  phone: { label: '(62) 98465-9561', number: '+5562984659561' },
  contactText: 'Para conversar sobre pautas, projetos editoriais e oportunidades.',
  // Use apenas o hostname, sem https:// ou barra. O build gera dist/CNAME.
  domain: '',
  contacts: {
    email: 'thaiscristinateixeira99@gmail.com', // Endereço sem mailto:
    whatsapp: 'https://wa.me/5562984659561',
    linkedin: '',
    instagram: 'https://www.instagram.com/thaiisc_teixeira/',
  },
}
