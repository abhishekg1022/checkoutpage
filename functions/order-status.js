// /functions/order-status.js
export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const orderId = url.searchParams.get('order_id');

  if (!orderId) return new Response(JSON.stringify({ error: 'order_id required' }), { status: 400 });

  const CF_CLIENT_ID = env.CF_CLIENT_ID;
  const CF_CLIENT_SECRET = env.CF_CLIENT_SECRET;
  const API_BASE = 'https://api.cashfree.com/pg';

  if (!CF_CLIENT_ID || !CF_CLIENT_SECRET) return new Response(JSON.stringify({ error: 'misconfigured' }), { status: 500 });

  try {
    const cfRes = await fetch(`${API_BASE}/orders/${encodeURIComponent(orderId)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-client-id': CF_CLIENT_ID,
        'x-client-secret': CF_CLIENT_SECRET,
        'x-api-version': '2025-01-01'
      }
    });

    const json = await cfRes.json();
    return new Response(JSON.stringify(json), { status: cfRes.ok ? 200 : 502, headers: { 'Content-Type': 'application/json' }});
  } catch (err) {
    console.error('order-status error', err);
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
}
