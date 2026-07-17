export interface SophisticatedInsight {
  profileId: string;
  title: string;
  subtitle: string;
  characterization: string;
  idealEnvironment: string;
  growthInsight: string;
  valuedCompetencies: string[];
  recommendedSectors: string[];
}

export const SOPHISTICATED_INSIGHTS: Record<string, SophisticatedInsight> = {
  investigativo: {
    profileId: 'investigativo',
    title: 'Análise Avançada do Perfil Analítico-Investigativo',
    subtitle: 'Orientação empírica, rigor metodológico e decifração de sistemas complexos.',
    characterization: 'Este perfil distingue-se por uma notável resiliência intelectual e uma predisposição para o pensamento crítico e a investigação aprofundada. Indivíduos com perfil investigativo manifestam uma orientação rigorosa para a resolução de problemas complexos, operando com elevado rigor científico e fundamentação empírica. Demonstram uma necessidade latente de decifrar o funcionamento subjacente de sistemas, estruturas e fenômenos, valorizando a verdade factual acima do consenso social.',
    idealEnvironment: 'Preferência por ambientes intelectuais que fomentem a autonomia estratégica, a pesquisa inovadora de longo prazo e o desenvolvimento acadêmico ou corporativo de ponta. São propensos a prosperar em ecossistemas flexíveis onde a meritocracia técnica e o debate fundamentado sejam os pilares de progresso organizacional.',
    growthInsight: 'Embora ostentem uma admirável meticulosidade e precisão analítica, o principal vetor de aprimoramento reside na mitigação da paralisia por análise e no aprimoramento da comunicação interpessoal tática, permitindo a tradução de conceitos densos para linguagens operacionais inteligíveis por equipes multidisciplinares.',
    valuedCompetencies: [
      'Raciocínio lógico-dedutivo altamente refinado e modelagem estatística.',
      'Excelente capacidade de foco contínuo em cenários de alta complexidade abstrata.',
      'Meticulosidade metodológica e estruturação de hipóteses baseadas em evidências.'
    ],
    recommendedSectors: [
      'Cibernética & Segurança da Informação de Infraestrutura',
      'Análise Macroquantitativa & Engenharia Financeira',
      'Pesquisa Médica-Genética e Biotecnologia de Alta Complexidade',
      'Pesquisa e Desenvolvimento em Inteligência Artificial Avançada'
    ]
  },
  realista: {
    profileId: 'realista',
    title: 'Análise Avançada do Perfil Prático-Operacional',
    subtitle: 'Materialização técnica, destreza física e pragmatismo sistêmico.',
    characterization: 'Este perfil caracteriza-se por uma notável destreza empírica e uma orientação pragmática voltada à materialização tática de soluções técnicas. Indivíduos de natureza realista demonstram uma excelente adaptabilidade ao lidar com variáveis tangíveis e infraestruturas físicas de alta complexidade. Valorizam a lógica causal e a utilidade imediata, preferindo manifestar sua capacidade cognitiva através da engenharia prática e do controle direto de sistemas reais.',
    idealEnvironment: 'Preferência por ambientes dinâmicos que exijam diagnósticos mecânicos e intervenções táticas eficientes. Espaços operacionais ao ar livre, laboratórios de prototipagem física, canteiros de alta precisão tecnológica ou frentes industriais de grande porte representam os cenários ideais para sua alta produtividade.',
    growthInsight: 'O vetor de desenvolvimento estratégico para este perfil consiste no aprimoramento da adaptabilidade cognitiva a ambientes puramente conceituais ou administrativos e na flexibilização da comunicação corporativa, aproximando a robustez pragmática de diretrizes institucionais abstratas.',
    valuedCompetencies: [
      'Domínio avançado de instrumentação técnica e coordenação viso-espacial.',
      'Rápida resolução prática de contingências e manutenção preventiva de sistemas.',
      'Resiliência psicológica diante de condições operacionais severas.'
    ],
    recommendedSectors: [
      'Engenharia Industrial, Robótica & Mecatrônica Aplicada',
      'Logística Portuária de Grande Porte & Distribuição Multimodal',
      'Desenvolvimento e Operação de Redes de Energia Renovável',
      'Sistemas Civis Inteligentes e Infraestrutura Geotécnica'
    ]
  },
  artistico: {
    profileId: 'artistico',
    title: 'Análise Avançada do Perfil Criativo-Inovador',
    subtitle: 'Ruptura conceitual, sensibilidade estética e tradução de narrativas.',
    characterization: 'Este perfil distingue-se por uma sensibilidade estética apurada e uma notável fluência expressiva, rejeitando a conformidade burocrática em prol da originalidade. Indivíduos de índole artística demonstram facilidade latente para a transposição de conceitos abstratos e dinâmicas emocionais para o plano visual, textual ou interativo, servindo como catalisadores de engajamento social e inovação mercadológica.',
    idealEnvironment: 'Preferência por ecossistemas organizacionais que mitiguem barreiras hierárquicas inflexíveis e priorizem a liberdade intelectual. Ambientes esteticamente estimulantes, estúdios de cocriação integrada e agências de design estratégico representam o habitat propício para sua expansão cognitiva.',
    growthInsight: 'O principal desafio estratégico consiste na consolidação de uma estrutura mínima de disciplina operacional e na assimilação de diretrizes analítico-financeiras, garantindo que as iniciativas inovadoras disponham de sustentabilidade mercadológica de longo prazo.',
    valuedCompetencies: [
      'Abstração criativa altamente sofisticada e pensamento lateral disruptivo.',
      'Excelente empatia estética com o público-alvo e design de narrativa.',
      'Intuição projetual apurada para o desenvolvimento de soluções identitárias.'
    ],
    recommendedSectors: [
      'Design de Interações de Usuário (UI/UX) Avançado',
      'Direção Audiovisual e Concepção Multimídia de Alta Escala',
      'Arquitetura Conceitual, Urbanismo e Planejamento Espacial',
      'Redação Publicitária Estratégica e Comunicação de Marca'
    ]
  },
  social: {
    profileId: 'social',
    title: 'Análise Avançada do Perfil Humano-Colaborativo',
    subtitle: 'Inteligência emocional, mediação empática e fomento ao desenvolvimento.',
    characterization: 'Demonstra uma extraordinária inteligência emocional e uma inclinação intrínseca para a elevação do potencial humano e o fomento à harmonia social. Indivíduos deste perfil estabelecem canais de comunicação transparentes e empáticos, destacando-se na facilitação pedagógica, mentoria de equipes e resolução pacífica de disputas organizacionais complexas.',
    idealEnvironment: 'Preferência por ecossistemas corporativos ou públicos que coloquem o capital humano no epicentro de sua missão. Ambientes colaborativos que estimulem a cooperação mútua, a educação continuada e o desenvolvimento psicossocial são fundamentais para seu desempenho ótimo.',
    growthInsight: 'O vetor de maturação reside na habilidade de estabelecer limites profissionais intransponíveis e na tomada de decisões difíceis sob critérios friamente lógicos, minimizando o impacto do desgaste por compaixão no âmbito organizacional.',
    valuedCompetencies: [
      'Escuta ativa estruturada e mediação empática de crises interpessoais.',
      'Capacidade pedagógica de conversão técnica para aprendizagem continuada.',
      'Facilitação de dinâmicas corporativas e inteligência emocional pragmática.'
    ],
    recommendedSectors: [
      'Gestão de Diversidade, Inclusão & Políticas de Responsabilidade Social (ESG)',
      'Mentoria Estratégica de Lideranças e Desenvolvimento Organizacional',
      'Psicologia Institucional e Consultoria de Clima Organizacional',
      'Coordenação Pedagógica de Modelos Educacionais Avançados'
    ]
  },
  empreendedor: {
    profileId: 'empreendedor',
    title: 'Análise Avançada do Perfil Estratégico-Persuasivo',
    subtitle: 'Liderança de alto impacto, capitalização de mercado e apetite ao risco.',
    characterization: 'Caracterizado por uma notável proatividade comercial, liderança catalisadora e um apetite calculado ao risco estratégico. Indivíduos com perfil empreendedor direcionam sua capacidade cognitiva para a influência tática de mercados, negociação de alto impacto e expansão de metas organizacionais, demonstrando alta flexibilidade na tomada de decisões em cenários de incerteza extrema.',
    idealEnvironment: 'Preferência por ambientes dinâmicos de alta competitividade e constante mutabilidade tática, como aceleradoras de negócios, salas de decisão executiva de alto nível e frentes de fusões, aquisições e negociações de risco.',
    growthInsight: 'Para sustentar o crescimento sustentável de seus empreendimentos, este perfil deve cultivar o respeito por cronogramas técnicos e procedimentos burocráticos fundamentais, mitigando a tendência à centralização de decisões em momentos críticos.',
    valuedCompetencies: [
      'Oratória persuasiva de alta influência e negociação transacional refinada.',
      'Visão tática e detecção oportuna de lacunas de mercado inexploradas.',
      'Mobilização coordenada de capital, talento humano e recursos logísticos.'
    ],
    recommendedSectors: [
      'Desenvolvimento de Negócios Tecnológicos (Startups de Alta Tração)',
      'Fusões, Aquisições & Consultoria de Reestruturação Corporativa',
      'Marketing de Performance de Alto Impacto e Gestão Comercial',
      'Análise de Investimentos de Risco (Venture Capital & Private Equity)'
    ]
  },
  convencional: {
    profileId: 'convencional',
    title: 'Análise Avançada do Perfil Organizacional-Sistêmico',
    subtitle: 'Rigor metodológico, governança de dados e exatidão de conformidade.',
    characterization: 'Este perfil destaca-se por uma meticulosidade excepcional, alta conformidade a processos e um rigor analítico voltado à ordenação sistêmica. Indivíduos de natureza convencional sentem-se motivados pela estruturação precisa de fluxos de informação, gestão financeira de alta fidelidade e auditoria de sistemas regulatórios, assegurando a confiabilidade indispensável à sustentação corporativa.',
    idealEnvironment: 'Preferência por cenários corporativos estruturados que valorizem a previsibilidade regulatória e operacional. Departamentos de conformidade fiscal, centros de custódia de dados, bancos e salas de auditoria sistêmica representam as frentes de trabalho prediletas.',
    growthInsight: 'O principal desafio reside no aprimoramento da tolerância à ambiguidade e no desenvolvimento de adaptabilidade cognitiva imediata quando submetidos a rupturas estruturais abruptas ou cenários desprovidos de regras explícitas.',
    valuedCompetencies: [
      'Auditoria de exatidão analítica e modelagem de conformidade de processos.',
      'Sistematização lógica de informações complexas de bancos de dados.',
      'Excelente controle de qualidade operacional e gestão de riscos regulatórios.'
    ],
    recommendedSectors: [
      'Auditoria Fiscal, Contabilidade Avançada e Tributação de Grandes Ativos',
      'Engenharia de Garantia de Qualidade e Otimização de Processos Industriais',
      'Administração e Governança Estratégica de Bancos de Dados Complexos',
      'Logística Internacional e Supply Chain de Alta Complexidade Normativa'
    ]
  },
  fallback: {
    profileId: 'fallback',
    title: 'Análise Multidimensional de Vocação Geral',
    subtitle: 'Equilíbrio psicométrico, adaptabilidade holística e perfil multidisciplinar.',
    characterization: 'Este perfil reflete uma distribuição harmoniosa e equilibrada entre múltiplas dimensões do modelo psicométrico RIASEC. A ausência de uma única dominância absoluta aponta para uma notável versatilidade cognitiva, o que confere ao indivíduo a capacidade de atuar como um elo integrador entre equipes multidisciplinares com facilidade.',
    idealEnvironment: 'Ambientes híbridos e dinâmicos que exijam tanto a resolução de problemas lógicos quanto a mediação humana ou adaptabilidade prática no dia a dia organizacional.',
    growthInsight: 'O maior desafio estratégico é evitar a dispersão profissional em múltiplas frentes sem foco de consolidação técnica, sendo altamente recomendado identificar qual a intersecção de habilidades traz mais satisfação a longo prazo.',
    valuedCompetencies: [
      'Notável adaptabilidade cognitiva e transição de habilidades táticas.',
      'Excelente facilidade de comunicação entre departamentos técnicos e humanos.',
      'Visão holística do negócio ou projeto científico.'
    ],
    recommendedSectors: [
      'Gestão Multidisciplinar de Projetos de Inovação',
      'Consultoria Organizacional de Escopo Geral',
      'Operações Corporativas e Planejamento Híbrido',
      'Educação Técnica Integrada e Treinamentos Profissionais'
    ]
  }
};
