// functions/api/create-order.js
export async function onRequest(context) {
  const { request, env } = context;
  const method = request.method.toUpperCase();

  // Allowed origin = your Pages domain
  const ALLOWED_ORIGIN = 'https://checkout-55v.pages.dev';
  const CORS_HEADERS = {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Requested-With',
  };

  // OPTIONS preflight
  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }});
  }

  try {
    const body = await request.json().catch(() => ({}));
    // Log so you can find this entry in Pages Functions logs
    console.log('API create-order received:', JSON.stringify(body));
    const { order_id, order_amount, customer_details } = body || {};

    if (!order_id || !order_amount || !customer_details) {
      return new Response(JSON.stringify({ error: 'order_id, order_amount and customer_details are required' }), { status: 400, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }});
    }

    // Minimal stub response proving the route works
    const stub = {
      ok: true,
      message: 'api/create-order stub (route working). Replace with Cashfree logic.',
      payment_session_id: 'stub-' + Date.now()
    };

    return new Response(JSON.stringify(stub), { status: 200, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }});
  } catch (err) {
    console.error('api/create-order error', err);
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }});
  }
}
