const BREVO_API_BASE = 'https://api.brevo.com/v3';
const MANUAL_PAGE_URL = 'https://www.moglifelabs.com/manual';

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
    'Hey,',
    '',
    "I originally started writing this for my coaching clients. It got a little out of hand, and now it's 122 pages.",
    '',
    `Download The Mog Life Manual: ${downloadUrl}`,
    '',
    "You don't have to read it cover to cover. Jump into whatever interests you and keep it around as a reference.",
    '',
    'If you know another guy who would get something out of it, send him to moglifelabs.com/manual while the launch edition is free.',
    '',
    "Hope you enjoy it. I'd love to hear what you think.",
    '',
    'Brian',
    '',
    'Mog Life Labs',
    '@MogLifeLabs',
  ].join('\n');

  const safeUrl = escapeHtml(downloadUrl);
  const htmlContent = [
    '<div style="font-family:Arial,sans-serif;color:#191A1A;line-height:1.55;">',
    '<p>Hey,</p>',
    "<p>I originally started writing this for my coaching clients. It got a little out of hand, and now it's 122 pages.</p>",
    `<p><a href="${safeUrl}" style="display:inline-block;padding:12px 18px;background:#E75615;color:#191A1A;font-weight:700;text-decoration:none;">Download The Mog Life Manual</a></p>`,
    "<p>You don't have to read it cover to cover. Jump into whatever interests you and keep it around as a reference.</p>",
    `<p>If you know another guy who would get something out of it, send him to <a href="${MANUAL_PAGE_URL}">moglifelabs.com/manual</a> while the launch edition is free.</p>`,
    "<p>Hope you enjoy it. I'd love to hear what you think.</p>",
    '<p>Brian</p>',
    '<p>Mog Life Labs<br>@MogLifeLabs</p>',
    '</div>',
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
