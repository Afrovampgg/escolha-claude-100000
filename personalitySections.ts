export interface PersonalitySection {
  id: string;
  title: string;
  isLocked: boolean;
  content?: string;
  teaserText?: string;
}

export interface PersonalityReportData {
  profileId: string;
  profileName: string;
  themeColor: string;
  bannerId: string;
  summaryText: string;
  sections: PersonalitySection[];
}

export const PERSONALITY_REPORTS: Record<string, PersonalityReportData> = {
  investigativo: {
    profileId: 'investigativo',
    profileName: 'Investigativo',
    themeColor: '#2B6CB0',
    bannerId: 'banner-investigativo.png',
    summaryText: 'Este perfil distingue-se por uma notável resiliência intelectual e uma predisposição intrínseca para o pensamento crítico e a investigação aprofundada.',
    sections: [
      {
        id: 'estilo-cognitivo',
        title: '1. Estilo Cognitivo & Resiliência Intelectual',
        isLocked: false,
        content: 'Este perfil distingue-se por uma notável resiliência intelectual e uma predisposição para o pensamento crítico e a investigação aprofundada. Sua arquitetura cognitiva é estruturada sob um rigor analítico meticuloso, orientado por evidências empíricas e pelo questionamento sistemático de dogmas. Diante de problemas complexos, manifesta uma extraordinária adaptabilidade intelectual, isolando variáveis com clareza científica.'
      },
      {
        id: 'decisao-pressao',
        title: '2. Processamento Decisório sob Pressão e Estresse',
        isLocked: true,
        teaserText: 'Descubra como seu cérebro lida com dilemas complexos sob condições de estresse elevado, revelando a propensão ao distanciamento analítico e o limite crítico para a paralisia decisória.'
      },
      {
        id: 'relacionamento-social',
        title: '3. Dinâmica de Relacionamento & Integração Social',
        isLocked: false,
        content: 'Nas interações interpessoais, adota uma postura observadora e intelectualmente seletiva. Valoriza debates fundamentados na racionalidade, na verdade factual e no mérito lógico, preferindo colaborar com pares que compartilhem do mesmo nível de profundidade analítica. Sua contribuição essencial às equipes reside na introdução de objetividade fria e neutralidade empírica.'
      },
      {
        id: 'motivacao-subconsciente',
        title: '4. Gatilhos Subconscientes de Motivação & Drivers de Produtividade',
        isLocked: true,
        teaserText: 'Revela os motivadores inconscientes que governam sua persistência cognitiva continuada, detalhando a necessidade de autonomia absoluta e desvende o mistério das suas âncoras internas.'
      },
      {
        id: 'vulnerabilidades-autossabotagem',
        title: '5. Pontos de Vulnerabilidade Comportamental & Autossabotagem',
        isLocked: false,
        content: 'Sua principal vulnerabilidade reside na propensão à paralisia por análise, onde a busca obsessiva pela exatidão factual pode postergar ações urgentes. Adicionalmente, pode manifestar um ceticismo exacerbado ou dificuldade em assimilar dinâmicas emocionais e intuitivas de terceiros, o que ocasionalmente gera atritos ou distanciamento em equipes multidisciplinares.'
      },
      {
        id: 'lideranca-natural',
        title: '6. Estilo de Liderança Natural & Modulação de Influência',
        isLocked: true,
        teaserText: 'Mapeia sua propensão para liderar através da autoridade técnica e meritocracia de ideias, expondo as táticas de persuasão indireta ideais para o seu temperamento.'
      }
    ]
  },
  realista: {
    profileId: 'realista',
    profileName: 'Realista',
    themeColor: '#C05621',
    bannerId: 'banner-realista.png',
    summaryText: 'Caracteriza-se por uma notável destreza prática e uma orientação pragmática voltada à materialização de soluções técnicas tangíveis.',
    sections: [
      {
        id: 'estilo-cognitivo',
        title: '1. Estilo Cognitivo & Resiliência Intelectual',
        isLocked: false,
        content: 'Indivíduos com perfil Realista possuem uma notável resiliência prática e uma inteligência espacial-mecânica altamente refinada. Sua cognição opera de forma pragmática, processando o mundo por meio de dados concretos e observações físicas imediatas. Destacam-se pela facilidade extraordinária em traduzir teorias abstratas em soluções operacionais tangíveis.'
      },
      {
        id: 'decisao-pressao',
        title: '2. Processamento Decisório sob Pressão e Estresse',
        isLocked: true,
        teaserText: 'Analise o comportamento do seu instinto operacional diante de falhas de sistemas críticos e descubra como seu cérebro aciona respostas pragmáticas imediatas em detrimento da teoria de longo prazo.'
      },
      {
        id: 'relacionamento-social',
        title: '3. Dinâmica de Relacionamento & Integração Social',
        isLocked: false,
        content: 'Suas conexões interpessoais fundamentam-se na lealdade operacional e no respeito mútuo baseado em ações e entregas reais, não em promessas. Prefere uma comunicação direta, pragmática e isenta de artifícios diplomáticos ou subjetividades excessivas, valorizando a transparência absoluta no trabalho em equipe.'
      },
      {
        id: 'motivacao-subconsciente',
        title: '4. Gatilhos Subconscientes de Motivação & Drivers de Produtividade',
        isLocked: true,
        teaserText: 'Entenda os impulsos subjacentes que geram sua necessidade de controle tangível de processos e como a satisfação visual do progresso físico dita seus picos de energia produtiva.'
      },
      {
        id: 'vulnerabilidades-autossabotagem',
        title: '5. Pontos de Vulnerabilidade Comportamental & Autossabotagem',
        isLocked: false,
        content: 'Sua principal vulnerabilidade reside na aversão crônica a processos puramente teóricos, burocracias organizacionais ou cenários ambíguos desprovidos de aplicação prática imediata. Isso pode limitar sua desenvoltura em discussões puramente políticas ou estratégias corporativas de longo prazo que careçam de materialização factual.'
      },
      {
        id: 'lideranca-natural',
        title: '6. Estilo de Liderança Natural & Modulação de Influência',
        isLocked: true,
        teaserText: 'Mapeia sua tendência de liderar pelo exemplo prático e campo de ação ("mão na massa"), detalhando como inspirar equipes de perfil mais abstrato sem gerar fricções operacionais.'
      }
    ]
  },
  artistico: {
    profileId: 'artistico',
    profileName: 'Artístico',
    themeColor: '#D53F8C',
    bannerId: 'banner-artistico.png',
    summaryText: 'Este perfil distingue-se por uma notável sensibilidade estética e uma predisposição inata para o pensamento lateral, inovação conceitual e expressividade.',
    sections: [
      {
        id: 'estilo-cognitivo',
        title: '1. Estilo Cognitivo & Resiliência Intelectual',
        isLocked: false,
        content: 'Distingue-se por uma sensibilidade estética apurada e uma notável fluência expressiva, rejeitando padrões burocráticos rígidos em prol da inovação. Sua mente opera através de associações livres e pensamento lateral disruptivo, demonstrando grande facilidade para traduzir narrativas abstratas e emoções humanas em construções identitárias originais.'
      },
      {
        id: 'decisao-pressao',
        title: '2. Processamento Decisório sob Pressão e Estresse',
        isLocked: true,
        teaserText: 'Entenda como sua resiliência criativa lida com a escassez de recursos intelectuais ou bloqueios inspiracionais, e o mecanismo pelo qual você reage a exigências lógicas inflexíveis sob alta pressão.'
      },
      {
        id: 'relacionamento-social',
        title: '3. Dinâmica de Relacionamento & Integração Social',
        isLocked: false,
        content: 'Estabelece relações interpessoais baseadas na partilha de visões ideológicas, autenticidade e empatia emocional profunda. Valoriza ecossistemas que promovam a diversidade de perspectivas e a ausência de barreiras hierárquicas, atuando frequentemente como o elemento que oxigena e inspira as dinâmicas corporativas tradicionais.'
      },
      {
        id: 'motivacao-subconsciente',
        title: '4. Gatilhos Subconscientes de Motivação & Drivers de Produtividade',
        isLocked: true,
        teaserText: 'Revela seus impulsos subconscientes direcionados à necessidade vital de autoexpressão, e como a busca por originalidade identitária molda seu compromisso e engajamento cotidiano.'
      },
      {
        id: 'vulnerabilidades-autossabotagem',
        title: '5. Pontos de Vulnerabilidade Comportamental & Autossabotagem',
        isLocked: false,
        content: 'O principal ponto de atenção reside na resistência à rotina sistematizada e na dificuldade de manter o foco prolongado em tarefas operacionais monótonas ou puramente numéricas. A propensão a priorizar a inspiração subjetiva em detrimento de cronogramas técnicos rígidos pode comprometer a eficiência prática se não houver um suporte disciplinar adequado.'
      },
      {
        id: 'lideranca-natural',
        title: '6. Estilo de Liderança Natural & Modulação de Influência',
        isLocked: true,
        teaserText: 'Explora o seu magnetismo pessoal e liderança visionária, revelando o impacto transformador da sua comunicação emocional e conceitual sobre os colaboradores de uma organização.'
      }
    ]
  },
  social: {
    profileId: 'social',
    profileName: 'Social',
    themeColor: '#38A169',
    bannerId: 'banner-social.png',
    summaryText: 'Manifesta uma notável inteligência emocional e uma orientação natural para o desenvolvimento humano, mentoria e mediação empática.',
    sections: [
      {
        id: 'estilo-cognitivo',
        title: '1. Estilo Cognitivo & Resiliência Intelectual',
        isLocked: false,
        content: 'Demonstra uma extraordinária inteligência emocional e uma inclinação intrínseca para a compreensão do comportamento humano e facilitação de conexões interpessoais. Sua cognição é altamente adaptativa, orientada pela escuta ativa refinada e pela habilidade singular de harmonizar opiniões divergentes em prol de um propósito coletivo elevado.'
      },
      {
        id: 'decisao-pressao',
        title: '2. Processamento Decisório sob Pressão e Estresse',
        isLocked: true,
        teaserText: 'Descubra como seu temperamento colaborativo reage quando confrontado com conflitos corporativos intransigentes e a forma como você equilibra a sensibilidade humana com decisões difíceis de alta criticidade.'
      },
      {
        id: 'relacionamento-social',
        title: '3. Dinâmica de Relacionamento & Integração Social',
        isLocked: false,
        content: 'O epicentro de sua personalidade reside na criação de ambientes baseados na cooperação recíproca, acolhimento e comunicação compassiva. Destaca-se na mediação de conflitos e na mentoria, valorizando profundamente o progresso psicossocial das equipes e o bem-estar mútuo em todas as frentes de atuação.'
      },
      {
        id: 'motivacao-subconsciente',
        title: '4. Gatilhos Subconscientes de Motivação & Drivers de Produtividade',
        isLocked: true,
        teaserText: 'Analise o impacto subconsciente de saber que o seu esforço cotidiano melhora de forma tangível a vida das pessoas ao seu redor, mapeando seu principal vetor energético.'
      },
      {
        id: 'vulnerabilidades-autossabotagem',
        title: '5. Pontos de Vulnerabilidade Comportamental & Autossabotagem',
        isLocked: false,
        content: 'Sua vulnerabilidade crítica reside na dificuldade sistemática em estabelecer limites profissionais rigorosos ou em dizer "não" de maneira asseverativa. O desejo de evitar fricções interpessoais a todo custo pode levá-lo à sobrecarga emocional por compaixão e à negligência de necessidades individuais ou metas puramente objetivas.'
      },
      {
        id: 'lideranca-natural',
        title: '6. Estilo de Liderança Natural & Modulação de Influência',
        isLocked: true,
        teaserText: 'Mapeia sua liderança inspiradora e facilitadora, focada no consenso e na delegação acolhedora, demonstrando como extrair o melhor potencial das pessoas com sutileza e diplomacia.'
      }
    ]
  },
  empreendedor: {
    profileId: 'empreendedor',
    profileName: 'Empreendedor',
    themeColor: '#B7791F',
    bannerId: 'banner-empreendedor.png',
    summaryText: 'Distingue-se por uma notável proatividade comercial, liderança catalisadora e apetite calculado ao risco estratégico.',
    sections: [
      {
        id: 'estilo-cognitivo',
        title: '1. Estilo Cognitivo & Resiliência Intelectual',
        isLocked: false,
        content: 'Caracteriza-se por uma proatividade comercial notável, raciocínio tático ágil e um apetite calculado ao risco estratégico. Sua cognição foca intensamente em dinâmicas de poder, influência e detecção de lacunas de mercado. Manifesta uma adaptabilidade cognitiva invejável para tomar decisões rápidas sob condições de incerteza profunda.'
      },
      {
        id: 'decisao-pressao',
        title: '2. Processamento Decisório sob Pressão e Estresse',
        isLocked: true,
        teaserText: 'Investigue os limites do seu arrojo estratégico sob crises graves de mercado e descubra como seu instinto empreendedor converte perigos iminentes em vantagens competitivas.'
      },
      {
        id: 'relacionamento-social',
        title: '3. Dinâmica de Relacionamento & Integração Social',
        isLocked: false,
        content: 'Sua interação social é marcada pelo magnetismo pessoal, assertividade verbal e oratória altamente persuasiva. Possui facilidade extraordinária em articular visões inspiradoras, angariar recursos e mobilizar talentos multidisciplinares em torno de metas ambiciosas. Valoriza alianças estratégicas e reciprocidade profissional de alto nível.'
      },
      {
        id: 'motivacao-subconsciente',
        title: '4. Gatilhos Subconscientes de Motivação & Drivers de Produtividade',
        isLocked: true,
        teaserText: 'Analise seu desejo subconsciente por autonomia e o impacto psicológico da necessidade constante de superação, revelando os reais motivadores de sua dedicação executiva.'
      },
      {
        id: 'vulnerabilidades-autossabotagem',
        title: '5. Pontos de Vulnerabilidade Comportamental & Autossabotagem',
        isLocked: false,
        content: 'O ponto de atenção central reside na tendência à impaciência com processos burocráticos, rotinas de conformidade técnica ou detalhes minuciosos de implementação a longo prazo. O otimismo excessivo sobre projeções futuras pode obscurecer riscos estruturais imediatos, levando à sobreposição de iniciativas e centralização decisória.'
      },
      {
        id: 'lideranca-natural',
        title: '6. Estilo de Liderança Natural & Modulação de Influência',
        isLocked: true,
        teaserText: 'Detalha seu perfil de liderança diretiva e carismática, focada em metas e incentivos, desvendando as chaves para engajar equipes táticas sem gerar desgaste pelo excesso de exigência.'
      }
    ]
  },
  convencional: {
    profileId: 'convencional',
    profileName: 'Convencional',
    themeColor: '#805AD5',
    bannerId: 'banner-convencional.png',
    summaryText: 'Destaca-se por uma meticulosidade excepcional, rigor analítico e alta conformidade a fluxos e processos sistêmicos.',
    sections: [
      {
        id: 'estilo-cognitivo',
        title: '1. Estilo Cognitivo & Resiliência Intelectual',
        isLocked: false,
        content: 'Destaca-se por um rigor analítico e processual extraordinário, com uma preferência marcada pela ordenação lógica e sistematização de dados. Sua arquitetura mental brilha na identificação de padrões, conciliação de informações complexas e garantia de exatidão factual, operando sob elevados níveis de autocontrole e integridade.'
      },
      {
        id: 'decisao-pressao',
        title: '2. Processamento Decisório sob Pressão e Estresse',
        isLocked: true,
        teaserText: 'Descubra como sua necessidade de estabilidade processual lida com cenários caóticos sem diretrizes preestabelecidas, e como seu foco na exatidão reage sob prazos agressivos.'
      },
      {
        id: 'relacionamento-social',
        title: '3. Dinâmica de Relacionamento & Integração Social',
        isLocked: false,
        content: 'Nas interações corporativas, expressa-se com formalidade, clareza técnica e precisão documental. É o pilar que garante a confiabilidade operacional e o cumprimento de prazos em equipes, valorizando a previsibilidade, a pontualidade e o respeito estrito à cadeia de comando e conformidade institucional.'
      },
      {
        id: 'motivacao-subconsciente',
        title: '4. Gatilhos Subconscientes de Motivação & Drivers de Produtividade',
        isLocked: true,
        teaserText: 'Entenda como o sentimento de ordem, segurança estrutural e exatidão matemática atua como o principal catalisador do seu desempenho cognitivo continuado.'
      },
      {
        id: 'vulnerabilidades-autossabotagem',
        title: '5. Pontos de Vulnerabilidade Comportamental & Autossabotagem',
        isLocked: false,
        content: 'Sua vulnerabilidade predominante reside na extrema intolerância à ambiguidade intelectual ou a mudanças estruturais abruptas e desprovidas de documentação. Pode manifestar rigidez excessiva em processos burocráticos, o que tende a inibir a criatividade tática individual ou retardar a inovação em contextos que demandam respostas ágeis de mercado.'
      },
      {
        id: 'lideranca-natural',
        title: '6. Estilo de Liderança Natural & Modulação de Influência',
        isLocked: true,
        teaserText: 'Exponha seu modelo de liderança focado na conformidade, organização de fluxos e controle de qualidade rigoroso, revelando as estratégias ideais de gestão para o seu temperamento estável.'
      }
    ]
  },
  fallback: {
    profileId: 'fallback',
    profileName: 'Multidimensional',
    themeColor: '#4F46E5',
    bannerId: 'banner-fallback.png',
    summaryText: 'Apresenta um equilíbrio psicométrico harmonioso entre múltiplas dimensões, indicando notável adaptabilidade cognitiva e perfil multidisciplinar.',
    sections: [
      {
        id: 'estilo-cognitivo',
        title: '1. Estilo Cognitivo & Resiliência Intelectual',
        isLocked: false,
        content: 'Este perfil caracteriza-se por um equilíbrio psicométrico admirável entre múltiplas inteligências, conferindo ao indivíduo uma notável adaptabilidade cognitiva. Sua capacidade mental transita com flexibilidade entre o pensamento abstrato e a materialização prática de soluções, demonstrando versatilidade singular diante de problemas novos.'
      },
      {
        id: 'decisao-pressao',
        title: '2. Processamento Decisório sob Pressão e Estresse',
        isLocked: true,
        teaserText: 'Revele como sua mente híbrida orquestra decisões em cenários de alta pressão, balanceando a urgência pragmática com a profundidade reflexiva ideal para o equilíbrio tático.'
      },
      {
        id: 'relacionamento-social',
        title: '3. Dinâmica de Relacionamento & Integração Social',
        isLocked: false,
        content: 'Sua dinâmica de relacionamento baseia-se na mediação empática e na facilidade em transitar livremente entre diferentes linguagens departamentais. Atua frequentemente como o elo de conexão integrador que traduz visões puramente técnicas para equipes criativas ou comerciais com grande habilidade diplomática.'
      },
      {
        id: 'motivacao-subconsciente',
        title: '4. Gatilhos Subconscientes de Motivação & Drivers de Produtividade',
        isLocked: true,
        teaserText: 'Entenda como a busca por variedade intelectual e a recusa em ficar restrito a uma única rotina limitante governa sua autoimagem de competência e produtividade.'
      },
      {
        id: 'vulnerabilidades-autossabotagem',
        title: '5. Pontos de Vulnerabilidade Comportamental & Autossabotagem',
        isLocked: false,
        content: 'A principal desvantagem potencial deste perfil reside no risco de dispersão profissional crônica. Diante de múltiplos interesses concomitantes, pode sofrer de indecisão sobre qual direção focalizar seus esforços principais de consolidação técnica, gerando sentimentos de insatisfação se não houver um suporte direcionador claro.'
      },
      {
        id: 'lideranca-natural',
        title: '6. Estilo de Liderança Natural & Modulação de Influência',
        isLocked: true,
        teaserText: 'Analise seu estilo de liderança facilitadora, flexível e adaptativa, desvendando as melhores formas de inspirar cooperação transversal em projetos de alta complexidade funcional.'
      }
    ]
  }
};
