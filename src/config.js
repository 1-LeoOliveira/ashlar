// ============================================================
//  CONFIGURAÇÃO DO SITE
//  Tudo o que ainda depende da Ashlar é preenchido aqui.
//  Campo vazio ('' ou []) não aparece na página: nada é inventado.
//  WhatsApp e endereço do site também aceitam variáveis no arquivo .env
// ============================================================
export default (env = {}) => ({
  marca: {
    nome: 'Ashlar Engenharia',
    assinatura: 'Precisão nos detalhes. Solidez nos resultados.',
    razaoSocial: '',
    cnpj: '',
    registroCrea: '',
    responsavelTecnico: '',
  },

  contato: {
    // Só números, com país e DDD. Exemplo de formato: 55 + DDD + número
    whatsapp: env.VITE_WHATSAPP || '',
    mensagemWhatsapp: 'Olá! Conheci a Ashlar pelo site e quero conversar sobre um projeto.',
    telefone: '',
    email: 'contato@ashlarengenharia.com', // publicado no Instagram da empresa
    instagram: 'https://www.instagram.com/ashlar.engenharia/',
  },

  // SEO local: preencha para a cidade entrar no título, na descrição e nos dados estruturados
  endereco: { rua: '', bairro: '', cidade: '', uf: '', cep: '' },
  regioesAtendidas: [], // ex.: ['Cidade A', 'Cidade B']

  // Aparecem na seção de compromisso e nos dados estruturados quando houver itens
  servicos: [], // ex.: [{ nome: '...', descricao: '...' }]

  seo: {
    url: env.VITE_SITE_URL || '', // endereço final do site, sem barra no fim
    titulo: 'Ashlar Engenharia: precisão nos detalhes, solidez nos resultados',
    descricao: 'Ashlar Engenharia, empresa de engenharia civil. Planejamento, técnica e compromisso com cada etapa da obra, do primeiro traço ao prédio concluído.',
  },

  portfolio: {
    // Enquanto "projetos" estiver vazio, a galeria mostra espaços reservados e identificados.
    // Mude para false se quiser esconder a seção até ter as fotos.
    mostrarReservados: true,
    // Modelo de item (fotos em public/projetos/):
    // { nome: '', categoria: '', local: '', status: '', area: 0, descricao: '', foto: '/projetos/arquivo.webp', alt: '' }
    // Com "area" em m² a página soma e mostra o total; com duas ou mais categorias surgem os filtros.
    projetos: [],
  },
})
