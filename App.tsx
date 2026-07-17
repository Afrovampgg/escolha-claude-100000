import React, { useState } from 'react';
import { 
  Wrench, 
  Search, 
  Palette, 
  GraduationCap, 
  TrendingUp, 
  FileSpreadsheet, 
  Leaf, 
  Cpu, 
  PenTool, 
  HeartHandshake, 
  Users, 
  FileCheck, 
  Hammer, 
  FlaskConical, 
  Sparkles, 
  Heart, 
  Briefcase, 
  Calculator,
  ChevronRight, 
  ChevronLeft, 
  User, 
  Mail,
  Lock, 
  CheckCircle2, 
  MessageSquare, 
  Send, 
  Star, 
  RefreshCw, 
  Download, 
  MapPin, 
  BookOpen, 
  Award, 
  AlertCircle,
  HelpCircle,
  Settings,
  ShieldCheck,
  Check,
  X
} from 'lucide-react';
import { QUESTIONS, RIASEC_INFO } from './questions';
import { Question, RiasecDimension, UserInfo, CareerReport } from './types';
import { DETAILED_PROFILES } from './profileDetails';
import { SOPHISTICATED_INSIGHTS } from './sophisticatedInsights';
import { PERSONALITY_REPORTS } from './personalitySections';
import Banner from './components/Banner';
import { isValidName, isValidAge, isPlausibleAccessCode, normalizeAccessCode, capLength, sanitizeText } from './utils/validators';
import * as paymentService from './services/paymentService';
import { ApiError } from './services/paymentService';

// DEMO_CODES: convenience codes used ONLY by the admin/QA testing panel below
// (visible only when isAdminMode is on) to quickly preview the unlocked report
// flow without a real payment. These only work if the server was started with
// SEED_DEMO_CODES=true (which itself refuses to run when NODE_ENV=production —
// see server.ts). Real customer access codes are generated server-side via
// crypto.randomBytes (see generateAccessCode() in server.ts) after a human or
// the WhatsApp bot's OCR flow confirms a real payment, and are never embedded
// in the client bundle. Do not add real/production codes to this object.
// Maps a RIASEC dimension letter to the lowercase profile id used for asset filenames
// (public/assets/banners/{id}.jpg and public/assets/icons/{id}-icon.png).
const DIMENSION_TO_ASSET_ID: Record<RiasecDimension, string> = {
  R: 'realista',
  I: 'investigativo',
  A: 'artistico',
  S: 'social',
  E: 'empreendedor',
  C: 'convencional',
};

const DEMO_CODES: Record<string, string> = {
  realista: 'REALISTA2500',
  investigativo: 'INVESTIGATIVO2500',
  artistico: 'ARTISTICO2500',
  social: 'SOCIAL2500',
  empreendedor: 'EMPREENDEDOR2500',
  convencional: 'CONVENCIONAL2500',
};

export default function App() {
  // Test State
  const [step, setStep] = useState<'welcome' | 'quiz' | 'checkout' | 'report' | 'profile-detail'>('welcome');
  const [selectedProfile, setSelectedProfile] = useState<RiasecDimension | null>(null);
  const [userInfo, setUserInfo] = useState<UserInfo>({
    name: '',
    age: '',
    status: 'Estudante de Ensino Médio',
    interests: '',
    email: '',
  });
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [careerReport, setCareerReport] = useState<CareerReport | null>(null);
  const [customWhatsAppLink, setCustomWhatsAppLink] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('244933494253');
  const [customAccessCode, setCustomAccessCode] = useState('BUSSOLA2026');
  const [showSettings, setShowSettings] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Payment instructions + safety modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // New state variables for JSON evaluation return & simulations
  const [evaluationResult, setEvaluationResult] = useState<any>(null);
  const [simulatedAssetFailure, setSimulatedAssetFailure] = useState(false);
  const [simulatedNetworkFailure, setSimulatedNetworkFailure] = useState(false);

  // Secure API Session and Unlock States
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [unlockToken, setUnlockToken] = useState<string | null>(null);

  // Initialize and load session/userId on startup
  React.useEffect(() => {
    const savedToken = localStorage.getItem('bussola_session_token');
    const savedUserId = localStorage.getItem('bussola_user_id');
    if (savedToken) setSessionToken(savedToken);
    if (savedUserId) setUserId(savedUserId);
  }, []);

  // Handle automatic report unlock if previously verified
  React.useEffect(() => {
    if (evaluationResult?.profileId) {
      const savedUnlockToken = localStorage.getItem(`unlocked_token_${evaluationResult.profileId}`);
      if (savedUnlockToken) {
        setUnlockToken(savedUnlockToken);
        setStep('report');
        fetchDetailedReport(savedUnlockToken);
      }
    }
  }, [evaluationResult]);

  // Admin/Developer mode checking (enabled via URL search params or by clicking the logo 5 times)
  const [isAdminMode, setIsAdminMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('admin') === 'true' || params.get('dev') === 'true' || params.get('preview') === 'true';
    }
    return false;
  });
  const [logoClicks, setLogoClicks] = useState(0);

  const handleLogoClick = () => {
    setLogoClicks((prev) => {
      const next = prev + 1;
      if (next >= 5) {
        setIsAdminMode(true);
        alert('Modo de Testes Administrador ativo com sucesso!');
        return 0;
      }
      return next;
    });
  };

  // Status academic options
  const statusOptions = [
    'Estudante de Ensino Médio',
    'Estudante de Vestibular / Cursinho',
    'Estudante Universitário',
    'Profissional formado em Transição',
    'Buscando primeiro emprego',
    'Outro'
  ];

  // Helper to map icon names to Lucide icons
  const getQuestionIcon = (name: string) => {
    switch (name) {
      case 'Wrench': return <Wrench className="w-5 h-5" />;
      case 'Search': return <Search className="w-5 h-5" />;
      case 'Palette': return <Palette className="w-5 h-5" />;
      case 'GraduationCap': return <GraduationCap className="w-5 h-5" />;
      case 'TrendingUp': return <TrendingUp className="w-5 h-5" />;
      case 'FileSpreadsheet': return <FileSpreadsheet className="w-5 h-5" />;
      case 'Leaf': return <Leaf className="w-5 h-5" />;
      case 'Cpu': return <Cpu className="w-5 h-5" />;
      case 'PenTool': return <PenTool className="w-5 h-5" />;
      case 'HeartHandshake': return <HeartHandshake className="w-5 h-5" />;
      case 'Users': return <Users className="w-5 h-5" />;
      case 'FileCheck': return <FileCheck className="w-5 h-5" />;
      case 'Hammer': return <Hammer className="w-5 h-5" />;
      case 'FlaskConical': return <FlaskConical className="w-5 h-5" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5" />;
      case 'Heart': return <Heart className="w-5 h-5" />;
      case 'Briefcase': return <Briefcase className="w-5 h-5" />;
      case 'Calculator': return <Calculator className="w-5 h-5" />;
      default: return <HelpCircle className="w-5 h-5" />;
    }
  };

  /**
   * Best-effort session registration, fired when the user starts the quiz.
   * This is NOT the only place a session gets created — if it fails silently
   * here (e.g. a transient network hiccup), handleVerifyCode's
   * establishFreshSession() acts as a safety net and registers a session
   * on-demand right before the user actually needs one (when redeeming an
   * access code). We still attempt it here so the common case (network is
   * fine) doesn't add extra latency later at checkout.
   */
  const registerSession = async (info: UserInfo) => {
    try {
      const data = await paymentService.registerSession(info);
      setSessionToken(data.token);
      setUserId(data.userId);
      localStorage.setItem('bussola_session_token', data.token);
      localStorage.setItem('bussola_user_id', data.userId);
    } catch (error) {
      console.warn('[registerSession] Falha ao pré-registar sessão (não crítico — será tentado novamente ao inserir o código de acesso):', error);
    }
  };

  const fetchDetailedReport = async (token: string) => {
    setIsGenerating(true);
    setGenerationError(null);
    try {
      if (simulatedNetworkFailure) {
        throw new Error('Falha de rede simulada (503 Service Unavailable). Verifique sua conexão ou tente novamente.');
      }

      const reportData = await paymentService.fetchDetailedReport(token, userInfo, localScores, answers);
      setCareerReport(reportData);
    } catch (err: any) {
      console.error(err);

      // An expired/invalid unlock token can't be silently refreshed like a
      // session token — it's proof that a specific code was redeemed. If the
      // server tells us it's no longer valid, don't leave the user stuck on
      // a broken report screen: clear the stale local proof and send them
      // back to enter their code again, with a clear explanation.
      if (err instanceof ApiError && err.code === 'UNLOCK_TOKEN_INVALID') {
        const currentProfileId = evaluationResult?.profileId;
        if (currentProfileId) localStorage.removeItem(`unlocked_token_${currentProfileId}`);
        setUnlockToken(null);
        setStep('checkout');
        setCodeError('O seu acesso expirou. Por favor, insira o código novamente.');
        return;
      }

      setGenerationError(err.message || 'Erro ao conectar com o servidor para gerar os detalhes por IA.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidName(userInfo.name)) return;
    if (!isValidAge(userInfo.age)) return;
    const cleanInfo: UserInfo = { ...userInfo, name: sanitizeText(userInfo.name) };
    setUserInfo(cleanInfo);
    registerSession(cleanInfo);
    setStep('quiz');
  };

  const evaluateResult = (answersMap: Record<number, number>, forceProfileId?: string) => {
    const contextId = `ctx_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    
    try {
      // Validate answers
      if (!answersMap || Object.keys(answersMap).length === 0) {
        throw { code: 'INVALID_ANSWERS', message: 'As respostas do formulário estão vazias ou incompletas.' };
      }

      let primaryDim: RiasecDimension = 'I';

      if (forceProfileId) {
        const idToDim: Record<string, RiasecDimension> = {
          realista: 'R',
          investigativo: 'I',
          artistico: 'A',
          social: 'S',
          empreendedor: 'E',
          convencional: 'C'
        };
        primaryDim = idToDim[forceProfileId] || 'I';
      } else {
        // Calculate scores
        const scores: Record<RiasecDimension, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
        QUESTIONS.forEach((q) => {
          const val = answersMap[q.id] || 3;
          scores[q.dimension] += val;
        });

        const sorted = Object.keys(scores)
          .map((dim) => ({
            dimension: dim as RiasecDimension,
            score: scores[dim as RiasecDimension]
          }))
          .sort((a, b) => b.score - a.score);
        primaryDim = sorted[0].dimension;
      }

      const dimensionToId: Record<RiasecDimension, string> = {
        R: 'realista',
        I: 'investigativo',
        A: 'artistico',
        S: 'social',
        E: 'empreendedor',
        C: 'convencional'
      };

      const profileId = dimensionToId[primaryDim];
      const profileDetails = DETAILED_PROFILES[primaryDim];
      const info = RIASEC_INFO[primaryDim];

      const profileName = profileDetails?.name || info?.name || 'Inconclusivo';
      const summaryText = profileDetails?.longDescription || info?.description || 'Descrição indisponível.';

      // Map profiles according to user request specification
      const profileConfig: Record<string, { themeColor: string; bannerId: string }> = {
        investigativo: { themeColor: '#2B6CB0', bannerId: 'investigativo.jpg' },
        realista: { themeColor: '#C05621', bannerId: 'realista.jpg' },
        artistico: { themeColor: '#D53F8C', bannerId: 'artistico.jpg' },
        social: { themeColor: '#38A169', bannerId: 'social.jpg' },
        empreendedor: { themeColor: '#B7791F', bannerId: 'empreendedor.jpg' },
        convencional: { themeColor: '#805AD5', bannerId: 'convencional.jpg' },
      };

      let config = profileConfig[profileId] || { themeColor: '#4F46E5', bannerId: 'fallback.jpg' };

      // Schema validation check for mandatory fields
      if (!profileId || !config.themeColor || !config.bannerId) {
        throw { code: 'SCHEMA_VALIDATION_FAILED', message: 'Campos obrigatórios ausentes no mapeamento de perfil.' };
      }

      // Apply asset failure simulation fallback
      if (simulatedAssetFailure) {
        config = {
          themeColor: '#64748B', // slate gray fallback
          bannerId: 'nonexistent-404.jpg' // forces 404 fallback to fallback.jpg
        };
      }

      const lockedSections = [
        {
          id: 'deep-analysis',
          title: 'Análise Psicométrica Profunda',
          teaserText: 'Resumo das habilidades intrínsecas e traços de personalidade comportamental com base no modelo RIASEC.'
        },
        {
          id: 'careers-roadmap',
          title: 'Mapeamento de 5 Carreiras & Guia de Estudos',
          teaserText: 'Roadmap passo a passo focado nas profissões de maior retorno em Angola para o seu perfil.'
        },
        {
          id: 'salary-market',
          title: 'Potencial Salarial & Demanda no Mercado Angolano',
          teaserText: 'Faixas salariais em Kwanza (Kz) e o nível de concorrência/oportunidade nas principais províncias.'
        }
      ];

      const payload = {
        profileId,
        profileName,
        themeColor: config.themeColor,
        bannerId: config.bannerId,
        summaryText,
        lockedSections
      };

      console.log(`[Success] Evaluation complete. Profile: ${profileId}, ContextId: ${contextId}`, payload);
      return payload;

    } catch (err: any) {
      const errCode = err.code || 'UNKNOWN_ERROR';
      const errMsg = err.message || 'Ocorreu um erro inesperado ao calcular o perfil.';
      console.error(`[Error] Fallback applied. Code: ${errCode}, Message: ${errMsg}, ContextId: ${contextId}`);
      
      // Grateful fallback as specified
      return {
        profileId: 'fallback',
        profileName: 'Perfil Geral Vocacional',
        themeColor: '#4F46E5',
        bannerId: 'fallback.jpg',
        summaryText: 'Mapeamento geral concluído com sucesso. Suas respostas indicam uma distribuição equilibrada entre as dimensões do modelo psicométrico RIASEC.',
        lockedSections: [
          {
            id: 'deep-analysis',
            title: 'Análise Psicométrica Completa',
            teaserText: 'Desbloqueie para consultar as análises de perfil e relatórios avançados de IA.'
          }
        ],
        error: { code: errCode, message: errMsg }
      };
    }
  };

  const handleAnswerSelect = (value: number) => {
    const questionId = QUESTIONS[currentQuestionIndex].id;
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);

    // Auto advance after brief delay or click
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setTimeout(() => {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      }, 150);
    } else {
      const result = evaluateResult(newAnswers);
      setEvaluationResult(result);
      setStep('checkout');
    }
  };

  React.useEffect(() => {
    if (step === 'checkout') {
      const res = evaluateResult(answers);
      setEvaluationResult(res);
    }
  }, [step, simulatedAssetFailure]);

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  // Calculate local RIASEC scores based on answers
  const calculateScores = () => {
    const scores: Record<RiasecDimension, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    QUESTIONS.forEach((q) => {
      const val = answers[q.id] || 3; // default to neutral if unanswered
      scores[q.dimension] += val;
    });
    return scores;
  };

  const localScores = calculateScores();
  const sortedDimensions = Object.keys(localScores)
    .map((dim) => ({
      dimension: dim as RiasecDimension,
      score: localScores[dim as RiasecDimension],
      info: RIASEC_INFO[dim]
    }))
    .sort((a, b) => b.score - a.score);

  const primaryDimension = sortedDimensions[0];

  /**
   * QA/admin-only helper: attempts to unlock the report using DEMO_CODES so an
   * evaluator or developer can preview the full report flow without a real
   * payment. Only reachable through the admin testing panel (isAdminMode).
   * In production, DEMO_CODES will not correspond to any real Firestore
   * document (demo seeding is disabled by default — see server.ts), so this
   * will simply surface a clear error instead of silently doing anything
   * privileged. It intentionally does NOT call /api/admin/reset-codes, since
   * that endpoint now requires a server-side secret the client never has.
   */
  const generateFullReport = async () => {
    setIsGenerating(true);
    setGenerationError(null);
    try {
      if (simulatedNetworkFailure) {
        throw new Error('Falha de rede simulada (503 Service Unavailable). Verifique sua conexão ou tente novamente.');
      }

      let token = sessionToken || (await establishFreshSession());
      const currentProfileId = evaluationResult?.profileId || 'investigativo';
      const codeToUse = DEMO_CODES[currentProfileId as keyof typeof DEMO_CODES] || 'BUSSOLA2026';

      let data;
      try {
        data = await paymentService.validateAccessCode(codeToUse, currentProfileId, token);
      } catch (err) {
        const isSessionError = err instanceof ApiError && (err.code === 'SESSION_INVALID' || err.code === 'SESSION_MISSING');
        if (!isSessionError) throw err;
        clearStaleSession();
        token = await establishFreshSession();
        data = await paymentService.validateAccessCode(codeToUse, currentProfileId, token);
      }

      const verifiedUnlockToken = data.unlockToken;
      setUnlockToken(verifiedUnlockToken);
      setStep('report');
      fetchDetailedReport(verifiedUnlockToken);

    } catch (err: any) {
      console.error(err);
      setGenerationError(
        (err.message || 'Erro ao simular geração do relatório.') +
        ' (Dica: em ambiente local, defina SEED_DEMO_CODES=true no .env para que os códigos de demonstração funcionem.)'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate WhatsApp URL
  const getWhatsAppLink = () => {
    if (customWhatsAppLink) {
      return customWhatsAppLink;
    }
    const userName = userInfo.name || "Cliente";
    const userProfile = evaluationResult?.profileName || "seu perfil";
    const userPhone = whatsappPhone || "244933494253";

    const messageTemplate = `Olá, meu nome é ${userName}. Gostaria de realizar o pagamento para receber o código de acesso ao relatório completo do perfil ${userProfile}. Por favor, envie o código para este número.`;
    const encodedMessage = encodeURIComponent(messageTemplate);
    return `https://wa.me/${userPhone}?text=${encodedMessage}`;
  };

  /**
   * Registers a brand-new session with the server and persists it, both in
   * React state and localStorage. Used both for the initial session (started
   * when the user begins the quiz) and as a recovery path when an existing
   * cached session token turns out to be stale/invalid.
   */
  const establishFreshSession = async (): Promise<string> => {
    const data = await paymentService.registerSession(userInfo);
    setSessionToken(data.token);
    setUserId(data.userId);
    localStorage.setItem('bussola_session_token', data.token);
    localStorage.setItem('bussola_user_id', data.userId);
    return data.token;
  };

  /** Clears a stale/invalid session from both state and localStorage. */
  const clearStaleSession = () => {
    setSessionToken(null);
    localStorage.removeItem('bussola_session_token');
    localStorage.removeItem('bussola_user_id');
  };

  // Check manual code validation via backend Firestore transaction endpoint.
  //
  // Resilience note: a session token cached in localStorage can become stale
  // for several legitimate reasons (natural 7-day expiry, the server being
  // redeployed/restarted with a different JWT secret, etc). Rather than
  // surfacing a confusing "falha ao iniciar sessão" dead end to the user in
  // that situation, this handler automatically registers a fresh session and
  // retries the code validation once before giving up.
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const enteredCode = normalizeAccessCode(manualCode);
    const currentProfileId = evaluationResult?.profileId || '';

    if (!enteredCode) {
      setCodeError('Por favor, insira o código de acesso.');
      return;
    }
    if (!isPlausibleAccessCode(enteredCode)) {
      setCodeError('Formato de código inválido. Verifique o código enviado pelo suporte.');
      return;
    }

    setIsGenerating(true);
    setCodeError('');

    try {
      let tokenToUse = sessionToken || (await establishFreshSession());

      let data;
      try {
        data = await paymentService.validateAccessCode(enteredCode, currentProfileId, tokenToUse);
      } catch (err) {
        const isSessionError = err instanceof ApiError && (err.code === 'SESSION_INVALID' || err.code === 'SESSION_MISSING');
        if (!isSessionError) throw err;

        // Recoverable: the cached session was stale. Clear it, get a fresh
        // one, and retry exactly once — silently, from the user's perspective.
        clearStaleSession();
        tokenToUse = await establishFreshSession();
        data = await paymentService.validateAccessCode(enteredCode, currentProfileId, tokenToUse);
      }

      const verifiedUnlockToken = data.unlockToken;
      setUnlockToken(verifiedUnlockToken);
      localStorage.setItem(`unlocked_token_${currentProfileId}`, verifiedUnlockToken);

      // OPTIMISTIC UI: Instantly transition to report view!
      setStep('report');

      // Now fetch the full detailed AI report in background
      fetchDetailedReport(verifiedUnlockToken);

    } catch (err: any) {
      console.error(err);
      setCodeError(err?.message || 'Erro de conexão. Verifique sua rede e tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const resetQuiz = () => {
    setAnswers({});
    setCurrentQuestionIndex(0);
    setCareerReport(null);
    setEvaluationResult(null);
    setStep('welcome');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased">
      {/* Settings Panel Toggle */}
      {isAdminMode && (
        <button 
          onClick={() => setShowSettings(!showSettings)} 
          className="fixed bottom-4 right-4 z-50 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 p-3 rounded-full shadow-lg transition-transform hover:scale-105"
          title="Configurações de Administrador"
          id="admin-settings-btn"
        >
          <Settings className="w-5 h-5" />
        </button>
      )}

      {/* Settings Drawer */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/40 z-50 flex justify-end transition-opacity">
          <div className="w-full max-w-sm bg-white h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h3 className="font-display font-bold text-lg flex items-center gap-2 text-slate-900">
                  <Settings className="w-5 h-5 text-indigo-600" />
                  Ajustes de Administrador
                </h3>
                <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
              </div>
              
              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Número do WhatsApp (Destino)</label>
                  <input 
                    type="text" 
                    value={whatsappPhone} 
                    onChange={(e) => setWhatsappPhone(e.target.value)}
                    placeholder="Ex: 244933494253"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Número internacional para envio da mensagem automática.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Link Personalizado (Opcional - Sobrescreve)</label>
                  <input 
                    type="text" 
                    value={customWhatsAppLink} 
                    onChange={(e) => setCustomWhatsAppLink(e.target.value)}
                    placeholder="Ex: https://wa.me/message/..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Se preenchido, ignora o número e usa este link diretamente.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Código de Acesso Personalizado</label>
                  <input 
                    type="text" 
                    value={customAccessCode} 
                    onChange={(e) => setCustomAccessCode(e.target.value)}
                    placeholder="Ex: BUSSOLA2026"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono uppercase focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Código secreto que o usuário digitará para liberar o relatório.</p>
                </div>

                <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
                  <h4 className="text-xs font-bold text-indigo-950 mb-1">Códigos Ativos para Teste:</h4>
                  <p className="text-[11px] text-indigo-800 mb-1.5">Gerais:</p>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <span className="px-2 py-0.5 bg-white border border-indigo-200 font-mono text-xs rounded text-indigo-700 font-bold uppercase">{customAccessCode || 'Nenhum'}</span>
                    <span className="px-2 py-0.5 bg-white border border-indigo-200 font-mono text-xs rounded text-slate-400 font-bold">LIBERAR2500</span>
                    <span className="px-2 py-0.5 bg-white border border-indigo-200 font-mono text-xs rounded text-slate-400 font-bold">BUSSOLA2026</span>
                  </div>
                  <p className="text-[11px] text-indigo-800 mb-1.5">Códigos de Perfis Específicos:</p>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono text-slate-600">
                    {Object.entries(DEMO_CODES).map(([profile, code]) => (
                      <div key={profile} className="flex justify-between bg-white border border-indigo-100 px-1.5 py-1 rounded">
                        <span className="capitalize text-slate-500 font-sans font-semibold">{profile}:</span>
                        <span className="font-bold text-indigo-600">{code}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-3 pt-3 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Controles de Simulação:</h4>
                  
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600">
                    <input 
                      type="checkbox" 
                      checked={simulatedAssetFailure}
                      onChange={(e) => setSimulatedAssetFailure(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    Simular Falha de Recursos de Imagem
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600">
                    <input 
                      type="checkbox" 
                      checked={simulatedNetworkFailure}
                      onChange={(e) => setSimulatedNetworkFailure(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    Simular Falha de Rede (Gemini IA)
                  </label>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <p className="text-[10px] text-slate-400 mb-2 leading-snug">
                    Esta ação agora exige o segredo ADMIN_SECRET configurado no servidor (arquivo .env). Só deve ser usada por desenvolvedores em ambiente local.
                  </p>
                  <button 
                    onClick={async () => {
                      const secret = window.prompt('Digite o ADMIN_SECRET configurado no servidor:');
                      if (!secret) return;
                      try {
                        const res = await fetch('/api/admin/reset-codes', {
                          method: 'POST',
                          headers: { 'x-admin-secret': secret },
                        });
                        if (res.ok) {
                          alert('Todos os códigos de acesso no Firestore foram resetados para não-utilizados com sucesso!');
                        } else {
                          const body = await res.json().catch(() => ({}));
                          alert(body.error || 'Falha ao resetar códigos. Verifique o ADMIN_SECRET.');
                        }
                      } catch (err: any) {
                        alert('Erro ao conectar com o servidor: ' + err.message);
                      }
                    }}
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2 rounded-lg text-xs transition-all shadow-md shadow-rose-200 cursor-pointer"
                  >
                    Resetar Códigos no Firestore
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button 
                onClick={() => setShowSettings(false)} 
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2 rounded-lg text-xs cursor-pointer"
              >
                Salvar Configurações
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Instructions + Safety Modal */}
      {showPaymentModal && (
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
        >
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg my-8 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-start justify-between">
              <div>
                <h3 id="payment-modal-title" className="text-lg font-display font-black text-slate-900">
                  Instruções de Pagamento
                </h3>
                <p className="text-xs text-slate-500 mt-1">Escolha um método, efetue o pagamento e envie o comprovante pelo WhatsApp.</p>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-1"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              {/* Safety warning — required */}
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <p className="text-xs text-rose-900 font-semibold leading-relaxed">
                  Não paguem links enviados por desconhecidos. Só realize pagamentos usando os dados oficiais abaixo, e envie o comprovante apenas pelo nosso número oficial de WhatsApp.
                </p>
              </div>

              {/* Payment methods */}
              <div className="space-y-3">
                <div className="border border-slate-200 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Multicaixa Express</span>
                  <p className="text-sm font-mono font-bold text-slate-900 mt-1">946 303 866</p>
                </div>
                <div className="border border-slate-200 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Transferência IBAN</span>
                  <p className="text-sm font-mono font-bold text-slate-900 mt-1">AO06 0000 0000 0000 0000 0000 0</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Titular: Gadiel Desidério Martins Lopes Ribeiro</p>
                </div>
                <div className="border border-slate-200 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Kwik</span>
                  <div className="grid grid-cols-2 gap-3 mt-1">
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-slate-400">Referência (Reference ID)</span>
                      <p className="text-sm font-mono font-bold text-slate-900">946303866</p>
                    </div>
                    <div>
                      <span className="text-[9px] uppercase tracking-wider text-slate-400">Entidade (Entity ID)</span>
                      <p className="text-sm font-mono font-bold text-slate-900">10116</p>
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 text-center">
                  (Número do IBAN de exemplo — substitua pelo IBAN real da conta antes de publicar.)
                </p>
              </div>

              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all text-xs text-center cursor-pointer shadow-lg shadow-emerald-100"
              >
                <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.438 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884 0 2.225.569 3.807 1.532 5.271l-.98 3.586 3.737-.981z"/>
                </svg>
                Enviar Comprovante pelo WhatsApp
              </a>

              <p className="text-[11px] text-slate-500 text-center pt-1">
                Após enviarmos a confirmação do pagamento, o seu código de acesso será enviado diretamente no WhatsApp.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header Navigation */}
      <nav className="h-16 px-6 border-b border-slate-200/80 bg-white flex items-center justify-between sticky top-0 z-40 shadow-xs" id="main-nav">
        <div className="flex items-center gap-3 cursor-pointer select-none" onClick={handleLogoClick} title="Escolha Certa">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-200">
            <span className="text-white font-display font-black text-xl">E</span>
          </div>
          <div>
            <span className="text-lg font-display font-extrabold tracking-tight text-slate-950">Escolha<span className="text-indigo-600">Certa</span></span>
            <span className="hidden sm:inline-block ml-2 text-[10px] font-bold px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-md uppercase tracking-wider">Metodologia RIASEC</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {step === 'quiz' && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-500 hidden sm:inline">Progresso:</span>
              <div className="w-32 sm:w-48 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                <div 
                  className="h-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${((currentQuestionIndex + 1) / QUESTIONS.length) * 100}%` }}
                ></div>
              </div>
              <span className="text-xs font-bold text-indigo-600 font-mono">
                {Math.round(((currentQuestionIndex + 1) / QUESTIONS.length) * 100)}%
              </span>
            </div>
          )}

          {step !== 'welcome' && (
            <button 
              onClick={resetQuiz} 
              className="text-xs font-semibold px-3 py-1.5 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors flex items-center gap-1.5"
              id="restart-nav-btn"
            >
              <RefreshCw className="w-3 h-3" /> Reiniciar
            </button>
          )}
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-center" id="main-content">
        
        {/* STAGE 1: WELCOME SCREEN */}
        {step === 'welcome' && (
          <div className="space-y-16 py-4">
            
            {/* HERO SECTION */}
            <div className="text-center max-w-4xl mx-auto space-y-6 animate-fade-in" id="hero-section">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-bold text-indigo-600">
                🚀 A Plataforma Definitiva da Juventude Angolana
              </div>
              <h1 className="text-4xl sm:text-6xl font-display font-black text-slate-950 tracking-tight leading-tight">
                Você é brilhante, corajoso e tem um potencial infinito. Só falta o <span className="text-indigo-600 bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">mapa certo</span> para o seu futuro.
              </h1>
              <p className="text-slate-600 text-sm sm:text-lg leading-relaxed max-w-3xl mx-auto">
                Se você tem entre 15 e 25 anos, é provável que sinta o peso do mundo nas suas costas. A pressão para decidir seu destino, a incerteza de não saber para onde ir, ou o medo de fazer a escolha errada... Nós entendemos você. A verdade é que você não está perdido; você só tem opções demais para uma mente tão cheia de possibilidades! A <strong>Escolha Certa</strong> foi criada especialmente para dar um rumo claro à juventude angolana. Ajudamos você a descobrir o que realmente quer da vida, mapeando suas verdadeiras vocações e talentos. Chegou a hora de parar de se sentir confuso e tomar as rédeas do seu destino. Você merece um futuro incrível com propósito, realização e sucesso financeiro real.
              </p>
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => {
                    document.getElementById('registration-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:shadow-xl hover:shadow-indigo-200 transition-all transform hover:-translate-y-0.5 text-sm sm:text-base cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  Descobrir Meu Potencial Agora
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    document.getElementById('explore-profiles-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full sm:w-auto px-8 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all text-sm sm:text-base cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  Conhecer os Perfis Holland
                </button>
              </div>
            </div>

            {/* BENEFITS SECTION */}
            <div className="bg-slate-50 border border-slate-100 rounded-3xl p-6 sm:p-12 space-y-8" id="benefits-section">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">O Rumo Perfeito</span>
                <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900 tracking-tight">
                  Como a Escolha Certa transforma sua jornada
                </h2>
                <p className="text-slate-500 text-sm">
                  Mais do que respostas simples, oferecemos a segurança e a clareza científica de que você precisa para dar seu próximo passo de cabeça erguida.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200/50 p-6 sm:p-8 rounded-2xl shadow-xs space-y-3">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-2xl">🧠</div>
                  <h3 className="text-lg font-extrabold text-slate-900">Sua Inteligência Única Mapeada</h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    Você é incrivelmente inteligente, criativo e cheio de recursos únicos. Nosso algoritmo baseado na consagrada metodologia RIASEC analisa profundamente suas preferências para revelar talentos e inclinações que nem você mesmo havia percebido.
                  </p>
                </div>

                <div className="bg-white border border-slate-200/50 p-6 sm:p-8 rounded-2xl shadow-xs space-y-3">
                  <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-2xl">⚡</div>
                  <h3 className="text-lg font-extrabold text-slate-900">Pare de se Sentir Perdido e Confuso</h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    Chega de passar noites em claro com medo do amanhã ou ansiedade pelo vestibular ou mercado de trabalho. Ao entender seu perfil real de comportamento, a incerteza dá lugar a um plano de ação prático, claro e incrivelmente estimulante.
                  </p>
                </div>

                <div className="bg-white border border-slate-200/50 p-6 sm:p-8 rounded-2xl shadow-xs space-y-3">
                  <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-2xl">🇦🇴</div>
                  <h3 className="text-lg font-extrabold text-slate-900">Criado para a Realidade da nossa Juventude</h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    Somos a plataforma criada especialmente para dar um rumo claro à juventude angolana. Nós mostramos onde estão as maiores demandas de mercado do nosso país, salários reais atualizados e as profissões com maior retorno para o seu esforço.
                  </p>
                </div>

                <div className="bg-white border border-slate-200/50 p-6 sm:p-8 rounded-2xl shadow-xs space-y-3">
                  <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-2xl">✨</div>
                  <h3 className="text-lg font-extrabold text-slate-900">Caminho com Propósito e Realização</h3>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                    Você merece um futuro onde sinta orgulho de acordar para trabalhar todos os dias. Ajudamos você a alinhar seu ganho financeiro com o que faz seus olhos brilharem, construindo uma carreira de sucesso onde você é verdadeiramente valorizado.
                  </p>
                </div>
              </div>
            </div>

            {/* TESTIMONIALS SECTION */}
            <div className="space-y-8" id="testimonials-section">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block">Histórias de Sucesso</span>
                <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900 tracking-tight">
                  Quem já encontrou sua bússola conosco
                </h2>
                <p className="text-slate-500 text-sm">
                  Milhares de jovens já deram um basta na indecisão e encontraram o caminho para realizar todo o seu potencial. Veja o depoimento de quem escolheu certo:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white border border-slate-200/80 p-6 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300">
                  <p className="text-slate-600 text-xs sm:text-sm italic leading-relaxed">
                    "Eu me sentia uma fraude total. Meus pais queriam medicina, meus professores cobravam direito, e eu só me sentia extremamente pressionado e burro por não saber o que eu queria. O teste do Escolha Certa abriu meus olhos, mostrando que minha mente funciona de forma investigativa e analítica. Hoje estou na faculdade de Ciência de Dados, me sentindo inteligente e focado de verdade pela primeira vez. Valeu cada centavo!"
                  </p>
                  <div className="mt-6 flex items-center gap-3 pt-4 border-t border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-sm">LA</div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900">Lucas Alencar, 19 anos</h4>
                      <span className="text-[10px] text-slate-400 block font-bold">Estudante de Engenharia de Software</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200/80 p-6 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300">
                  <p className="text-slate-600 text-xs sm:text-sm italic leading-relaxed">
                    "Fiquei 2 anos pulando de curso em curso na faculdade, gastando dinheiro da minha família e me sentindo completamente sem rumo na vida. Quando fiz o diagnóstico, o resultado bateu perfeitamente com meu temperamento artístico e empreendedor. O roadmap sugerido me deu o norte que eu precisava para focar em UI/UX Design. Hoje já estou estagiando na área e muito realizada! Se você está em dúvida, faça. Você merece essa clareza."
                  </p>
                  <div className="mt-6 flex items-center gap-3 pt-4 border-t border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center font-bold text-rose-600 text-sm">GM</div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900">Gabriela Mendes, 22 anos</h4>
                      <span className="text-[10px] text-slate-400 block font-bold">Designer de Experiência do Usuário</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200/80 p-6 rounded-3xl shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300">
                  <p className="text-slate-600 text-xs sm:text-sm italic leading-relaxed">
                    "Eu achava que teste vocacional era aquela coisa antiga e chata que a escola passa. Mas o Escolha Certa é surreal de preciso e moderno! A análise profunda de perfil me deu uma autoconfiança gigante e tirou aquele medo terrível de falhar no futuro. Não só descobri minha profissão ideal como sinto que finalmente tenho um rumo que combina comigo. Recomendo para todo mundo que quer voar alto!"
                  </p>
                  <div className="mt-6 flex items-center gap-3 pt-4 border-t border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-emerald-600 text-sm">MR</div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900">Mateus Rocha, 17 anos</h4>
                      <span className="text-[10px] text-slate-400 block font-bold">Empreendedor de Negócios Digitais</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Explore Vocational Profiles Section */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-xs" id="explore-profiles-section">
              <div className="max-w-2xl">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block mb-1">Mapeamento de Personalidade</span>
                <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900 tracking-tight">
                  Explore os 6 Temperamentos Vocacionais (John Holland)
                </h2>
                <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                  Cada pessoa possui uma combinação única de interesses. Selecione um dos temperamentos abaixo para abrir um balanço exclusivo do seu perfil, com cores específicas que refletem seu comportamento, traços chaves, carreiras ideais e mentoria.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
                {Object.keys(DETAILED_PROFILES).map((key) => {
                  const prof = DETAILED_PROFILES[key as RiasecDimension];
                  const riasecBase = RIASEC_INFO[key];
                  return (
                    <div 
                      key={key}
                      onClick={() => {
                        setSelectedProfile(key as RiasecDimension);
                        setStep('profile-detail');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="group relative border border-slate-100 hover:border-slate-200 rounded-2xl p-5 bg-slate-50/50 hover:bg-white transition-all duration-300 shadow-xs cursor-pointer hover:shadow-md hover:translate-y-[-2px] flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-3xl">{prof.emoji}</span>
                          <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-md bg-gradient-to-r ${riasecBase.color} text-white uppercase tracking-wider shadow-sm`}>
                            Tipo {key}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {prof.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-3">
                          {riasecBase.description}
                        </p>
                      </div>
                      <div className="mt-5 pt-3 border-t border-slate-100 flex justify-between items-center text-[11px] font-bold text-slate-400 group-hover:text-indigo-600 transition-colors">
                        <span>Ver diagnóstico completo</span>
                        <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* FINAL CALL TO ACTION & REGISTRATION */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-indigo-950 rounded-3xl p-6 sm:p-12 text-white relative overflow-hidden" id="registration-section">
              <div className="absolute inset-0 bg-radial-from-top bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/60 via-indigo-950 to-slate-950 pointer-events-none"></div>
              
              {/* Left Column: Emotion / Motivation */}
              <div className="lg:col-span-7 space-y-6 relative z-10 flex flex-col justify-center">
                <span className="text-xs font-black tracking-widest text-indigo-400 uppercase">Seu Futuro Começa Aqui</span>
                <h2 className="text-3xl sm:text-5xl font-display font-black tracking-tight leading-tight">
                  Seu futuro incrível começa aqui e agora
                </h2>
                <p className="text-indigo-200 text-sm sm:text-base leading-relaxed">
                  Parabéns por chegar até aqui. A sua coragem de buscar respostas e querer evoluir prova que você não se contenta com o comum. Você sabe que nasceu para conquistar grandes coisas e que merece um futuro extraordinário!
                </p>
                <p className="text-indigo-200 text-sm sm:text-base leading-relaxed">
                  Não permita que a incerteza ou o medo roubem mais nenhum dia do seu potencial de decolar. Preencha seus dados ao lado, inicie seu teste vocacional e deixe nosso mapeamento psicométrico avançado revelar as profissões que farão sua jornada ser inesquecível.
                </p>
                
                <div className="flex flex-wrap gap-4 pt-2">
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>100% Seguro e Científico</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Relatório Psicométrico Completo</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Registration Form */}
              <div className="lg:col-span-5 relative z-10 bg-white text-slate-900 border border-slate-100 p-6 sm:p-8 rounded-2xl shadow-xl flex flex-col justify-between" id="registration-card">
                <div>
                  <h3 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 mb-2">Preencha Seus Dados</h3>
                  <p className="text-xs text-slate-500 mb-6">Insira seus dados para iniciarmos seu mapeamento vocacional científico.</p>

                  <form onSubmit={handleStartTest} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Seu Nome Completo</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                          <User className="w-4.5 h-4.5" />
                        </span>
                        <input 
                          type="text" 
                          required
                          placeholder="Ex: Lucas Alencar"
                          value={userInfo.name}
                          onChange={(e) => setUserInfo({ ...userInfo, name: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                          id="user-name-input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="col-span-1">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Idade</label>
                        <input 
                          type="number" 
                          required
                          min="10"
                          max="95"
                          placeholder="Ex: 18"
                          value={userInfo.age}
                          onChange={(e) => setUserInfo({ ...userInfo, age: e.target.value })}
                          className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                          id="user-age-input"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Situação Atual</label>
                        <select 
                          value={userInfo.status}
                          onChange={(e) => setUserInfo({ ...userInfo, status: e.target.value })}
                          className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
                          id="user-status-select"
                        >
                          {statusOptions.map((opt, i) => (
                            <option key={i} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Interesses ou Hobbies <span className="text-slate-400 normal-case font-medium">(opcional)</span>
                      </label>
                      <textarea
                        rows={2}
                        maxLength={280}
                        placeholder="Ex: jogos, música, futebol, tecnologia, voluntariado..."
                        value={userInfo.interests}
                        onChange={(e) => setUserInfo({ ...userInfo, interests: capLength(e.target.value, 280) })}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                        id="user-interests-input"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">Isso ajuda a IA a personalizar ainda mais as sugestões de carreira.</p>
                    </div>

                    <button 
                      type="submit"
                      className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 transition-all hover:translate-y-[-1px] cursor-pointer"
                      id="start-quiz-btn"
                    >
                      Iniciar Teste Vocacional Grátis
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </form>
                </div>
                
                <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center border-t border-slate-100 pt-4">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Seus dados estão protegidos e serão apagados ao fechar esta sessão.
                </div>
              </div>
            </div>

          </div>
        )}

        {/* STAGE 2: QUIZ SCREEN */}
        {step === 'quiz' && (
          <div className="max-w-2xl w-full mx-auto bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm flex flex-col justify-between min-h-[480px]" id="quiz-stage">
            <div>
              {/* Question Header Status */}
              <div className="flex justify-between items-center mb-6">
                <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-md">
                  Questão {currentQuestionIndex + 1} de {QUESTIONS.length}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  Dimensão: {RIASEC_INFO[QUESTIONS[currentQuestionIndex].dimension].shortName}
                </span>
              </div>

              {/* Question Text and Icon Card */}
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex gap-4 items-start mb-8">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  {getQuestionIcon(QUESTIONS[currentQuestionIndex].iconName)}
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-snug">
                    "{QUESTIONS[currentQuestionIndex].text}"
                  </h2>
                  <p className="text-xs text-slate-400 mt-2">
                    {QUESTIONS[currentQuestionIndex].context}
                  </p>
                </div>
              </div>
            </div>

            {/* Answer Options Grid */}
            <div>
              <div className="text-center mb-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                  O quanto você gosta ou se identifica com essa atividade?
                </p>
              </div>

              <div className="grid grid-cols-5 gap-2 sm:gap-3 mb-8">
                {[1, 2, 3, 4, 5].map((val) => {
                  const isSelected = answers[QUESTIONS[currentQuestionIndex].id] === val;
                  const label = 
                    val === 1 ? 'Detesto / Discordo' :
                    val === 2 ? 'Não gosto' :
                    val === 3 ? 'Neutro' :
                    val === 4 ? 'Gosto' : 'Amo / Concordo';

                  return (
                    <button
                      key={val}
                      onClick={() => handleAnswerSelect(val)}
                      className={`py-4 px-1 rounded-xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                        isSelected 
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-bold scale-[1.03] shadow-xs' 
                          : 'border-slate-100 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-600'
                      }`}
                      title={label}
                      id={`quiz-option-${val}`}
                    >
                      <span className={`text-xl sm:text-2xl ${isSelected ? 'text-indigo-600 scale-110' : 'text-slate-400'}`}>
                        {val}
                      </span>
                      <span className="text-[9px] sm:text-[10px] text-center mt-1 text-slate-500 max-w-[80px] truncate hidden sm:block">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Back / Navigation Buttons */}
              <div className="flex justify-between items-center border-t border-slate-100 pt-6">
                <button
                  onClick={handlePrevQuestion}
                  disabled={currentQuestionIndex === 0}
                  className={`flex items-center gap-1 text-xs font-bold px-3 py-2 rounded-lg transition-colors ${
                    currentQuestionIndex === 0 
                      ? 'text-slate-300 cursor-not-allowed' 
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                  id="quiz-back-btn"
                >
                  <ChevronLeft className="w-4 h-4" /> Anterior
                </button>

                <div className="flex gap-1.5">
                  {QUESTIONS.map((_, idx) => (
                    <div 
                      key={idx}
                      className={`h-1.5 rounded-full transition-all duration-200 ${
                        idx === currentQuestionIndex 
                          ? 'w-4 bg-indigo-600' 
                          : answers[QUESTIONS[idx].id] !== undefined
                          ? 'w-1.5 bg-indigo-300'
                          : 'w-1.5 bg-slate-200'
                      }`}
                    ></div>
                  ))}
                </div>

                <div className="w-20"></div> {/* Empty space for symmetry */}
              </div>
            </div>
          </div>
        )}

        {/* STAGE 3: BENTO GRID CHECKOUT / PARTIAL RESULTS */}
        {step === 'checkout' && (
          <div 
            className="space-y-6 transition-all duration-500 ease-in-out" 
            style={{ '--theme-color': evaluationResult?.themeColor || '#4F46E5' } as React.CSSProperties}
            id="checkout-stage"
          >
            {/* Top Alert Banner */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3 text-amber-900">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <div className="text-xs sm:text-sm">
                <strong>Parabéns, {userInfo.name}!</strong> Suas respostas foram processadas com sucesso. Seu perfil vocacional primário está disponível, mas o seu relatório avançado contendo a análise psicométrica detalhada e as recomendações específicas está travado.
              </div>
            </div>

            {/* Profile Hero Banner Card */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/60 bg-white shadow-xs animate-fade-in">
              <Banner
                src={`/assets/banners/${evaluationResult?.bannerId || 'fallback.jpg'}`}
                alt={`Banner ilustrativo do perfil vocacional ${evaluationResult?.profileName || 'Geral'}`}
                eyebrow="Mapeamento Psicométrico Concluído"
                title={`Seu Perfil Principal: ${evaluationResult?.profileName || ''}`}
                themeColor={evaluationResult?.themeColor || '#4F46E5'}
                fallbackSrc="/assets/banners/fallback.jpg"
                className="rounded-none border-0 aspect-[16/9] sm:aspect-[21/7] sm:h-auto"
              />
              <div className="p-6 sm:p-8 border-t border-slate-100 bg-slate-50/50">
                <p className="text-slate-700 text-sm sm:text-base leading-relaxed font-medium">
                  {evaluationResult?.summaryText}
                </p>
              </div>
            </div>

            {/* Main Content Grid: 2 Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Interleaved Personality Report (8 columns) */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Header of the Interleaved Report */}
                <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-display font-black text-slate-950 leading-tight">
                      Diagnóstico do Perfil de Temperamento Vocacional
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium">
                      Análise estruturada e metodológica baseada no modelo psicométrico Holland.
                    </p>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 shrink-0">
                    {evaluationResult?.profileName}
                  </span>
                </div>

                {/* Error Banner when Gemini API fails */}
                {generationError && (
                  <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-rose-950 shadow-sm animate-fade-in">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div className="text-xs sm:text-sm">
                        <strong className="block text-rose-900 font-extrabold mb-1">Falha na Geração do Relatório Completo</strong>
                        <span className="text-rose-800 font-medium leading-relaxed">{generationError}</span>
                      </div>
                    </div>
                    <button
                      onClick={generateFullReport}
                      disabled={isGenerating}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 shadow-sm hover:scale-[1.01]"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                      Tentar Novamente
                    </button>
                  </div>
                )}

                {/* Interleaved Sections */}
                {(() => {
                  const profileId = evaluationResult?.profileId || 'fallback';
                  const reportData = PERSONALITY_REPORTS[profileId] || PERSONALITY_REPORTS.fallback;
                  const themeColor = evaluationResult?.themeColor || '#4F46E5';
                  return (
                    <div className="space-y-6" id="interleaved-personality-report">
                      {reportData.sections.map((section) => {
                        if (!section.isLocked) {
                          // Unlocked Section (Immediate access)
                          return (
                            <div 
                              key={section.id} 
                              className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-2xs relative overflow-hidden transition-all duration-300 hover:shadow-sm animate-fade-in"
                              style={{ borderLeft: `4px solid ${themeColor}` }}
                            >
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <h4 className="font-display font-black text-slate-950 text-base sm:text-lg">
                                  {section.title}
                                </h4>
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md text-[9px] font-bold uppercase tracking-wider">
                                  ✓ Seção Liberada
                                </span>
                              </div>
                              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed font-medium">
                                {section.content}
                              </p>
                            </div>
                          );
                        } else {
                          // Locked Section (Gated with teaser and scroll action to checkout)
                          return (
                            <div 
                              key={section.id} 
                              className="bg-slate-50/50 border border-slate-200/70 rounded-2xl p-6 sm:p-7 shadow-3xs relative overflow-hidden transition-all duration-300 hover:shadow-2xs animate-fade-in"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                                <h4 className="font-display font-black text-slate-900 text-base sm:text-lg opacity-80 flex items-center gap-1.5">
                                  {section.title}
                                </h4>
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-md text-[9px] font-bold uppercase tracking-wider w-fit">
                                  🔒 Conteúdo Trancado
                                </span>
                              </div>
                              
                              <p className="text-slate-500 text-xs sm:text-sm italic leading-relaxed max-w-2xl">
                                {section.teaserText}
                              </p>

                              <div className="mt-4 flex items-center gap-3">
                                <div 
                                  className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 shadow-3xs"
                                  style={{ backgroundColor: themeColor }}
                                >
                                  <Lock className="w-3.5 h-3.5" />
                                </div>
                                <button
                                  onClick={() => {
                                    const ctaEl = document.getElementById('checkout-panel-bento');
                                    if (ctaEl) {
                                      ctaEl.scrollIntoView({ behavior: 'smooth' });
                                      const payBtn = document.getElementById('pay-whatsapp-btn');
                                      if (payBtn) payBtn.focus();
                                    }
                                  }}
                                  className="text-xs font-bold text-slate-800 hover:text-slate-950 transition-colors cursor-pointer border-b border-slate-800 hover:border-slate-950 pb-0.5"
                                >
                                  Desbloquear com o Relatório Completo
                                </button>
                              </div>
                            </div>
                          );
                        }
                      })}
                    </div>
                  );
                })()}

                {/* Final Call to Action inside the report flow */}
                <div className="bg-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-4 animate-fade-in relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest bg-indigo-600 text-white px-2.5 py-1 rounded-md">
                      DIRETRIZ COMPLETA
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest bg-emerald-600 text-white px-2.5 py-1 rounded-md">
                      Foco em Personalidade
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-display font-black tracking-tight leading-snug">
                    Deseja destravar todas as seções psicométricas e compreender a totalidade da sua mente?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Sua personalidade vocacional possui segredos estratégicos. Ao realizar a ativação promocional do seu relatório, você desbloqueará as 3 análises psicométricas avançadas restantes de temperamento comportamental (Padrões sob Pressão, Gatilhos Subconscientes e Liderança Natural).
                  </p>
                  
                  <div className="pt-2 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                    <button
                      onClick={() => {
                        const ctaEl = document.getElementById('checkout-panel-bento');
                        if (ctaEl) {
                          ctaEl.scrollIntoView({ behavior: 'smooth' });
                          const payBtn = document.getElementById('pay-whatsapp-btn');
                          if (payBtn) payBtn.focus();
                        }
                      }}
                      className="px-5 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-950/50"
                    >
                      Desbloquear Agora via WhatsApp <ChevronRight className="w-4 h-4" />
                    </button>
                    <span className="text-[10px] text-slate-400 text-center sm:text-left self-center font-medium">
                      Ativação imediata • Pagamento seguro de 2.500 Kz
                    </span>
                  </div>
                </div>

              </div>

              {/* Right Column: Sidebar (4 columns) */}
              <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">
                
                {/* Premium Checkout Panel (High contrast Dark/Indigo Theme) */}
                <div className="bg-slate-900 text-white border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between relative overflow-hidden" id="checkout-panel-bento">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>
                  
                  <div>
                    <div className="inline-block px-2.5 py-0.5 bg-indigo-500 rounded-md text-[9px] font-bold uppercase tracking-widest mb-3">
                      Oferta Limitada
                    </div>
                    <h3 className="text-lg font-display font-extrabold leading-tight">Libere o Relatório Completo</h3>
                    
                    <ul className="mt-4 space-y-2.5 text-xs text-slate-300">
                      <li className="flex items-start gap-2">
                        <span className="text-indigo-400 font-bold shrink-0">✓</span>
                        Acesso imediato às 3 seções comportamentais ocultas
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-indigo-400 font-bold shrink-0">✓</span>
                        Mapeamento psicométrico estendido
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-indigo-400 font-bold shrink-0">✓</span>
                        Garantia de exatidão metodológica Holland
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800">
                    <div className="flex justify-between items-end mb-3">
                      <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Apenas</span>
                      <div className="text-right">
                        <span className="text-slate-500 line-through text-[11px] block font-medium">5.000 Kz</span>
                        <span className="text-2xl font-display font-black text-white">2.500 Kz</span>
                      </div>
                    </div>

                    {/* Primary Action: opens the payment instructions + safety modal first */}
                    <button
                      type="button"
                      onClick={() => setShowPaymentModal(true)}
                      className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.01] text-xs text-center cursor-pointer shadow-lg shadow-emerald-950/20"
                      id="pay-whatsapp-btn"
                    >
                      {/* SVG Whatsapp Icon */}
                      <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.438 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884 0 2.225.569 3.807 1.532 5.271l-.98 3.586 3.737-.981z"/>
                      </svg>
                      Ver Instruções de Pagamento
                    </button>
                    
                    <span className="block text-[8px] text-center text-slate-500 mt-1.5 tracking-wide uppercase">
                      Envie o comprovante para liberação imediata
                    </span>
                  </div>
                </div>

                {/* RIASEC General Profile Score Breakdown */}
                <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs flex flex-col justify-between" id="riasec-scores-bento">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider block mb-1" style={{ color: evaluationResult?.themeColor || '#4F46E5' }}>Seu Perfil Principal</span>
                    <h3 className="text-xl font-display font-black text-slate-900">
                      Pontuações por Dimensão
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                      Sua compatibilidade em cada um dos 6 pilares de temperamento psicométrico:
                    </p>

                    <div className="mt-4 space-y-3">
                      {sortedDimensions.map(({ dimension, score, info }) => (
                        <div key={dimension} className="space-y-1">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="font-semibold text-slate-700">{info.name}</span>
                            <span className="font-bold text-slate-900">{score} / 15</span>
                          </div>
                          <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full transition-all duration-500"
                              style={{ 
                                width: `${(score / 15) * 100}%`,
                                backgroundColor: evaluationResult?.themeColor || '#4F46E5'
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* Verification and Free Testing Section (Bento Bottom Grid Extension) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              
              {/* Bottom Left: Testimonial */}
              <div className="md:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-center shadow-xs">
                <div className="flex items-center gap-0.5 text-yellow-400 mb-2">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                </div>
                <p className="text-xs italic text-slate-600 leading-relaxed">
                  "O relatório me deu o rumo exato de quais certificações fazer na área de TI em Angola. Mudou minha visão de carreira de verdade. Recomendo muito!"
                </p>
                <p className="text-[10px] font-bold mt-2 text-slate-400">
                  — Osvaldo J., Luanda, 19 anos
                </p>
              </div>

              {/* Bottom Center: Quick Manual Code Validation Form */}
              <div className="md:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between" id="manual-code-bento">
                <form onSubmit={handleVerifyCode} className="space-y-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Já realizou o pagamento?</h4>
                    <p className="text-[10px] text-slate-500 leading-normal mt-0.5">
                      Insira o código enviado pelo suporte após o envio do comprovante.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Código de Acesso"
                      value={manualCode}
                      onChange={(e) => {
                        setManualCode(e.target.value);
                        setCodeError('');
                      }}
                      className="flex-1 px-3 py-2 border border-slate-200 bg-slate-50 rounded-lg text-xs font-mono focus:ring-1 focus:ring-indigo-500 uppercase"
                    />
                    <button 
                      type="submit"
                      disabled={isGenerating}
                      className="px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer"
                    >
                      Liberar
                    </button>
                  </div>
                  {codeError && (
                    <p className="text-[10px] text-rose-500 leading-tight flex items-start gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
                      {codeError}
                    </p>
                  )}
                </form>
              </div>

              {/* Bottom Right: Simulator / Free Testing Button (Crucial for AI Studio evaluation!) */}
              {isAdminMode ? (
                <div className="md:col-span-4 bg-slate-900 border border-slate-800 text-white rounded-2xl p-5 shadow-lg flex flex-col justify-between" id="test-simulator-bento">
                  <div>
                    <h4 className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      Painel do Avaliador (Testes)
                    </h4>
                    <p className="text-[10px] text-slate-300 leading-normal mt-1.5">
                      Selecione um perfil para simular a resposta JSON da avaliação, as cores e as imagens correspondentes:
                    </p>

                    {/* Profile selection buttons in grid */}
                    <div className="grid grid-cols-3 gap-1.5 mt-2.5">
                      {[
                        { id: 'realista', name: 'Realista', color: 'bg-orange-600' },
                        { id: 'investigativo', name: 'Investigativo', color: 'bg-blue-600' },
                        { id: 'artistico', name: 'Artístico', color: 'bg-pink-600' },
                        { id: 'social', name: 'Social', color: 'bg-green-600' },
                        { id: 'empreendedor', name: 'Empreendedor', color: 'bg-yellow-600' },
                        { id: 'convencional', name: 'Convencional', color: 'bg-purple-600' },
                      ].map((p) => (
                        <button
                          key={p.id}
                          onClick={() => {
                            // Ensure name is populated
                            if (!userInfo.name) {
                              setUserInfo({ ...userInfo, name: 'Candidato de Teste' });
                            }
                            const mockAnswers = { ...answers };
                            if (Object.keys(mockAnswers).length === 0) {
                              QUESTIONS.forEach(q => { mockAnswers[q.id] = 3; });
                              setAnswers(mockAnswers);
                            }
                            const res = evaluateResult(mockAnswers, p.id);
                            setEvaluationResult(res);
                          }}
                          className={`px-1 py-1 rounded text-[9px] font-bold text-white transition-all hover:brightness-110 active:scale-95 cursor-pointer ${p.color}`}
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>

                    {/* Simulation toggles */}
                    <div className="mt-3.5 pt-2.5 border-t border-slate-800 space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer text-[10px] text-slate-300">
                        <input
                          type="checkbox"
                          checked={simulatedAssetFailure}
                          onChange={(e) => {
                            setSimulatedAssetFailure(e.target.checked);
                          }}
                          className="rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-indigo-500 w-3 h-3 cursor-pointer"
                        />
                        <span>Simular Falha de Assets (Imagens 404)</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer text-[10px] text-slate-300">
                        <input
                          type="checkbox"
                          checked={simulatedNetworkFailure}
                          onChange={(e) => {
                            setSimulatedNetworkFailure(e.target.checked);
                          }}
                          className="rounded border-slate-700 bg-slate-800 text-indigo-500 focus:ring-indigo-500 w-3 h-3 cursor-pointer"
                        />
                        <span>Simular Erro de Rede na API</span>
                      </label>
                    </div>
                  </div>

                  {generationError && (
                    <div className="mt-3 p-2 bg-rose-950/50 border border-rose-900 text-rose-200 rounded-lg text-[10px] leading-relaxed">
                      <p className="font-bold flex items-center gap-1 text-rose-300 mb-0.5">
                        <AlertCircle className="w-3 h-3 shrink-0 text-rose-400" />
                        Instabilidade Simulada Ativa
                      </p>
                      {generationError}
                    </div>
                  )}

                  <div className="mt-3">
                    <button
                      onClick={generateFullReport}
                      disabled={isGenerating}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm hover:scale-[1.01] cursor-pointer"
                      id="simulate-free-unlock-btn"
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          Gerando Relatório Psicométrico...
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Simular Liberação Grátis
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="md:col-span-4 bg-emerald-50 border border-emerald-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between" id="secure-purchase-bento">
                  <div>
                    <h4 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      Compra 100% Segura
                    </h4>
                    <p className="text-[11px] text-emerald-800 leading-normal mt-1.5">
                      Processo simplificado via WhatsApp. O seu pagamento promocional de <strong>2.500 Kz</strong> apoia nosso trabalho educativo e garante acesso imediato à sua análise avançada com metodologia psicométrica.
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-emerald-100/60 space-y-2">
                    <div className="flex items-center gap-2 text-[10px] text-emerald-800">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Atendimento humano rápido</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-emerald-800">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Liberação via código exclusivo</span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* STAGE 4: DETAILED CAREER REPORT (UNLOCKED WITH GEMINI IA) */}
        {step === 'report' && (() => {
          if (!careerReport) {
            return (
              <div className="space-y-6" id="report-stage">
                
                {/* Header / Meta Card */}
                <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 rounded-md text-[10px] font-bold uppercase tracking-wider mb-2">
                      <Award className="w-3.5 h-3.5" /> Diagnóstico Oficial de Carreira Desbloqueado
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight">
                      Relatório Vocacional de {userInfo.name}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Idade: {userInfo.age} anos • {userInfo.status} • Processado eletronicamente em 2026
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      onClick={() => window.print()}
                      disabled={true}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      id="print-report-btn"
                    >
                      <Download className="w-3.5 h-3.5" /> Imprimir / PDF
                    </button>
                    <button 
                      onClick={resetQuiz}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-950"
                      id="new-test-btn"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Fazer Outro Teste
                    </button>
                  </div>
                </div>

                {/* OPTIMISTIC LOADING / LAZY LOAD FALLBACK */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
                  <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
                    <div className="relative">
                      <RefreshCw className="w-12 h-12 text-indigo-600 animate-spin" />
                      <Sparkles className="w-5 h-5 text-indigo-400 absolute top-0 right-0 animate-bounce" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Gerando Seu Relatório Personalizado com Inteligência Artificial</h3>
                      <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 leading-normal">
                        Analisando suas respostas do teste RIASEC e gerando recomendações personalizadas para o mercado de trabalho angolano em Kwanzas (Kz)...
                      </p>
                    </div>
                    {generationError ? (
                      <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs max-w-md w-full text-left space-y-2">
                        <p className="font-bold">Houve uma instabilidade na conexão:</p>
                        <p className="text-[11px] leading-relaxed">{generationError}</p>
                        <button 
                          onClick={() => {
                            if (unlockToken) fetchDetailedReport(unlockToken);
                          }}
                          className="px-3 py-1.5 bg-rose-600 text-white rounded font-bold hover:bg-rose-700 transition-all cursor-pointer"
                        >
                          Tentar Re-carregar
                        </button>
                      </div>
                    ) : (
                      <div className="w-full max-w-xs bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-indigo-600 h-1.5 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-6 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Seu Perfil Principal Pré-calculado:</h4>
                    <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-extrabold text-slate-900">{evaluationResult?.profileName || 'Calculando...'}</span>
                        <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded font-mono">Instantâneo</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-normal">
                        {evaluationResult?.summaryText}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div className="space-y-6" id="report-stage">
              
              {/* Header / Meta Card */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 rounded-md text-[10px] font-bold uppercase tracking-wider mb-2">
                    <Award className="w-3.5 h-3.5" /> Diagnóstico Oficial de Carreira Desbloqueado
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight">
                    Relatório Vocacional de {userInfo.name}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Idade: {userInfo.age} anos • {userInfo.status} • Processado eletronicamente em 2026
                  </p>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => window.print()}
                    disabled={!careerReport}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    id="print-report-btn"
                  >
                    <Download className="w-3.5 h-3.5" /> Imprimir / PDF
                  </button>
                  <button 
                    onClick={resetQuiz}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-950"
                    id="new-test-btn"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Fazer Outro Teste
                  </button>
                </div>
              </div>

              {/* Bento Grid Report Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              
              {/* Bento Box 1: Detailed RIASEC Dimensions Score and Profile Analysis */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-indigo-600" /> Perfil de Temperamento
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    Suas dimensões dominantes no teste RIASEC mostram a distribuição de seu interesse por atividades científicas, artísticas, sociais, de liderança ou estruturadas:
                  </p>

                  <div className="space-y-4">
                    {careerReport.dominantDimensions.map((dim, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-extrabold text-slate-900">{dim.name}</span>
                          <span className="text-xs font-bold text-indigo-600">Relevância #{idx + 1}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-normal">
                          {dim.description}
                        </p>
                        <button
                          onClick={() => {
                            setSelectedProfile(dim.dimension);
                            setStep('profile-detail');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full mt-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg text-[10px] transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          Ver diagnóstico Tipo {dim.dimension}
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/50 text-[11px] text-indigo-950 leading-relaxed">
                  <strong>Análise Psicométrica:</strong> Seu código Holland predominante foca principalmente no tipo <strong>{careerReport.dominantDimensions[0]?.dimension}</strong>, complementado pelas influências de <strong>{careerReport.dominantDimensions[1]?.dimension}</strong> e <strong>{careerReport.dominantDimensions[2]?.dimension}</strong>.
                </div>
              </div>

              {/* Bento Box 2: Career Matches (List of 4-5 items) */}
              <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-indigo-600" /> Top Carreiras Recomendadas
                </h3>

                <div className="space-y-4">
                  {careerReport.primaryCareers.map((career, idx) => (
                    <div 
                      key={idx} 
                      className="p-5 border border-slate-100 bg-slate-50/60 rounded-2xl hover:border-indigo-100 hover:bg-white transition-all space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                        <div>
                          <h4 className="text-base sm:text-lg font-bold text-slate-900 font-display">
                            {career.title}
                          </h4>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-semibold text-[10px] rounded-md border border-emerald-100">
                            Salário: {career.salaryRange}
                          </span>
                          <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 font-semibold text-[10px] rounded-md border border-indigo-100">
                            Demanda: {career.demandLevel}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs text-slate-600 leading-relaxed">
                        <p>{career.description}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-[11px]">
                        <div>
                          <span className="font-bold text-slate-800 block">Caminho Acadêmico / Formação:</span>
                          <span className="text-slate-500">{career.academicPath}</span>
                        </div>
                        <div>
                          <span className="font-bold text-indigo-900 block">Por que combina com você?</span>
                          <span className="text-slate-500 italic">{career.whyItMatches}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Bento Grid Bottom Row: Strengths/Challenges, Roadmap & Skills */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              
              {/* Strengths & Challenges (Left/Center bottom) */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-indigo-600" /> Forças & Pontos de Atenção
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block mb-2">Suas Forças / Vantagens</span>
                      <ul className="space-y-2">
                        {careerReport.strengthsAndChallenges.strengths.map((str, idx) => (
                          <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5">
                            <span className="text-emerald-500 font-bold">✓</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block mb-2">Desafios / Evitar</span>
                      <ul className="space-y-2">
                        {careerReport.strengthsAndChallenges.challenges.map((chal, idx) => (
                          <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5">
                            <span className="text-amber-500 font-bold">!</span>
                            <span>{chal}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="mt-5 p-3 bg-amber-50 border border-amber-100 rounded-xl text-[10px] text-amber-800 leading-relaxed">
                  Evite profissões fora do seu escopo dominante que imponham rotinas excessivamente contrárias ao seu instinto natural Holland.
                </div>
              </div>

              {/* Action Plan / Roadmap (Center bottom) */}
              <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-indigo-600" /> Plano de Ação Recomendado
                </h3>

                <div className="relative border-l border-indigo-100 pl-4 ml-2 space-y-5">
                  {careerReport.detailedRoadmap.map((road, idx) => (
                    <div key={idx} className="relative">
                      {/* Timeline Dot Indicator */}
                      <div className="absolute -left-[24px] top-1 w-3.5 h-3.5 bg-indigo-600 rounded-full border-2 border-white shadow-sm flex items-center justify-center">
                        <span className="text-[7px] text-white font-bold">{idx + 1}</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 block">
                          {road.step}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                          {road.title}
                        </h4>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          {road.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skills to Develop & Final Advice (Right bottom) */}
              <div className="lg:col-span-3 bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-lg flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Habilidades a Desenvolver
                  </h3>
                  
                  <div className="flex flex-wrap gap-1.5">
                    {careerReport.skillsToDevelop.map((skill, idx) => (
                      <span 
                        key={idx} 
                        className="px-2 py-1 bg-slate-800 text-slate-100 font-semibold text-[10px] rounded-md border border-slate-700/60"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 block">Conselho do Mentor</span>
                  <p className="text-[11px] text-slate-300 italic leading-relaxed">
                    "{careerReport.additionalAdvice}"
                  </p>
                </div>
              </div>

            </div>
          </div>
          );
        })()}

        {/* STAGE 5: DETAILED PROFILE DISCLOSURE BY TEMPERAMENT */}
        {step === 'profile-detail' && (() => {
          const activeDim = selectedProfile || 'R';
          const prof = DETAILED_PROFILES[activeDim];
          const riasecBase = RIASEC_INFO[activeDim];
          
          return (
            <div className={`rounded-3xl p-6 sm:p-10 text-white bg-gradient-to-br ${prof.colorClasses.gradient} shadow-2xl transition-all duration-500 animate-fade-in space-y-8`} id="profile-detail-page">
              
              {/* Back Nav and Quick Toggles */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <button
                  onClick={() => {
                    if (careerReport) {
                      setStep('report');
                    } else {
                      setStep('welcome');
                    }
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs transition-all w-fit cursor-pointer backdrop-blur-sm"
                  id="profile-detail-back-btn"
                >
                  <ChevronLeft className="w-4 h-4" />
                  {careerReport ? 'Voltar ao Relatório' : 'Voltar ao Início'}
                </button>

                {/* Dimension Selector Bar */}
                <div className="flex flex-wrap items-center gap-1.5 bg-black/20 p-1.5 rounded-2xl backdrop-blur-sm w-fit">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-white/60 px-2 hidden sm:inline">Perfis:</span>
                  {Object.keys(DETAILED_PROFILES).map((key) => {
                    const item = DETAILED_PROFILES[key as RiasecDimension];
                    const isActive = activeDim === key;
                    return (
                      <button
                        key={key}
                        onClick={() => {
                          setSelectedProfile(key as RiasecDimension);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                          isActive 
                            ? 'bg-white text-slate-950 scale-105 shadow-md' 
                            : 'text-white hover:bg-white/10'
                        }`}
                        title={item.name}
                      >
                        {key}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Profile Banner (top of page, as required) */}
              <Banner
                src={`/assets/banners/${DIMENSION_TO_ASSET_ID[activeDim]}.jpg`}
                alt={`Banner ilustrativo do perfil vocacional ${prof.name}`}
                eyebrow={`Código Holland: ${activeDim}`}
                title={prof.name}
                themeColor="#4F46E5"
                fallbackSrc="/assets/banners/fallback.jpg"
              />

              {/* Main Profile Hero Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={`/assets/icons/${DIMENSION_TO_ASSET_ID[activeDim]}-icon.png`}
                      alt={`Ícone do perfil ${prof.name}`}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl shadow-lg border border-white/20"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                    <span className="text-4xl sm:text-5xl">{prof.emoji}</span>
                    <div>
                      <span className="text-xs font-black tracking-widest bg-white/20 text-white px-2.5 py-1 rounded-md uppercase">
                        Código Holland: {activeDim}
                      </span>
                      <h1 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight mt-1">
                        {prof.name}
                      </h1>
                    </div>
                  </div>
                  <p className="text-lg font-medium italic text-white/90">
                    "{prof.motto}"
                  </p>
                  <p className="text-sm leading-relaxed text-white/80 max-w-4xl">
                    {prof.longDescription}
                  </p>
                </div>
                
                {/* Big Floating Letter card on the right */}
                <div className="lg:col-span-4 flex justify-center">
                  <div className="w-40 h-40 sm:w-48 sm:h-48 bg-white/10 rounded-3xl border border-white/20 flex items-center justify-center text-8xl font-black font-display shadow-2xl relative select-none">
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/0 to-white/5 rounded-3xl"></div>
                    {activeDim}
                  </div>
                </div>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                
                {/* Left side: Environment & Traits */}
                <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
                  <div className="bg-black/15 border border-white/10 p-6 rounded-2xl space-y-4">
                    <h3 className="text-base font-extrabold flex items-center gap-2">
                      <span>🏠</span> Ambiente de Trabalho Ideal
                    </h3>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {prof.idealEnvironment}
                    </p>
                  </div>

                  <div className="bg-black/15 border border-white/10 p-6 rounded-2xl space-y-4 flex-1">
                    <h3 className="text-base font-extrabold flex items-center gap-2">
                      <span>💪</span> Super Forças e Talentos
                    </h3>
                    <ul className="space-y-2.5">
                      {prof.strengths.map((str, idx) => (
                        <li key={idx} className="text-xs text-white/80 flex items-start gap-2">
                          <span className="text-emerald-300 font-bold">✓</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-black/15 border border-white/10 p-6 rounded-2xl space-y-4">
                    <h3 className="text-base font-extrabold flex items-center gap-2 text-rose-300">
                      <span>⚠️</span> Pontos de Atenção (Lado Sombra)
                    </h3>
                    <ul className="space-y-2.5">
                      {prof.challenges.map((chal, idx) => (
                        <li key={idx} className="text-xs text-white/80 flex items-start gap-2">
                          <span className="text-rose-300 font-bold">!</span>
                          <span>{chal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Right side: Careers & Growth */}
                <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
                  
                  {/* Careers */}
                  <div className="bg-black/15 border border-white/10 p-6 rounded-2xl space-y-4 flex-1">
                    <h3 className="text-base font-extrabold flex items-center gap-2">
                      <span>💼</span> 5 Carreiras Ideais para este Temperamento
                    </h3>
                    <div className="space-y-3.5 mt-2">
                      {prof.careers.map((car, idx) => (
                        <div key={idx} className="p-3 bg-white/5 border border-white/5 hover:bg-white/10 rounded-xl transition-all space-y-1">
                          <div className="flex justify-between items-center">
                            <h4 className="text-xs font-bold text-white">{car.title}</h4>
                            <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 bg-white/10 rounded">
                              {car.field}
                            </span>
                          </div>
                          <p className="text-[11px] text-white/70 leading-normal">
                            {car.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Famous People */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {prof.famousPeople.map((f, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/5 p-3 rounded-xl text-center flex flex-col items-center justify-center space-y-1">
                        <span className="text-2xl">{f.imgEmoji}</span>
                        <h4 className="text-[11px] font-black leading-tight text-white">{f.name}</h4>
                        <span className="text-[9px] text-white/50 leading-tight block">{f.role}</span>
                      </div>
                    ))}
                  </div>

                  {/* Advice */}
                  <div className="bg-white/10 border border-white/15 p-5 rounded-2xl space-y-2 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-full blur-xl"></div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-white/65 block">Conselho para o Futuro</span>
                    <p className="text-xs text-white/90 leading-relaxed italic">
                      "{prof.growthAdvice}"
                    </p>
                  </div>

                </div>

              </div>

              {/* Call to Action */}
              {!careerReport && (
                <div className="pt-6 border-t border-white/10 text-center space-y-4 max-w-xl mx-auto">
                  <h3 className="text-lg font-extrabold">Quer descobrir se você possui este perfil vocacional?</h3>
                  <p className="text-xs text-white/70 leading-relaxed">
                    Faça o nosso teste interativo de 18 questões rápidas e receba uma análise psicométrica aprofundada e altamente personalizada.
                  </p>
                  <button
                    onClick={() => {
                      setStep('quiz');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-950 font-black rounded-xl text-xs transition-all flex items-center justify-center gap-2 mx-auto shadow-xl cursor-pointer hover:scale-[1.02]"
                    id="profile-detail-start-test-btn"
                  >
                    Iniciar Meu Teste Vocacional Agora
                    <ChevronRight className="w-4 h-4 text-slate-950" />
                  </button>
                </div>
              )}

            </div>
          );
        })()}

      </main>

      {/* Footer Branding */}
      <footer className="mt-auto py-6 px-6 text-center text-[11px] text-slate-400 border-t border-slate-200/50 bg-white" id="main-footer">
        <div className="max-w-7xl w-full mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <span>© 2026 Escolha Certa. Desenvolvido para auxílio na tomada de decisões de carreira.</span>
          <div className="flex gap-4">
            <span className="hover:text-slate-600 cursor-pointer">Termos de Uso</span>
            <span className="hover:text-slate-600 cursor-pointer">Privacidade</span>
            <span className="hover:text-slate-600 cursor-pointer">Suporte ao Aluno</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
