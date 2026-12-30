// Puts the company together from its config and the environment. Used by both servers.
import { createCompany } from '../core/company.mjs';
import { createApi } from '../core/api.mjs';
import { geminiClient } from '../core/gemini.mjs';
import { gmailClient } from '../core/gmail.mjs';

export async function open({ cfg, store, env, channel }) {
  await store.init();
  const ai = geminiClient({ key: env.GEMINI_API_KEY, ai: { ...cfg.company.ai, ...(env.GEMINI_MODEL ? { model: env.GEMINI_MODEL } : {}) } });
  const gmail = gmailClient({ clientId: env.GMAIL_CLIENT_ID, clientSecret: env.GMAIL_CLIENT_SECRET, refreshToken: env.GMAIL_REFRESH_TOKEN, ownerEmail: env.OWNER_EMAIL });
  const company = createCompany({ cfg, store, ai, gmail, channel });
  return { company, api: createApi({ company, passcode: env.OWNER_PASSCODE }) };
}
