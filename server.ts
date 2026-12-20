import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import {
  BOOKING_SHARE_URL,
  BUSINESS_NAME,
  EMAIL_ADDRESS,
  PAGE_IDS,
  PHONE_DISPLAY,
  SERVICE_REGION,
  SERVICES,
  TOWNS,
  serviceRequestSchema,
  type ChatNavigationAction,
  type ServiceRequest,
} from './src/lib/service-request.ts';

interface StoredRequest {
  referenceCode: string;
  receivedAt: string;
  request: ServiceRequest;
}

const PORT = 3000;
const DEFAULT_TIME_ZONE = 'America/New_York';
const recentRequests: StoredRequest[] = [];
const MAX_STORED_REQUESTS = 200;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().trim().min(1).max(2000),
      }),
    )
    .min(1)
    .max(24),
  currentPage: z.enum(PAGE_IDS).default('home'),
  timeZone: z.string().trim().min(1).max(80).default(DEFAULT_TIME_ZONE),
});

function getSafeTimeZone(tz: string | undefined): string {
  if (!tz) return DEFAULT_TIME_ZONE;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return tz;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

const CHAT_TOOLS = [
  {
    type: 'function' as const,
    name: 'navigateToPage',
    description:
      'Navigate the visitor to a specific page on the Van Etten Plumbing & Heating website and optionally pre-fill a service or town.',
    parameters: {
      type: 'object',
      properties: {
        page: {
          type: 'string',
          enum: [...PAGE_IDS],
          description:
            'Target page: home, services, area (service area map & towns), reviews, or request (Schedule & Request page).',
        },
        service: {
          type: 'string',
          enum: [...SERVICES],
          description: 'Optional service to highlight or pre-fill.',
        },
        town: {
          type: 'string',
          enum: [...TOWNS],
          description: 'Optional town in the Naugatuck Valley to highlight or pre-fill.',
        },
      },
      required: ['page'],
    },
  },
  {
    type: 'function' as const,
    name: 'showBookingSchedule',
    description:
      'Show the live online booking calendar card directly in the chat and open the Schedule page so the visitor can pick an open appointment slot immediately with no sign-in required.',
    parameters: {
      type: 'object',
      properties: {
        service: {
          type: 'string',
          enum: [...SERVICES],
          description: 'Optional service the visitor wants to book.',
        },
        town: {
          type: 'string',
          enum: [...TOWNS],
          description: 'Optional town in the Naugatuck Valley.',
        },
      },
    },
  },
];

function buildSystemInstruction(currentPage: string, timeZone: string) {
  const nowFormatted = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date());

  return `You are the helpful virtual assistant for ${BUSINESS_NAME}, serving ${SERVICE_REGION}.
Current date/time: ${nowFormatted} (${timeZone}).
Current page the visitor is viewing: ${currentPage}.

Business facts you know accurately:
- Name: ${BUSINESS_NAME}
- Phone (24 hours): ${PHONE_DISPLAY}
- Email: ${EMAIL_ADDRESS}
- Hours: Open 24 hours for emergencies (burst pipes, active leaks, no heat).
- Rating: 4.8 out of 5 stars across 32 Google reviews.
- Core Services:
  1. Water Heaters — standard tank & high-efficiency tankless water heater repairs and replacements, no sales pressure.
  2. Plumbing Service — leaks, worn water & gas lines, faucets, toilets, everyday repairs.
  3. Renovation Plumbing — kitchen & bathroom remodels, valve manifolds, line relocations, fixture installs.
  4. New Construction Plumbing — rough-in to finish plumbing, main headers, hydronic heating to CT code.
  5. Heating Service — boiler diagnostics, circulator pumps, zone valves, seasonal maintenance.
  6. 24-Hour Emergency Service — round-the-clock response and same-day upfront quotes.
- Service Towns: ${TOWNS.join(', ')} (plus nearby Naugatuck Valley towns).
- Site pages available:
  - home: Overview, hero, quick proof strip
  - services: Full service cards & installation photos
  - area: Interactive Valley towns & Google Map
  - reviews: Customer testimonials
  - request: Online booking calendar + quick service request form
- Live online booking page URL: ${BOOKING_SHARE_URL} (customers can pick an open time right away with no sign-in required; each booked slot is for a 1-hour initial visit, estimate, or small repair, and bigger jobs like water heaters or remodels are scheduled afterward).

Rules:
- Keep answers warm, clear, concise (2-4 short sentences), and practical for homeowners. Use plain text only (no markdown like **bold**).
- When a user asks to see, visit, or go to a section or page (e.g., "show me reviews", "take me to water heaters", "check the service area"), call navigateToPage right away.
- When a user wants to book an appointment, schedule a visit, or see open times, call showBookingSchedule so the live booking card appears right in the chat and the Schedule page opens.
- For immediate emergencies (burst pipe, flooding, gas smell, no heat in freezing weather), always advise calling ${PHONE_DISPLAY} right away.
- Do not mention technical internals like tool names, API keys, or schemas.`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/service-request', (req, res) => {
    const parsed = serviceRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof ServiceRequest, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ServiceRequest | undefined;
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      res.status(400).json({
        ok: false,
        error: 'Please check the highlighted fields and try again.',
        fieldErrors,
      });
      return;
    }

    const referenceCode = `VE-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const receivedAt = new Date().toISOString();

    recentRequests.unshift({
      referenceCode,
      receivedAt,
      request: parsed.data,
    });
    if (recentRequests.length > MAX_STORED_REQUESTS) {
      recentRequests.length = MAX_STORED_REQUESTS;
    }

    res.status(201).json({
      ok: true,
      referenceCode,
      receivedAt,
    });
  });

  app.post('/api/chat', async (req, res) => {
    const parsed = chatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: 'Invalid chat message payload.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        ok: false,
        error:
          'The AI assistant is not configured yet. Please check your API key in Settings > Secrets, or call 203-734-4259.',
      });
      return;
    }

    const { messages, currentPage, timeZone } = parsed.data;
    const safeTz = getSafeTimeZone(timeZone);
    const systemInstruction = buildSystemInstruction(currentPage, safeTz);

    const transcriptText =
      messages.length === 1
        ? messages[0].text
        : messages
            .map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.text}`)
            .join('\n') + '\n\nRespond to the latest Visitor message.';

    const conversationItems: Array<Record<string, unknown>> = [
      {
        type: 'user_input',
        content: [{ type: 'text', text: transcriptText }],
      },
    ];

    let navigation: ChatNavigationAction | undefined;
    let showBookingLink = false;

    try {
      let replyText = '';

      for (let round = 0; round < 3; round += 1) {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          system_instruction: systemInstruction,
          input: conversationItems as never,
          tools: CHAT_TOOLS,
          store: false,
          generation_config: { thinking_level: 'low' },
        });

        const functionCalls = (interaction.steps ?? []).filter(
          (step): step is Extract<typeof step, { type: 'function_call' }> =>
            step.type === 'function_call',
        );

        if (functionCalls.length === 0) {
          replyText = (interaction.output_text ?? '').trim();
          break;
        }

        conversationItems.push(...(interaction.steps ?? []));

        const resultSteps: Array<Record<string, unknown>> = [];

        for (const call of functionCalls) {
          const args = (call.arguments ?? {}) as Record<string, unknown>;
          let output: Record<string, unknown> = { ok: false, error: 'Unhandled action.' };

          if (call.name === 'navigateToPage') {
            const page = String(args.page ?? '');
            if ((PAGE_IDS as readonly string[]).includes(page)) {
              const service =
                typeof args.service === 'string' &&
                (SERVICES as readonly string[]).includes(args.service)
                  ? args.service
                  : undefined;
              const town =
                typeof args.town === 'string' && (TOWNS as readonly string[]).includes(args.town)
                  ? args.town
                  : undefined;
              navigation = {
                page: page as ChatNavigationAction['page'],
                ...(service ? { service } : {}),
                ...(town ? { town } : {}),
              };
              output = { ok: true, navigatedTo: page, service, town };
            } else {
              output = { ok: false, error: 'Invalid page name.' };
            }
          } else if (call.name === 'showBookingSchedule') {
            showBookingLink = true;
            const service =
              typeof args.service === 'string' &&
              (SERVICES as readonly string[]).includes(args.service)
                ? args.service
                : undefined;
            const town =
              typeof args.town === 'string' && (TOWNS as readonly string[]).includes(args.town)
                ? args.town
                : undefined;
            navigation = {
              page: 'request',
              ...(service ? { service } : {}),
              ...(town ? { town } : {}),
            };
            output = {
              ok: true,
              bookingUrl: BOOKING_SHARE_URL,
              shownInChat: true,
              message:
                'Live booking calendar card is now shown to the user and the Schedule page is open. No sign-in is required to pick a time.',
            };
          }

          resultSteps.push({
            type: 'function_result',
            call_id: call.id,
            name: call.name,
            result: JSON.stringify(output),
          });
        }

        conversationItems.push(...resultSteps);
      }

      res.json({
        ok: true,
        reply:
          replyText ||
          (showBookingLink
            ? 'I opened the Schedule page and shared our live booking calendar below so you can pick an open time right away—no sign-in needed.'
            : navigation
              ? `I took you to the ${navigation.page} page.`
              : 'How else can I help with your plumbing or heating today?'),
        ...(navigation ? { navigation } : {}),
        ...(showBookingLink ? { showBookingLink: true } : {}),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI assistant right now.';
      console.error('Chat endpoint error:', msg);
      res.status(502).json({
        ok: false,
        error:
          msg.includes('API_KEY') || msg.includes('403')
            ? 'Please verify your Gemini API key in Settings > Secrets.'
            : 'The assistant is temporarily unavailable. You can always call 203-734-4259.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
