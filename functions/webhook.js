// /functions/webhook.js
export async function onRequestPost(context) {
  const { request, env } = context;
  const CF_CLIENT_SECRET = env.CF_CLIENT_SECRET;

  if (!CF_CLIENT_SECRET) return new Response('misconfigured', { status: 500 });

  const ts = request.headers.get('x-webhook-timestamp') || '';
  const signature = request.headers.get('x-webhook-signature') || '';

  const rawBody = await request.text();

  if (!ts || !signature) {
    return new Response('missing headers', { status: 400 });
  }

  try {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(CF_CLIENT_SECRET);
    const key = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const data = encoder.encode(ts + rawBody);
    const macBuffer = await crypto.subtle.sign('HMAC', key, data);
    const macBytes = new Uint8Array(macBuffer);

    // base64 encode
    let binary = '';
    for (let i = 0; i < macBytes.byteLength; i++) binary += String.fromCharCode(macBytes[i]);
    const gen = btoa(binary);

    if (gen !== signature) {
      console.warn('Webhook invalid signature', { gen, signature });
      return new Response('invalid signature', { status: 403 });
    }

    // Signature valid — handle the event
    const event = JSON.parse(rawBody);
    console.log('WEBHOOK EVENT (production):', event);

    // IMPORTANT (production): idempotency — ensure you don't process same event twice.
    // Ideally persist event.order_id / event.event_id in a DB or KV and check before processing.
    // For now, we acknowledge receipt.
    return new Response('ok', { status: 200 });

  } catch (err) {
    console.error('webhook verification error', err);
    return new Response('error', { status: 500 });
  }
}
