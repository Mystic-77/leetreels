// Fills the topbar account link: "sign in" when logged out, the user's name
// (linking to their profile) when logged in.
async function api(path, method = 'GET', body) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error((data && data.error) || 'request failed');
  return data;
}

async function initAccountLink() {
  const link = document.getElementById('account-link');
  if (!link) return;
  try {
    const me = await api('/api/me');
    if (me) {
      link.textContent = me.displayName;
      link.href = '/profile.html';
    }
  } catch (e) { /* leave as "sign in" */ }
}
initAccountLink();
