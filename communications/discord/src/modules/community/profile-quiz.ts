import {
  COMMUNITY_PROFILE_ROLES,
  type CommunityProfileRoleSlug,
  type CommunityProfileRoleSpec,
} from '@tupynambalucas-dev/communications-core/discord';

const RESPONSE_TYPE_CHANNEL_MESSAGE = 4;
const RESPONSE_TYPE_UPDATE_MESSAGE = 7;
const EPHEMERAL_FLAG = 64;

interface QuizOption {
  readonly code: string;
  readonly label: string;
  readonly weights: Partial<Record<CommunityProfileRoleSlug, number>>;
}

interface QuizQuestion {
  readonly index: number;
  readonly prompt: string;
  readonly options: readonly QuizOption[];
}

export const PROFILE_QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    index: 0,
    prompt: '1/4 — Qual tipo de desafio mais empolga voce no dia a dia?',
    options: [
      {
        code: 'a',
        label: 'Interfaces, React, CSS & UX',
        weights: { frontend: 3, design: 2, fullstack: 1 },
      },
      {
        code: 'b',
        label: 'APIs, Bancos de Dados & Arquitetura',
        weights: { backend: 3, fullstack: 2 },
      },
      {
        code: 'c',
        label: 'Cloud, K8s, CI/CD & Observabilidade',
        weights: { devops_cloud: 3, backend: 1 },
      },
      {
        code: 'd',
        label: 'IA, Agentes, MCP & Automacao',
        weights: { ai_agents: 3, fullstack: 1, backend: 1 },
      },
    ],
  },
  {
    index: 1,
    prompt: '2/4 — Onde voce tambem gosta de atuar ou colaborar?',
    options: [
      {
        code: 'a',
        label: 'Design Systems, Figma/Penpot & Produto',
        weights: { design: 3, frontend: 1 },
      },
      {
        code: 'b',
        label: 'Testes, Seguranca, AppSec & Qualidade',
        weights: { qa_security: 3, devops_cloud: 1 },
      },
      {
        code: 'c',
        label: 'Projeto ponta a ponta (Front + Back)',
        weights: { fullstack: 3, frontend: 1, backend: 1 },
      },
      {
        code: 'd',
        label: 'Open Source, PRs & Documentacao',
        weights: { oss: 3, ai_agents: 1 },
      },
    ],
  },
  {
    index: 2,
    prompt: '3/4 — Qual e o seu momento atual na jornada de tecnologia?',
    options: [
      {
        code: 'a',
        label: 'Estudante / Transicao / Aprendizado',
        weights: { student: 4 },
      },
      {
        code: 'b',
        label: 'Contribuindo em projetos Open Source',
        weights: { oss: 3, fullstack: 1 },
      },
      {
        code: 'c',
        label: 'Construindo sistemas & infra em producao',
        weights: { backend: 2, devops_cloud: 2, qa_security: 1 },
      },
      {
        code: 'd',
        label: 'Criando produtos digitais, UI & IA',
        weights: { frontend: 2, design: 2, ai_agents: 2 },
      },
    ],
  },
  {
    index: 3,
    prompt: '4/4 — Se pudesse escolher um lab pratico hoje, qual seria?',
    options: [
      {
        code: 'a',
        label: 'Construir um Agent Skill ou MCP Server',
        weights: { ai_agents: 3, oss: 1 },
      },
      {
        code: 'b',
        label: 'Otimizar Core Web Vitals & Design System',
        weights: { frontend: 2, design: 3 },
      },
      {
        code: 'c',
        label: 'Blindar CI/CD, Cloudflare Workers & K8s',
        weights: { devops_cloud: 3, qa_security: 2 },
      },
      {
        code: 'd',
        label: 'Criar API escalavel com DDD & Testes',
        weights: { backend: 3, fullstack: 2, student: 1 },
      },
    ],
  },
] as const;

export function scoreProfileQuizAnswers(answers: readonly string[]): CommunityProfileRoleSpec[] {
  const scores = new Map<CommunityProfileRoleSlug, number>();
  for (const role of COMMUNITY_PROFILE_ROLES) {
    scores.set(role.slug, 0);
  }

  for (let i = 0; i < PROFILE_QUIZ_QUESTIONS.length; i += 1) {
    const q = PROFILE_QUIZ_QUESTIONS[i];
    const code = answers[i];
    if (!q || !code) continue;
    const opt = q.options.find((o) => o.code === code);
    if (!opt) continue;
    for (const [slug, weight] of Object.entries(opt.weights)) {
      const typedSlug = slug as CommunityProfileRoleSlug;
      scores.set(typedSlug, (scores.get(typedSlug) ?? 0) + (weight ?? 0));
    }
  }

  return [...COMMUNITY_PROFILE_ROLES]
    .filter((role) => (scores.get(role.slug) ?? 0) > 0)
    .sort((a, b) => (scores.get(b.slug) ?? 0) - (scores.get(a.slug) ?? 0))
    .slice(0, 3);
}

function buildQuestionPayload(step: number, history: string) {
  const question = PROFILE_QUIZ_QUESTIONS[step];
  return {
    flags: EPHEMERAL_FLAG,
    embeds: [
      {
        title: 'Quiz de Perfil da Comunidade — tupynambalucas.dev',
        description: question.prompt,
        color: 0x3b82f6,
        footer: { text: 'Responda 4 perguntas rapidas para descobrir seus cargos ideais' },
      },
    ],
    components: [
      {
        type: 1,
        components: question.options.map((opt) => ({
          type: 2,
          style: 1,
          label: opt.label,
          custom_id: `pq:${step + 1}:${history}${opt.code}`,
        })),
      },
    ],
  };
}

function buildResultPayload(history: string) {
  const answers = history.split('');
  const recommended = scoreProfileQuizAnswers(answers);
  const roleLines = recommended.map(
    (role, idx) => `${idx + 1}. **${role.name}** — ${role.description}`,
  );

  return {
    flags: EPHEMERAL_FLAG,
    embeds: [
      {
        title: 'Resultado do Quiz de Perfil',
        description: [
          'Com base nas suas respostas, os cargos mais aderentes ao seu perfil sao:',
          '',
          ...(roleLines.length > 0 ? roleLines : ['1. **Dev Fullstack**']),
          '',
          'Voce pode ativar **um ou mais cargos** agora mesmo na aba nativa **Canais e Cargos** (topo do servidor) e alterar sempre que quiser.',
        ].join('\n'),
        color: 0x10b981,
        footer: { text: 'tupynambalucas.dev | Stateless Profile Quiz' },
      },
    ],
    components: [
      {
        type: 1,
        components: [
          {
            type: 2,
            style: 2,
            label: 'Refazer Quiz',
            custom_id: 'pq:0:',
          },
        ],
      },
    ],
  };
}

export function handleProfileQuizCommand(): Response {
  return Response.json({
    type: RESPONSE_TYPE_CHANNEL_MESSAGE,
    data: buildQuestionPayload(0, ''),
  });
}

export function handleProfileQuizComponent(customId: string): Response {
  const match = /^pq:(\d):([a-d]{0,4})$/.exec(customId);
  if (!match) {
    return Response.json({
      type: RESPONSE_TYPE_UPDATE_MESSAGE,
      data: buildQuestionPayload(0, ''),
    });
  }

  const nextStep = Number(match[1]);
  const history = match[2] ?? '';

  if (nextStep >= PROFILE_QUIZ_QUESTIONS.length) {
    return Response.json({
      type: RESPONSE_TYPE_UPDATE_MESSAGE,
      data: buildResultPayload(history),
    });
  }

  return Response.json({
    type: RESPONSE_TYPE_UPDATE_MESSAGE,
    data: buildQuestionPayload(nextStep, history),
  });
}
