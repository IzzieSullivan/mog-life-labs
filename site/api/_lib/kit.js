const KIT_API_BASE = 'https://api.kit.com/v4';

function readEnv(env, name) {
  const value = env?.[name];
  return typeof value === 'string' ? value.trim() : '';
}

function kitHeaders(apiKey) {
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Kit-Api-Key': apiKey,
  };
}

async function kitRequest(fetchImpl, apiKey, path, body) {
  const response = await fetchImpl(`${KIT_API_BASE}${path}`, {
    method: 'POST',
    headers: kitHeaders(apiKey),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = new Error('Kit request failed.');
    error.status = response.status;
    throw error;
  }

  return response.json().catch(() => ({}));
}

export async function subscribeManualLead(
  { email, firstName, downloadUrl, source: _source },
  env = process.env,
  fetchImpl = fetch
) {
  const apiKey = readEnv(env, 'KIT_API_KEY');
  if (!apiKey) {
    return { ok: false, skipped: true };
  }

  const fieldKey = readEnv(env, 'KIT_DOWNLOAD_URL_FIELD') || 'manual_download_url';
  const formId = readEnv(env, 'KIT_FORM_ID');
  const tagId = readEnv(env, 'KIT_TAG_ID');

  const subscriberPayload = {
    email_address: email,
    first_name: firstName || undefined,
    fields: {
      [fieldKey]: downloadUrl,
    },
  };

  const created = await kitRequest(fetchImpl, apiKey, '/subscribers', subscriberPayload);
  const subscriberId = created?.subscriber?.id;

  if (formId) {
    await kitRequest(fetchImpl, apiKey, `/forms/${formId}/subscribers`, {
      email_address: email,
    });
  }

  if (tagId) {
    await kitRequest(fetchImpl, apiKey, `/tags/${tagId}/subscribers`, {
      email_address: email,
    });
  }

  return {
    ok: true,
    subscriberId: subscriberId || null,
  };
}
