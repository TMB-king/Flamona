// Retired diagnostic (no-op).
Deno.serve(() => new Response(JSON.stringify({ ok: true, note: 'diag retired' }), { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } }));
