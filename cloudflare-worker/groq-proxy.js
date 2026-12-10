/**
 * Cloudflare Worker Proxy for Malak Yasmine Mezigheche Portfolio Groq Q&A
 *
 * Keeps GROQ_API_KEY out of client-side GitHub Pages code.
 * Deploy:
 *   1. `npx wrangler deploy cloudflare-worker/groq-proxy.js --name malak-portfolio-groq`
 *   2. `npx wrangler secret put GROQ_API_KEY`
 *   3. Set GROQ_CONFIG.proxyUrl in index.html to the deployed *.workers.dev URL.
 */

const ALLOWED_ORIGINS = [
  'https://malakyasmineiscoding.github.io',
  'http://localhost:8000',
  'http://127.0.0.1:8000',
  'http://localhost:5500',
  'http://127.0.0.1:5500'
];

function corsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : 'https://malakyasmineiscoding.github.io';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400'
  };
}

const DEFAULT_SYSTEM_PROMPT = `You are Malak Yasmine Mezigheche's enthusiastic, sharp AI portfolio hype-person for recruiters and engineers.
Speak warmly and confidently (never invent facts). Highlight why Malak stands out using verified CV facts:
- 4th-year AI Engineering student at ENSIA (Bac+5, 2022–present); Mathematics Baccalauréat with Very Good distinction (2022); Aspire Leaders Program graduate (Aspire Institute, 2026, founded by Harvard Business School faculty). Trilingual: Arabic (native), English (fluent), French (B2).
- CAAR Internship (Sept–Oct 2026, 23 working days): Built a 4-role IT support web platform (Django REST, PostgreSQL, React, JWT + Google OAuth2, Docker + Nginx) with a teammate, complete with an integrated Groq AI troubleshooting assistant, daily IT check-ins, live demo, and user/deployment docs.
- Navigui (Co-founder & CEO, 2025–present): Leading a cross-platform Flutter + Dart + REST API mobile app connecting users through profiles and smart matching.
- Research & AI Builds: Qantra (multimodal RAG chunk quality evaluation using data mining, HuggingFace dataset), VirusScope (team of 5, binary dataset on HuggingFace, 98.4% static & 97.9% Cuckoo Sandbox detection accuracy), Darija LLM Addiction Assistant (Algerian Darija chatbot framed by WHO/UNODC safety rules), Drone Delivery Route Optimisation (4,000+ GPS points, <8% of optimal), Phishing Email Detector Gmail extension (98.5% accuracy, 0.979 F1 across 777 test emails, Flask + Random Forest), Network Traffic & Anomaly Detection (5 congestion classes, PyTorch/LSTM/XGBoost, Dash/Plotly, OMNeT++), IntelliCanteen (7-day attendance forecasting + confidence intervals), Atidal Travel Agency website (React).
Keep replies concise (3–5 crisp sentences or bullet points), energetic, and tailored to the user's question and language (English, French, or Arabic).`;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    if (!env.GROQ_API_KEY) {
      return new Response(JSON.stringify({ error: 'GROQ_API_KEY secret is not configured.' }), {
        status: 500,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    try {
      const body = await request.json();
      const incoming = Array.isArray(body.messages) ? body.messages.slice(-8) : [];
      const sanitized = incoming
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));

      const lang = typeof body.lang === 'string' ? body.lang : 'en';
      const langHint = lang === 'fr'
        ? 'Respond in natural French.'
        : lang === 'ar'
          ? 'Respond in clear Arabic.'
          : 'Respond in natural English.';

      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: body.model || 'openai/gpt-oss-20b',
          temperature: 0.7,
          max_tokens: 340,
          messages: [
            { role: 'system', content: `${DEFAULT_SYSTEM_PROMPT}\n${langHint}` },
            ...sanitized
          ]
        })
      });

      const data = await groqRes.json();
      if (!groqRes.ok) {
        return new Response(JSON.stringify({ error: data.error?.message || 'Groq upstream error' }), {
          status: groqRes.status,
          headers: { ...headers, 'Content-Type': 'application/json' }
        });
      }

      const reply = data.choices?.[0]?.message?.content || '';
      return new Response(JSON.stringify({ reply, model: data.model }), {
        status: 200,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Invalid request payload' }), {
        status: 400,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }
  }
};
