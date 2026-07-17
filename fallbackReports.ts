/**
 * fallbackReports.ts
 *
 * Pre-written, complete career reports — one per RIASEC dimension (R, I, A,
 * S, E, C) — used as an automatic fallback whenever the Gemini API call in
 * /api/generate-report fails (invalid/missing API key, quota exhausted,
 * transient outage, malformed response, etc).
 *
 * WHY THIS EXISTS: report generation depends on an external, third-party API
 * that can fail for reasons outside this app's control. Rather than showing
 * the user an error and leaving them without the report they paid for, the
 * server now falls back to one of these ready-made reports. They're built
 * from the same rich profile content already curated in profileDetails.ts
 * and sophisticatedInsights.ts, and are personalized with the user's actual
 * computed RIASEC scores and name — so even the fallback feels tailored,
 * not generic.
 *
 * This does NOT replace the AI-generated report — Gemini is still tried
 * first on every request. This is purely a safety net.
 */

import { RiasecDimension } from './types';
import type { CareerReport } from './types';
import { DETAILED_PROFILES } from './profileDetails';
import { SOPHISTICATED_INSIGHTS } from './sophisticatedInsights';
import { RIASEC_INFO } from './questions';

const DIMENSION_TO_INSIGHT_KEY: Record<RiasecDimension, string> = {
  R: 'realista',
  I: 'investigativo',
  A: 'artistico',
  S: 'social',
  E: 'empreendedor',
  C: 'convencional',
};

// Generic-but-realistic Angolan salary bands and demand levels per career
// slot position (1st career listed = usually the most technical/in-demand).
const SALARY_BANDS = ['250.000 Kz a 550.000 Kz', '200.000 Kz a 450.000 Kz', '180.000 Kz a 400.000 Kz', '150.000 Kz a 350.000 Kz', '130.000 Kz a 300.000 Kz'];
const DEMAND_LEVELS = ['Muito Alta', 'Alta', 'Alta', 'Média', 'Média'];

/**
 * Builds a complete CareerReport for a given dominant dimension, personalized
 * with the user's real computed scores (top 3, in order) and name.
 */
export function buildFallbackReport(
  topDimensions: Array<{ dimension: RiasecDimension; score: number }>,
  userName: string
): CareerReport {
  const primaryDim = topDimensions[0]?.dimension || 'I';
  const profile = DETAILED_PROFILES[primaryDim];
  const insight = SOPHISTICATED_INSIGHTS[DIMENSION_TO_INSIGHT_KEY[primaryDim]] || SOPHISTICATED_INSIGHTS.fallback;

  const dominantDimensions = topDimensions.slice(0, 3).map(({ dimension, score }) => ({
    dimension,
    name: RIASEC_INFO[dimension]?.name || dimension,
    score,
    description: DETAILED_PROFILES[dimension]?.longDescription.slice(0, 220) + '…',
  }));

  const primaryCareers = profile.careers.slice(0, 5).map((career, i) => ({
    title: career.title,
    description: career.description,
    salaryRange: SALARY_BANDS[i] || SALARY_BANDS[SALARY_BANDS.length - 1],
    demandLevel: DEMAND_LEVELS[i] || 'Média',
    academicPath: `Formação em ${career.field}: graduação ou curso técnico especializado, complementado por certificações práticas e portfólio de projetos reais.`,
    whyItMatches: `Esta carreira está diretamente alinhada com o seu perfil ${profile.name}: ${insight.characterization.slice(0, 180)}…`,
  }));

  const detailedRoadmap = [
    {
      step: 'Passo 1',
      title: 'Exploração e Estudo',
      description: `Aprofunde-se nos fundamentos das áreas de ${profile.careers[0]?.field || 'sua vocação'} e ${profile.careers[1]?.field || 'áreas relacionadas'}. Busque cursos introdutórios, conteúdo gratuito online e converse com profissionais que já atuam nessas áreas em Angola.`,
    },
    {
      step: 'Passo 2',
      title: 'Construção de Experiência Prática',
      description: `${insight.idealEnvironment} Procure estágios, projetos voluntários ou pequenos trabalhos freelance que te coloquem nesse tipo de ambiente o quanto antes — a prática vale mais do que a teoria isolada.`,
    },
    {
      step: 'Passo 3',
      title: 'Conexão com o Mercado',
      description: `Construa uma rede de contactos (networking) nos setores: ${insight.recommendedSectors.slice(0, 2).join(' e ')}. Participe de eventos, grupos profissionais e plataformas como LinkedIn para se conectar com oportunidades reais no mercado angolano.`,
    },
  ];

  const skillsToDevelop = insight.valuedCompetencies.length
    ? insight.valuedCompetencies
    : profile.strengths.slice(0, 4);

  const strengthsAndChallenges = {
    strengths: profile.strengths.slice(0, 3),
    challenges: profile.challenges.slice(0, 3),
  };

  const additionalAdvice = `${userName ? userName + ', ' : ''}${profile.growthAdvice} Lembre-se: o seu perfil ${profile.name} é uma força real no mercado angolano — ${insight.growthInsight}`;

  return {
    dominantDimensions,
    primaryCareers,
    detailedRoadmap,
    skillsToDevelop,
    strengthsAndChallenges,
    additionalAdvice,
  };
}
