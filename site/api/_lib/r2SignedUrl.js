import { createHash, createHmac } from 'node:crypto';

const DEFAULT_DOWNLOAD_TTL = 900;
const DEFAULT_EMAIL_TTL = 86400;
const MIN_TTL = 60;
const MAX_TTL = 604800;
const DEFAULT_FILENAME = 'The-Mog-Life-Manual.pdf';

function readEnv(env, name) {
  const value = env?.[name];
  return typeof value === 'string' ? value.trim() : '';
}

function hmac(key, value) {
  return createHmac('sha256', key).update(value, 'utf8').digest();
}

function sha256Hex(value) {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

function awsEncode(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) =>
    `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function encodePath(key) {
  return key
    .split('/')
    .filter(Boolean)
    .map((part) => awsEncode(part))
    .join('/');
}

function clampTtl(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(MAX_TTL, Math.max(MIN_TTL, parsed));
}

function amzDate(now) {
  return now.toISOString().replace(/[:-]|\.\d{3}/g, '');
}

function signingKey(secret, dateStamp, region) {
  const kDate = hmac(`AWS4${secret}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, 's3');
  return hmac(kService, 'aws4_request');
}

export function getR2Config(env = process.env) {
  const accountId = readEnv(env, 'R2_ACCOUNT_ID');
  const accessKeyId = readEnv(env, 'R2_ACCESS_KEY_ID');
  const secretAccessKey = readEnv(env, 'R2_SECRET_ACCESS_KEY');
  const bucket = readEnv(env, 'R2_BUCKET') || readEnv(env, 'R2_BUCKET_NAME');
  const objectKey =
    readEnv(env, 'R2_OBJECT_KEY') ||
    readEnv(env, 'R2_MANUAL_OBJECT_KEY') ||
    'manual/mog-life-manual.pdf';
  const endpoint =
    readEnv(env, 'R2_ENDPOINT') ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '');
  const filename = readEnv(env, 'R2_DOWNLOAD_FILENAME') || DEFAULT_FILENAME;

  if (!accessKeyId || !secretAccessKey || !bucket || !endpoint) {
    return null;
  }

  return {
    accessKeyId,
    secretAccessKey,
    bucket,
    objectKey,
    endpoint: endpoint.replace(/\/+$/, ''),
    filename,
    region: readEnv(env, 'R2_REGION') || 'auto',
  };
}

export function createPresignedGetUrl(config, { expiresIn, now = new Date() } = {}) {
  const ttl = clampTtl(expiresIn, DEFAULT_DOWNLOAD_TTL);
  const url = new URL(config.endpoint);
  const host = url.host;
  const canonicalUri = `/${awsEncode(config.bucket)}/${encodePath(config.objectKey)}`;
  const datetime = amzDate(now);
  const dateStamp = datetime.slice(0, 8);
  const credential = `${config.accessKeyId}/${dateStamp}/${config.region}/s3/aws4_request`;
  const disposition = `attachment; filename="${config.filename}"`;

  const query = {
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': credential,
    'X-Amz-Date': datetime,
    'X-Amz-Expires': String(ttl),
    'X-Amz-SignedHeaders': 'host',
    'response-content-disposition': disposition,
  };

  const canonicalQuery = Object.keys(query)
    .sort()
    .map((key) => `${awsEncode(key)}=${awsEncode(query[key])}`)
    .join('&');

  const canonicalRequest = [
    'GET',
    canonicalUri,
    canonicalQuery,
    `host:${host}\n`,
    'host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    datetime,
    `${dateStamp}/${config.region}/s3/aws4_request`,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const signature = createHmac('sha256', signingKey(config.secretAccessKey, dateStamp, config.region))
    .update(stringToSign, 'utf8')
    .digest('hex');

  return `${config.endpoint}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

function createLink(env, options, fallbackTtl, envName) {
  const config = getR2Config(env);
  if (!config) {
    const error = new Error('Manual download storage is not configured.');
    error.code = 'R2_UNCONFIGURED';
    throw error;
  }

  const expiresIn = clampTtl(
    options?.expiresIn ?? readEnv(env, envName),
    fallbackTtl
  );

  return {
    url: createPresignedGetUrl(config, { expiresIn, now: options?.now }),
    expiresIn,
  };
}

export function createManualDownloadLink(env = process.env, options = {}) {
  return createLink(env, options, DEFAULT_DOWNLOAD_TTL, 'R2_SIGNED_URL_TTL_SECONDS');
}

export function createManualEmailDownloadLink(env = process.env, options = {}) {
  return createLink(
    env,
    options,
    DEFAULT_EMAIL_TTL,
    'R2_EMAIL_SIGNED_URL_TTL_SECONDS'
  );
}
