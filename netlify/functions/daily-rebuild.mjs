// Scheduled function: triggers a daily site rebuild via the Netlify build hook
// so new photos from photo.longwalkhome.net's feed get picked up without a push.
//
// Schedule: 15:00 UTC daily (8am Pacific in summer, 7am in winter).
// The hook URL lives in the NETLIFY_BUILD_HOOK env var (Netlify UI →
// Site configuration → Environment variables). Never commit the URL.

export default async () => {
  const hook = process.env.NETLIFY_BUILD_HOOK;
  if (!hook) {
    console.error('NETLIFY_BUILD_HOOK env var is not set; skipping rebuild.');
    return new Response('missing hook', { status: 500 });
  }
  const res = await fetch(hook, { method: 'POST' });
  console.log(`build hook POST -> ${res.status}`);
  return new Response(`triggered: ${res.status}`, { status: res.ok ? 200 : 502 });
};

export const config = {
  schedule: '0 15 * * *',
};
