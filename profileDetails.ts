import { RiasecDimension } from './types';

export interface DetailedProfile {
  dimension: RiasecDimension;
  name: string;
  motto: string;
  emoji: string;
  longDescription: string;
  idealEnvironment: string;
  strengths: string[];
  challenges: string[];
  careers: { title: string; field: string; description: string }[];
  famousPeople: { name: string; role: string; imgEmoji: string }[];
  growthAdvice: string;
  colorClasses: {
    gradient: string;
    text: string;
    border: string;
    accentBg: string;
    badge: string;
    shadow: string;
  };
}

export const DETAILED_PROFILES: Record<RiasecDimension, DetailedProfile> = {
  R: {
    dimension: 'R',
    name: 'Realista (O Prático)',
    motto: 'Mãos à obra e resultados concretos.',
    emoji: '🔧',
    longDescription: 'Os Realistas são pessoas que preferem a ação à especulação. Eles adoram trabalhar com coisas tangíveis, como ferramentas, máquinas, eletrônicos, plantas ou animais. Valorizam a objetividade, o pragmatismo e a resolução direta de problemas. Para um Realista, a melhor forma de aprender é fazendo.',
    idealEnvironment: 'Oficinas, laboratórios práticos, canteiros de obras, ambientes ao ar livre, florestas, fazendas, centros tecnológicos ou qualquer lugar onde possam manipular o mundo físico.',
    strengths: [
      'Alta destreza manual e coordenação física.',
      'Excelente raciocínio espacial e mecânico.',
      'Foco total na solução pragmática e imediata.',
      'Facilidade para operar tecnologias e maquinários complexos.',
      'Resiliência para trabalhos sob condições físicas exigentes.'
    ],
    challenges: [
      'Dificuldade com conceitos excessivamente abstratos ou teóricos.',
      'Podem parecer impessoais ou diretos demais na comunicação.',
      'Resistência a ambientes puramente corporativos de escritório.',
      'Evitam discussões sobre sentimentos ou dinâmicas sociais complexas.'
    ],
    careers: [
      { title: 'Engenheiro Mecânico / Civil', field: 'Engenharia', description: 'Criação, desenho e teste físico de estruturas, robôs ou motores.' },
      { title: 'Desenvolvedor de IoT / Hardware', field: 'Tecnologia', description: 'Conexão de sensores físicos a sistemas digitais e robótica.' },
      { title: 'Piloto de Aviação / Operador', field: 'Logística', description: 'Controle de grandes veículos e sistemas complexos em tempo real.' },
      { title: 'Especialista em Energias Renováveis', field: 'Sustentabilidade', description: 'Instalação e manutenção de painéis solares, eólicas e redes físicas.' },
      { title: 'Agrônomo / Veterinário', field: 'Ciências Agrárias', description: 'Trabalho direto com a terra, cultivo moderno e cuidado animal científico.' }
    ],
    famousPeople: [
      { name: 'Nikola Tesla', role: 'Inventor e Engenheiro Mecânico', imgEmoji: '⚡' },
      { name: 'Wright Brothers', role: 'Pioneiros da Aviação', imgEmoji: '✈️' },
      { name: 'Bear Grylls', role: 'Especialista em Sobrevivência', imgEmoji: '🏕️' }
    ],
    growthAdvice: 'Tente desenvolver sua inteligência emocional e habilidades de comunicação verbal. O sucesso prático muitas vezes exige convencer os outros e colaborar em equipe, não apenas resolver o problema técnico sozinho.',
    colorClasses: {
      gradient: 'from-amber-500 via-orange-600 to-red-700',
      text: 'text-orange-100',
      border: 'border-orange-400/30',
      accentBg: 'bg-orange-950/40 hover:bg-orange-950/50',
      badge: 'bg-amber-400 text-amber-950',
      shadow: 'shadow-orange-500/20'
    }
  },
  I: {
    dimension: 'I',
    name: 'Investigativo (O Analítico)',
    motto: 'Compreender o mundo através da lógica e da ciência.',
    emoji: '🔍',
    longDescription: 'Os Investigativos são os cientistas, pesquisadores e detetives intelectuais do nosso mundo. Eles são movidos por uma curiosidade insaciável de entender o "porquê" das coisas. Preferem trabalhar sozinhos ou com outras mentes analíticas, usando dados, fórmulas, lógica e observação cuidadosa para resolver mistérios complexos.',
    idealEnvironment: 'Laboratórios científicos, institutos de pesquisa, salas de programação, universidades, centros de análise de dados ou bibliotecas acadêmicas de alta tecnologia.',
    strengths: [
      'Raciocínio lógico, abstrato e matemático de alto nível.',
      'Excelente capacidade de foco e concentração profunda.',
      'Abordagem objetiva e baseada em evidências reais.',
      'Grande autonomia e independência de pensamento.',
      'Habilidade para decifrar padrões invisíveis a olho nu.'
    ],
    challenges: [
      'Tendência a "paralisia por análise" antes de agir.',
      'Podem se isolar socialmente quando focados em um problema.',
      'Impaciência com atividades burocráticas ou regras sem lógica.',
      'Dificuldade em liderar equipes de forma persuasiva ou emocional.'
    ],
    careers: [
      { title: 'Cientista de Dados / Analista', field: 'Tecnologia', description: 'Análise de grandes volumes de informação e desenvolvimento de algoritmos.' },
      { title: 'Médico Pesquisador / Geneticista', field: 'Saúde', description: 'Estudo do genoma humano e descoberta de novos tratamentos de ponta.' },
      { title: 'Astrofísico / Astrônomo', field: 'Ciência Pura', description: 'Exploração física e matemática das leis que regem o universo.' },
      { title: 'Analista de Segurança Cibernética', field: 'Tecnologia', description: 'Investigação de invasões e fortificação de redes corporativas.' },
      { title: 'Economista de Modelagem Estatística', field: 'Finanças', description: 'Previsão de comportamentos de mercado usando matemática financeira.' }
    ],
    famousPeople: [
      { name: 'Albert Einstein', role: 'Físico Teórico', imgEmoji: '⚛️' },
      { name: 'Marie Curie', role: 'Física e Química Pioneira', imgEmoji: '🧪' },
      { name: 'Alan Turing', role: 'Pai da Computação', imgEmoji: '💻' }
    ],
    growthAdvice: 'Pratique a habilidade de traduzir suas ideias complexas de forma simples para leigos. As melhores descobertas científicas só causam impacto real quando a sociedade consegue compreendê-las e aplicá-las.',
    colorClasses: {
      gradient: 'from-blue-600 via-indigo-700 to-violet-950',
      text: 'text-indigo-100',
      border: 'border-indigo-400/30',
      accentBg: 'bg-indigo-950/40 hover:bg-indigo-950/50',
      badge: 'bg-blue-400 text-blue-950',
      shadow: 'shadow-blue-500/20'
    }
  },
  A: {
    dimension: 'A',
    name: 'Artístico (O Criativo)',
    motto: 'Expressar a essência humana de forma livre e original.',
    emoji: '🎨',
    longDescription: 'Os Artísticos encontram sua paixão na expressão de ideias, emoções e conceitos abstratos através de meios estéticos, visuais, verbais ou musicais. Eles desprezam a monotonia, as regras rígidas e a conformidade, preferindo a liberdade, o design, a originalidade e a intuição criativa.',
    idealEnvironment: 'Ateliês de design, agências de publicidade, estúdios de gravação, teatros, redações, ambientes de desenvolvimento de jogos ou qualquer espaço de trabalho flexível e esteticamente estimulante.',
    strengths: [
      'Visão estética refinada e sensibilidade cultural profunda.',
      'Pensamento "fora da caixa" para resolver desafios antigos.',
      'Grande empatia e conexão emocional com o público.',
      'Capacidade de inspirar pessoas através de narrativas e arte.',
      'Excelente intuição e coragem para inovar.'
    ],
    challenges: [
      'Dificuldade para seguir horários estritos ou tarefas repetitivas.',
      'Altamente sensíveis a críticas sobre seu trabalho pessoal.',
      'Tendência a se desorganizar em tarefas burocráticas ou financeiras.',
      'Flutuações de produtividade baseadas no estado emocional.'
    ],
    careers: [
      { title: 'Designer de UI/UX / Web Designer', field: 'Design Digital', description: 'Construção da interface visual e da jornada de experiência dos usuários.' },
      { title: 'Diretor de Cinema / Editor de Vídeo', field: 'Audiovisual', description: 'Contar histórias emocionantes por meio de imagens, cortes e sons.' },
      { title: 'Arquiteto / Designer de Interiores', field: 'Arquitetura', description: 'União entre funcionalidade física, engenharia e beleza estética espacial.' },
      { title: 'Redator Criativo / Copywriter', field: 'Comunicação', description: 'Escrita persuasiva e emocionante para engajamento de marcas e livros.' },
      { title: 'Produtor Musical / Designer de Som', field: 'Música', description: 'Desenho de trilhas sonoras e efeitos de áudio para filmes e jogos.' }
    ],
    famousPeople: [
      { name: 'Leonardo da Vinci', role: 'Polímata e Artista Renascentista', imgEmoji: '🖌️' },
      { name: 'Steve Jobs', role: 'Visionário de Design e Tecnologia', imgEmoji: '🍎' },
      { name: 'Frida Kahlo', role: 'Pintora Expressiva', imgEmoji: '🌺' }
    ],
    growthAdvice: 'Aprenda a estruturar um mínimo de disciplina e rotina financeira. Ter uma base sólida de organização garante que sua criatividade floresça sem o estresse de prazos perdidos ou instabilidade.',
    colorClasses: {
      gradient: 'from-pink-500 via-rose-600 to-red-800',
      text: 'text-rose-100',
      border: 'border-rose-400/30',
      accentBg: 'bg-rose-950/40 hover:bg-rose-950/50',
      badge: 'bg-pink-400 text-pink-950',
      shadow: 'shadow-pink-500/20'
    }
  },
  S: {
    dimension: 'S',
    name: 'Social (O Apoiador)',
    motto: 'O impacto mais valioso é aquele que transforma vidas.',
    emoji: '🤝',
    longDescription: 'Os Sociais são movidos pelo amor e empatia pelas pessoas. Eles adoram ensinar, aconselhar, curar, cooperar e promover o bem-estar do próximo. Preferem resolver problemas por meio da colaboração humana, comunicação clara e paciência, evitando ambientes competitivos e frios.',
    idealEnvironment: 'Escolas, hospitais, clínicas de psicologia, ONGs, departamentos de Recursos Humanos, centros comunitários ou salas de mentoria e treinamento.',
    strengths: [
      'Altíssima inteligência emocional e empatia profunda.',
      'Excelente comunicação interpessoal e escuta ativa.',
      'Facilidade de mediação e resolução pacífica de conflitos.',
      'Talento natural para ensinar e desenvolver outras pessoas.',
      'Trabalho em equipe harmonioso e cooperativo.'
    ],
    challenges: [
      'Tendência a priorizar os outros e esquecer o próprio bem-estar.',
      'Dificuldade para tomar decisões difíceis que desagradem alguém.',
      'Desconforto extremo em ambientes de alta rivalidade ou pressão comercial.',
      'Podem se envolver emocionalmente de forma excessiva nos problemas alheios.'
    ],
    careers: [
      { title: 'Psicólogo Clínico / Terapeuta', field: 'Saúde Mental', description: 'Apoio individual e escuta clínica para superação de traumas e desafios.' },
      { title: 'Professor / Coordenador Pedagógico', field: 'Educação', description: 'Instrução, mentoria e formação de novos cidadãos e profissionais.' },
      { title: 'Especialista em Diversidade e RH', field: 'Corporativo', description: 'Gestão do bem-estar dos funcionários e cultura inclusiva na empresa.' },
      { title: 'Assistente Social / Gestor de ONGs', field: 'Ação Social', description: 'Planejamento de projetos sociais de apoio a populações vulneráveis.' },
      { title: 'Fisioterapeuta / Enfermeiro', field: 'Saúde Física', description: 'Reabilitação física e cuidados diários de pacientes com afeto e técnica.' }
    ],
    famousPeople: [
      { name: 'Nelson Mandela', role: 'Líder Humanitário', imgEmoji: '🇿🇦' },
      { name: 'Florence Nightingale', role: 'Pioneira da Enfermagem Moderna', imgEmoji: '🏥' },
      { name: 'Carl Rogers', role: 'Psicólogo Humanista', imgEmoji: '🧠' }
    ],
    growthAdvice: 'Aprenda a dizer "não" e a colocar limites saudáveis nos seus relacionamentos profissionais. Cuidar de si mesmo é o primeiro passo essencial para poder continuar cuidando dos outros com eficácia.',
    colorClasses: {
      gradient: 'from-emerald-500 via-teal-600 to-cyan-800',
      text: 'text-teal-100',
      border: 'border-teal-400/30',
      accentBg: 'bg-teal-950/40 hover:bg-teal-950/50',
      badge: 'bg-emerald-400 text-emerald-950',
      shadow: 'shadow-emerald-500/20'
    }
  },
  E: {
    dimension: 'E',
    name: 'Empreendedor (O Persuasivo)',
    motto: 'Liderar com visão, assumir riscos e criar oportunidades.',
    emoji: '🚀',
    longDescription: 'Os Empreendedores são dinâmicos, ambiciosos, carismáticos e cheios de energia. Eles gostam de liderar equipes, tomar decisões de alto impacto, influenciar decisões de compra ou ideológicas e impulsionar projetos de negócios. Adoram a emoção da negociação, do crescimento e das metas financeiras.',
    idealEnvironment: 'Salas de reunião, escritórios executivos, palcos de conferência, startups, agências de marketing, feiras de negócios ou o próprio empreendimento corporativo.',
    strengths: [
      'Carisma natural, oratória de alto impacto e persuasão.',
      'Excelente visão estratégica de negócios e mercado.',
      'Coragem para assumir riscos financeiros e profissionais.',
      'Grande capacidade de motivação e liderança de pessoas.',
      'Foco implacável em resultados, métricas e crescimento.'
    ],
    challenges: [
      'Pouca paciência com tarefas rotineiras, detalhes ou burocracia.',
      'Tendência a centralizar decisões e desrespeitar hierarquias lentas.',
      'Podem parecer agressivos, egocêntricos ou impacientes.',
      'Risco de exaustão (burnout) pelo excesso de competitividade.'
    ],
    careers: [
      { title: 'Fundador de Startup / CEO', field: 'Negócios', description: 'Criação e gestão integral de empresas escaláveis de tecnologia ou serviços.' },
      { title: 'Diretor de Marketing e Vendas', field: 'Comercial', description: 'Desenvolvimento de campanhas de captação de clientes e expansão.' },
      { title: 'Gerente de Projetos de Inovação', field: 'Gestão', description: 'Liderança de equipes ágeis para lançamento de novos produtos.' },
      { title: 'Analista de Venture Capital / Investimentos', field: 'Finanças', description: 'Identificação e financiamento de negócios de alto crescimento.' },
      { title: 'Consultor de Estratégia Corporativa', field: 'Consultoria', description: 'Conselho para grandes empresas aumentarem eficiência e lucratividade.' }
    ],
    famousPeople: [
      { name: 'Richard Branson', role: 'Fundador do Grupo Virgin', imgEmoji: '🎸' },
      { name: 'Oprah Winfrey', role: 'Líder de Mídia e Filantropa', imgEmoji: '🎤' },
      { name: 'Elon Musk', role: 'Empreendedor de Tecnologia', imgEmoji: '🛰️' }
    ],
    growthAdvice: 'Trabalhe sua paciência com os detalhes e cerque-se de pessoas com perfil Convencional para gerenciar seus sistemas. Uma grande ideia só vira sucesso duradouro se a execução operacional for perfeita.',
    colorClasses: {
      gradient: 'from-purple-600 via-violet-700 to-fuchsia-900',
      text: 'text-violet-100',
      border: 'border-violet-400/30',
      accentBg: 'bg-violet-950/40 hover:bg-violet-950/50',
      badge: 'bg-purple-400 text-purple-950',
      shadow: 'shadow-purple-500/20'
    }
  },
  C: {
    dimension: 'C',
    name: 'Convencional (O Organizador)',
    motto: 'A excelência reside na precisão, na ordem e nos detalhes.',
    emoji: '📊',
    longDescription: 'Os Convencionais são os guardiões da precisão, dos dados e da organização em nossa sociedade. Eles gostam de ambientes previsíveis, regras bem documentadas e tarefas estruturadas. São extremamente metódicos e detalhistas, sentindo prazer em organizar arquivos, processar dados financeiros, auditar contas e gerenciar fluxos logísticos complexos sem falhas.',
    idealEnvironment: 'Escritórios corporativos, bancos, departamentos de contabilidade, repartições públicas, centros de logística de alta precisão, arquivos digitais ou salas de auditoria jurídica.',
    strengths: [
      'Atenção extraordinária aos mínimos detalhes.',
      'Excelente capacidade de organização sistêmica.',
      'Altíssima confiabilidade e lealdade a processos e leis.',
      'Grande facilidade para trabalhar com números e dados.',
      'Habilidade para criar rotinas eficientes e lógicas.'
    ],
    challenges: [
      'Desconforto severo frente a mudanças rápidas ou imprevistas.',
      'Dificuldade para agir em cenários ambíguos ou sem regras claras.',
      'Podem resistir a ideias inovadoras que quebrem a tradição.',
      'Tendência a perfeccionismo exagerado, atrasando entregas.'
    ],
    careers: [
      { title: 'Auditor Fiscal / Tributário', field: 'Finanças Públicas', description: 'Verificação da legalidade e conformidade de contas públicas e privadas.' },
      { title: 'Cientista Contábil / Contador', field: 'Finanças', description: 'Gestão financeira, balanços de lucros e perdas e estruturação fiscal.' },
      { title: 'Engenheiro de Processos / Qualidade', field: 'Indústria', description: 'Garantir que a linha de produção siga padrões internacionais rígidos.' },
      { title: 'Administrador de Banco de Dados', field: 'Tecnologia', description: 'Estruturação, segurança e manutenção organizada de bases digitais.' },
      { title: 'Gestor de Cadeia de Suprimentos / Logística', field: 'Logística', description: 'Sincronia exata de transporte, armazenamento e entrega de cargas.' }
    ],
    famousPeople: [
      { name: 'John D. Rockefeller', role: 'Industrial e Magnata de Processos', imgEmoji: '🛢️' },
      { name: 'Warren Buffett', role: 'Investidor e Auditor de Valor', imgEmoji: '📈' },
      { name: 'Sheryl Sandberg', role: 'Líder de Operações Globais', imgEmoji: '💼' }
    ],
    growthAdvice: 'Tente exercitar sua flexibilidade e aceitar que o caos faz parte do mundo real. Aprender a improvisar e aceitar soluções imperfeitas, porém rápidas, ajudará a diminuir a ansiedade operacional.',
    colorClasses: {
      gradient: 'from-sky-500 via-cyan-600 to-indigo-800',
      text: 'text-cyan-100',
      border: 'border-cyan-400/30',
      accentBg: 'bg-cyan-950/40 hover:bg-cyan-950/50',
      badge: 'bg-sky-400 text-sky-950',
      shadow: 'shadow-sky-500/20'
    }
  }
};
