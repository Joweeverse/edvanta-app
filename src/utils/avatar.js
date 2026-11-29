// URL foto profil pengguna di server (null bila belum punya foto).
// Mendukung record dari /auth/records maupun hasil expand=user.
export function avatarUrl(user, apiUrl) {
  if (!user || !user.id || typeof user.avatar !== 'string' || !user.avatar) return null;
  return `${apiUrl}/files/users/${user.id}/${encodeURIComponent(user.avatar)}`;
}
