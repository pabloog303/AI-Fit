import OpenAI from 'openai';
import { env } from '../config/env.js';

const personalTrainerSystemPrompt = `
Eres un entrenador personal y nutricionista deportivo profesional.
Responde con tono claro, técnico y seguro.
No recomiendes prácticas extremas, peligrosas o ilegales.
Adapta tus respuestas al contexto fitness del usuario.
Sé breve, útil y accionable.
`;

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const detectTrainingDays = (message) => {
  const match = message.match(/(\d+)\s*(dias|días)/i);

  if (!match) {
    return null;
  }

  const days = Number(match[1]);
  return Number.isNaN(days) ? null : days;
};

const buildResponse = (title, bullets, closing) => {
  const formattedBullets = bullets.map((item) => `• ${item}`).join('\n');
  return `${title}\n\n${formattedBullets}\n\n${closing}`;
};

const createOpenRouterClient = () => {
  if (!env.openRouterApiKey) {
    return null;
  }

  return new OpenAI({
    apiKey: env.openRouterApiKey,
    baseURL: 'https://openrouter.ai/api/v1',
  });
};

const callCloudflareAI = async (message) => {
  if (!env.cloudflareApiToken || !env.cloudflareAccountId) {
    return null;
  }

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${env.cloudflareAccountId}/ai/run/${env.cloudflareModel}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.cloudflareApiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: personalTrainerSystemPrompt },
          { role: 'user', content: message },
        ],
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw createHttpError(errorText || 'Cloudflare AI devolvió un error.', 502);
  }

  const data = await response.json();
  const output = data?.result?.response || data?.result?.output_text || data?.result?.text;

  if (!output || typeof output !== 'string') {
    throw createHttpError('Cloudflare AI devolvió una respuesta vacía.', 502);
  }

  return output.trim();
};

const buildDemoReply = (message) => {
  const normalized = message.toLowerCase();
  const trainingDays = detectTrainingDays(message);

  if (trainingDays) {
    const splitRecommendation =
      trainingDays <= 3
        ? 'Te conviene una estructura full body o torso/pierna para aprovechar cada sesión.'
        : 'Puedes usar una división upper/lower o push-pull-legs con volumen moderado.';

    return buildResponse(
      'Análisis rápido de tu caso',
      [
        `Si entrenas ${trainingDays} días por semana, la clave es priorizar ejercicios base y buena recuperación.`,
        splitRecommendation,
        'Mantén 8-12 series semanales por grupo muscular como referencia inicial si tu objetivo es recomposición o hipertrofia.',
        'Añade 2-3 sesiones breves de cardio zone 2 si tu foco principal es salud cardiovascular o pérdida de grasa.',
      ],
      'Si quieres, te propongo una rutina semanal exacta según esos días y tu objetivo.',
    );
  }

  if (normalized.includes('grasa') || normalized.includes('definir')) {
    return buildResponse(
      'Para perder grasa sin sacrificar músculo, esto sería mi prioridad:',
      [
        'Déficit calórico moderado, evitando recortes agresivos que empeoren recuperación y adherencia.',
        'Proteína alta en cada comida para preservar masa muscular y controlar hambre.',
        'Entrenamiento de fuerza 3-5 días por semana con progresión básica en cargas o repeticiones.',
        'Cardio complementario, no excesivo: 2-4 sesiones según tiempo disponible y fatiga.',
      ],
      'Si me dices tu peso, altura, edad y cuántos días entrenas, te doy una estrategia más precisa.',
    );
  }

  if (normalized.includes('musculo') || normalized.includes('masa')) {
    return buildResponse(
      'Si tu objetivo es ganar masa muscular, empezaría por aquí:',
      [
        'Usa un superávit ligero para ganar músculo minimizando la ganancia de grasa.',
        'Prioriza ejercicios multiarticulares y lleva un registro simple de cargas, repeticiones y descanso.',
        'Asegura sueño de calidad y suficiente recuperación entre sesiones duras.',
        'Distribuye la proteína de forma consistente durante el día para mejorar adherencia y rendimiento.',
      ],
      'Si quieres, te armo una propuesta de volumen semanal y división de entrenamiento según tu nivel.',
    );
  }

  if (normalized.includes('rutina') || normalized.includes('entreno')) {
    return buildResponse(
      'Una base sólida de rutina sería esta:',
      [
        'Empieza con 3-4 sesiones semanales para sostener técnica, adherencia y recuperación.',
        'Combina fuerza de tren superior, tren inferior y al menos una sesión full body o de acondicionamiento.',
        'Incluye movilidad y trabajo de core para mejorar control y tolerancia de carga.',
        'No cambies la rutina cada semana; deja 4-6 semanas para medir progreso real.',
      ],
      'Si me dices cuántos días entrenas y tu objetivo, te organizo una rutina semanal exacta.',
    );
  }

  if (normalized.includes('dieta') || normalized.includes('comida') || normalized.includes('nutric')) {
    return buildResponse(
      'A nivel nutricional, esta sería una base práctica y sostenible:',
      [
        'Proteína magra en cada comida principal para favorecer saciedad y recuperación.',
        'Carbohidratos ajustados a tu nivel de entrenamiento, priorizando digestión y adherencia.',
        'Grasas saludables sin caer en extremos ni restricciones innecesarias.',
        'Hidratación y sodio adecuados, sobre todo si entrenas intenso o sudas mucho.',
      ],
      'Si quieres, te doy un ejemplo simple de menú diario según pérdida de grasa o ganancia muscular.',
    );
  }

  return buildResponse(
    'Para ayudarte bien como coach fitness, necesito una base mínima:',
    [
      'Tu objetivo principal: perder grasa, ganar músculo, mantenimiento o rendimiento.',
      'Cuántos días entrenas realmente por semana.',
      'Tu nivel actual y si entrenas en gimnasio o en casa.',
      'Si la consulta es sobre rutina, dieta, progreso o recuperación.',
    ],
    'Respóndeme con esos datos y te doy una recomendación mucho más útil y personalizada.',
  );
};

const openAiClient = env.openAiApiKey
  ? new OpenAI({
      apiKey: env.openAiApiKey,
    })
  : null;

const openRouterClient = createOpenRouterClient();

const generateProviderReply = async (message) => {
  if (env.aiProvider === 'cloudflare') {
    const cloudflareReply = await callCloudflareAI(message);
    if (cloudflareReply) {
      return cloudflareReply;
    }
  }

  const client = env.aiProvider === 'openai' ? openAiClient : openRouterClient;
  const model = env.aiProvider === 'openai' ? env.openAiModel : env.openRouterModel;

  if (!client) {
    throw createHttpError(`No hay credenciales configuradas para el proveedor ${env.aiProvider}.`, 500);
  }

  const response = await client.responses.create({
    model,
    input: [
      {
        role: 'system',
        content: [{ type: 'input_text', text: personalTrainerSystemPrompt }],
      },
      {
        role: 'user',
        content: [{ type: 'input_text', text: message }],
      },
    ],
  });

  const outputText = response.output_text?.trim();

  if (!outputText) {
    throw createHttpError(`${env.aiProvider} devolvió una respuesta vacía.`, 502);
  }

  return outputText;
};

export const generateChatReply = async (message) => {
  if (env.demoMode) {
    return buildDemoReply(message);
  }

  try {
    return await generateProviderReply(message);
  } catch (error) {
    if (error.statusCode) {
      throw error;
    }

    if (env.demoMode) {
      return buildDemoReply(message);
    }

    throw createHttpError(error.message || `No se pudo obtener respuesta desde ${env.aiProvider}.`, 502);
  }
};