const BREVO_API_BASE = 'https://api.brevo.com/v3';
const MANUAL_PAGE_URL = 'https://www.moglifelabs.com/manual';
const EMAIL_INTRO =
  "Hey — here's the manual. I originally wrote it for my coaching clients. I hope you find something in here that makes this whole thing easier (and more fun).";

function readEnv(env, name) {
  const value = env?.[name];
  return typeof value === 'string' ? value.trim() : '';
}

function positiveInt(value) {
  if (!/^[1-9]\d*$/.test(value)) return null;
  return Number(value);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function brevoHeaders(apiKey) {
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'api-key': apiKey,
  };
}

async function brevoRequest(fetchImpl, apiKey, path, body) {
  const response = await fetchImpl(`${BREVO_API_BASE}${path}`, {
    method: 'POST',
    headers: brevoHeaders(apiKey),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = new Error('Brevo request failed.');
    error.status = response.status;
    throw error;
  }

  return response;
}

function deliveryCopy(downloadUrl) {
  const textContent = [
    EMAIL_INTRO,
    '',
    `Download The Mog Life Manual: ${downloadUrl}`,
    '',
    `If it helps, feel free to share the manual page with a friend: ${MANUAL_PAGE_URL}`,
    '',
    '— Brian',
  ].join('\n');

  const safeUrl = escapeHtml(downloadUrl);
  const htmlContent = [
    `<p>${escapeHtml(EMAIL_INTRO)}</p>`,
    `<p>Download The Mog Life Manual: <a href="${safeUrl}">${safeUrl}</a></p>`,
    `<p>If it helps, feel free to share the manual page with a friend: <a href="${MANUAL_PAGE_URL}">${MANUAL_PAGE_URL}</a></p>`,
    '<p>— Brian</p>',
  ].join('');

  return { textContent, htmlContent };
}

export async function deliverManualLead(
  { email, downloadUrl, marketingOptIn = false },
  env = process.env,
  fetchImpl = fetch
) {
  const optedIn = marketingOptIn === true;
  const skippedMarketingState = optedIn ? 'not_confirmed' : 'not_requested';
  const apiKey = readEnv(env, 'BREVO_API_KEY');
  const senderEmail = readEnv(env, 'BREVO_SENDER_EMAIL');

  if (!apiKey || !senderEmail) {
    return {
      emailQueued: false,
      emailStatus: 'not_sent',
      marketingState: skippedMarketingState,
    };
  }

  const requestListId = positiveInt(readEnv(env, 'BREVO_REQUEST_LIST_ID'));
  const marketingListId = positiveInt(readEnv(env, 'BREVO_MARKETING_LIST_ID'));
  const doiTemplateId = positiveInt(readEnv(env, 'BREVO_DOI_TEMPLATE_ID'));
  const replyTo = readEnv(env, 'BREVO_REPLY_TO');
  const doiRedirectUrl = readEnv(env, 'BREVO_DOI_REDIRECT_URL');

  let marketingState = skippedMarketingState;

  try {
    const listIds = [];
    if (requestListId) listIds.push(requestListId);
    if (optedIn && marketingListId && !doiTemplateId) {
      listIds.push(marketingListId);
      marketingState = 'confirmation_requested';
    }

    const contactPayload = {
      email,
      updateEnabled: true,
    };
    if (listIds.length) contactPayload.listIds = listIds;

    await brevoRequest(fetchImpl, apiKey, '/contacts', contactPayload);

    if (optedIn && marketingListId && doiTemplateId) {
      const doiPayload = {
        email,
        includeListIds: [marketingListId],
        templateId: doiTemplateId,
      };
      if (doiRedirectUrl) doiPayload.redirectionUrl = doiRedirectUrl;
      await brevoRequest(
        fetchImpl,
        apiKey,
        '/contacts/doubleOptinConfirmation',
        doiPayload
      );
      marketingState = 'confirmation_requested';
    }
  } catch {
    if (optedIn) marketingState = 'not_confirmed';
  }

  let emailQueued = false;
  try {
    const { textContent, htmlContent } = deliveryCopy(downloadUrl);
    const emailPayload = {
      sender: { name: 'Brian Sullivan | Mog Life', email: senderEmail },
      to: [{ email }],
      subject: "Here's your Mog Life Manual",
      textContent,
      htmlContent,
    };
    if (replyTo) emailPayload.replyTo = { email: replyTo };

    await brevoRequest(fetchImpl, apiKey, '/smtp/email', emailPayload);
    emailQueued = true;
  } catch {
    emailQueued = false;
  }

  return {
    emailQueued,
    emailStatus: emailQueued ? 'accepted' : 'not_sent',
    marketingState,
  };
}
