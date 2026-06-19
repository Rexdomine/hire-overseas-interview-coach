function naturalOpeningScript(problem) {
  const cleanProblem = String(problem || '').trim() || 'this backend task';
  return `Okay, I’m reading this as a practical backend implementation task. The main thing I want to do first is keep the scope clear: I’ll identify the core workflow, define the data shape, expose only the endpoints needed for the happy path, then cover the obvious failure cases with validation and tests. For this specific prompt — ${cleanProblem.slice(0, 260)} — I’ll start with the simplest working version so I can prove the behavior end to end, then I’ll mention what I would harden for production if there’s time.`;
}

function structuredCodexPrompt(problem, techStack, main) {
  const cleanProblem = String(problem || '').trim() || 'Build the requested backend API.';
  const stack = String(techStack || '').trim() || 'FastAPI, Pydantic, and pytest';
  return `Build a minimal but interview-ready implementation for this problem.\n\nProblem:\n${cleanProblem}\n\nPreferred stack:\n${stack}\n\nImplementation instructions:\n- Use a clean FastAPI structure with Pydantic request/response models.\n- Keep the MVP focused on the core ${main || 'workflow'} first; do not overbuild unrelated features.\n- Add clear validation for required fields and invalid states.\n- Separate route handling from business logic where practical so I can explain the design.\n- Use simple in-memory storage unless the prompt specifically requires a database.\n- Return proper HTTP status codes for success, invalid input, and not-found cases.\n- Include focused pytest/FastAPI TestClient tests for the happy path and key edge cases.\n- Keep the code readable and easy for me to explain out loud during a live interview.`;
}

function fallbackSolution(problem, techStack) {
  const p = String(problem || '').toLowerCase();
  const isAi = ['ai', 'chatbot', 'llm', 'summar', 'document', 'recommendation'].some(w => p.includes(w));
  const isWebhook = ['webhook', 'event', 'callback', 'payment', 'stripe', 'third-party'].some(w => p.includes(w));
  let main = 'request';
  if (p.includes('ticket')) main = 'ticket';
  else if (p.includes('task')) main = 'task';
  else if (p.includes('course') || p.includes('student')) main = 'student/course record';
  else if (p.includes('order')) main = 'order';
  else if (p.includes('document')) main = 'document job';
  const slug = `${main.replace(/\//g, '-').replace(/\s+/g, '-')}s`;
  const endpoints = [
    `POST /${slug} - create a new ${main} with validation`,
    `GET /${slug} - list records for demo/testing`,
    `GET /${slug}/{id} - fetch one record or return 404`,
    `PATCH /${slug}/{id} - update allowed fields/status`
  ];
  if (isWebhook) endpoints.unshift('POST /webhooks/events - receive external event, validate event_id, process idempotently');
  if (isAi) endpoints.push('POST /ai/respond - run provider interface/stub and store response');
  return {
    source: 'Vercel Safety Fallback Engine',
    problem_understanding: `We need to build an API-first MVP for this problem: ${String(problem || '').slice(0, 600)}`,
    opening_script: naturalOpeningScript(problem),
    clarifying_questions: ['Who are the main users of this workflow?', 'What is the single most important happy path to finish during this assessment?', 'Is in-memory storage acceptable for the demo, or should I use SQLite?', 'Should authentication/roles be implemented now or discussed as production hardening?'],
    assumptions_to_state: ['I’ll build an API-first MVP.', 'I’ll use in-memory storage for speed unless persistence is required.', 'I’ll keep auth/RBAC as production hardening unless requested.'],
    mvp_scope: [`Create and store a ${main}.`, `List and retrieve ${main}s.`, 'Validate required fields.', 'Handle not-found and invalid input.', 'Demo the flow in Swagger.'],
    recommended_entities: [`${main} - id, title/name, description, status, created_at, updated_at`, 'AuditLog - id, action, record_id, created_at'],
    api_endpoints: endpoints,
    implementation_steps: ['Define Pydantic request/response schemas in app/schemas.py.', 'Create repository methods for create/list/get/update.', 'Create service methods for business rules and validation.', 'Wire FastAPI routes in app/main.py.', 'Run uvicorn and test in /docs.', 'Add focused pytest tests or manual Swagger steps.'],
    codex_start_prompt: structuredCodexPrompt(problem, techStack, main),
    test_plan: ['Create valid record and confirm ID is returned.', 'List records and confirm created item appears.', 'Fetch missing ID and expect 404.', 'Submit invalid payload and expect 422/400.', 'Update status/fields and confirm response changes.'],
    codex_test_prompt: 'Generate 5 focused pytest/FastAPI TestClient tests for the implemented core workflow: happy path, list/get, missing record, invalid input, and update behavior. Keep tests short and runnable with pytest -q.',
    review_prompt: 'Review this implementation for correctness, API validation, not-found handling, security basics, and production-readiness. Suggest only small fixes suitable for a live interview MVP.',
    what_to_say_while_building: ['I’m keeping HTTP, business logic, and storage separate so the code is easy to test.', 'For the live demo, in-memory storage keeps us focused on the workflow.', 'I’m testing the happy path first, then the important edge cases.'],
    production_readiness: ['Add authentication and RBAC.', 'Replace in-memory storage with PostgreSQL and migrations.', 'Add structured logging, request IDs, CI tests, monitoring, and rate limiting.', 'Add secrets management and deployment hardening.'],
    final_summary_script: 'The core flow is working end to end. I kept the design simple with routes, schemas, service logic, and repository storage. I verified the happy path and key edge cases. For production, I would add auth/RBAC, PostgreSQL migrations, structured logs, CI, monitoring, rate limiting, and deployment hardening.',
    time_box_plan: ['0-5 min: clarify and define MVP.', '5-25 min: implement core endpoints.', '25-40 min: run Swagger/manual tests.', '40-55 min: add focused tests/review and final summary.'],
    danger_zones: ['Do not overbuild microservices.', 'Do not spend too long on auth unless requested.', 'Do not blindly paste AI code you cannot explain.', 'Do not finish without testing the core flow.']
  };
}

const REQUIRED_KEYS = ['source','problem_understanding','opening_script','clarifying_questions','assumptions_to_state','mvp_scope','recommended_entities','api_endpoints','implementation_steps','codex_start_prompt','test_plan','codex_test_prompt','review_prompt','what_to_say_while_building','production_readiness','final_summary_script','time_box_plan','danger_zones'];

function normalizeAiPayload(data, problem, techStack) {
  const fb = fallbackSolution(problem, techStack);
  const out = {};
  for (const key of REQUIRED_KEYS) {
    let value = data?.[key] ?? fb[key] ?? '';
    if (Array.isArray(value)) value = value.map(v => typeof v === 'object' ? Object.entries(v).map(([a,b]) => `${a}: ${b}`).join(' - ') : String(v));
    else if (value && typeof value === 'object') value = Object.entries(value).map(([a,b]) => `${a}: ${b}`);
    else value = String(value);
    out[key] = value;
  }
  out.source = 'Groot AI Brain — live intelligence route';
  const opening = String(out.opening_script || '').trim();
  if (opening.length < 220 || /^(I will|Let me|First,|Start by)/i.test(opening)) {
    out.opening_script = naturalOpeningScript(problem);
  }
  const codexPrompt = String(out.codex_start_prompt || '').trim();
  if (codexPrompt.length < 450 || !/Problem:/i.test(codexPrompt) || !/Implementation instructions:/i.test(codexPrompt)) {
    out.codex_start_prompt = structuredCodexPrompt(problem, techStack, 'workflow');
  }
  return out;
}

async function callVercelAi(problem, techStack) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 22000);
  try {
    const system = `You are Groot, Rex's live implementation-assessment coach. Return ONLY valid JSON with these exact keys: ${REQUIRED_KEYS.join(', ')}. Values must be strings or arrays of strings only, no nested objects.

Style requirements:
- opening_script must sound like Rex thinking out loud naturally, not a robotic one-liner. Write it as 3-5 conversational sentences in first person, confident and practical, like he is explaining his thought process off the top of his head.
- codex_start_prompt must be structured and intentional, not one sentence. Include: a short goal, a "Problem:" section quoting/summarizing the user's prompt, a "Preferred stack:" section, and 6-8 bullet implementation instructions. Keep it concise enough to paste live, but detailed enough that Rex looks like he knows exactly what he is asking Codex to build.
- Tailor the MVP, entities, API endpoints, test plan, Codex prompts, danger zones, and speaking scripts to the pasted problem.
- Avoid generic filler. Be practical and interview-ready.`;
    const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://hire-overseas-interview-coach.vercel.app',
        'X-Title': 'Hire Overseas Interview Coach'
      },
      body: JSON.stringify({
        model: process.env.INTERVIEW_COACH_MODEL || 'liquid/lfm-2.5-1.2b-instruct:free',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: `Tech stack: ${techStack || 'FastAPI + Pydantic + pytest'}\nProblem:\n${problem || ''}` }
        ],
        temperature: 0.2,
        max_tokens: 1400,
        response_format: { type: 'json_object' }
      }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!upstream.ok) return null;
    const data = await upstream.json();
    const text = data?.choices?.[0]?.message?.content || '';
    const cleaned = text.replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,'').trim();
    return normalizeAiPayload(JSON.parse(cleaned), problem, techStack);
  } catch (_) {
    clearTimeout(timer);
    return null;
  }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const directAi = await callVercelAi(req.body?.problem, req.body?.tech_stack);
  if (directAi) return res.status(200).json(directAi);

  const brainUrl = process.env.HERMES_BRAIN_URL;
  const brainToken = process.env.HERMES_BRAIN_TOKEN;
  if (!brainUrl) return res.status(200).json(fallbackSolution(req.body?.problem, req.body?.tech_stack));
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 55000);
    const upstream = await fetch(`${brainUrl.replace(/\/$/, '')}/coach`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Hermes-Brain-Token': brainToken || '' },
      body: JSON.stringify(req.body || {}),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!upstream.ok) {
      const fb = fallbackSolution(req.body?.problem, req.body?.tech_stack);
      fb.source = `Vercel Safety Fallback Engine (brain HTTP ${upstream.status})`;
      return res.status(200).json(fb);
    }
    const text = await upstream.text();
    res.status(200);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    return res.send(text);
  } catch (error) {
    const fb = fallbackSolution(req.body?.problem, req.body?.tech_stack);
    fb.source = `Vercel Safety Fallback Engine (brain error: ${error?.name || 'Error'})`;
    return res.status(200).json(fb);
  }
};
