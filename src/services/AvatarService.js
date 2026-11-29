import { API_URL } from '../config';

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

function messageOf(data, status) {
  const field = data && data.data && data.data.avatar && data.data.avatar.message;
  return field || (data && (data.error || data.message)) || `Permintaan gagal (${status})`;
}

// Unggah foto profil (multipart). Memakai XMLHttpRequest karena fetch + FormData berkas
// di React Native/Expo Go tidak selalu didukung. asset: hasil DocumentPicker.
export function uploadAvatar(token, userId, asset) {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('avatar', {
      uri: asset.uri,
      name: asset.name || asset.fileName || 'avatar.jpg',
      type: asset.mimeType || 'image/jpeg',
    });
    const xhr = new XMLHttpRequest();
    xhr.open('PATCH', `${API_URL}/auth/records/${userId}`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.timeout = 30000;
    xhr.onload = () => {
      let data = null;
      try { data = xhr.responseText ? JSON.parse(xhr.responseText) : null; } catch { data = null; }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(messageOf(data, xhr.status)));
    };
    xhr.onerror = () => reject(new Error('Tidak dapat terhubung ke server'));
    xhr.ontimeout = () => reject(new Error('Koneksi terlalu lama, coba lagi'));
    xhr.send(form);
  });
}

// Hapus foto: kembali ke tampilan inisial.
export async function removeAvatar(token, userId) {
  let res;
  try {
    res = await fetch(`${API_URL}/auth/records/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ avatar: null }),
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server');
  }
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) throw new Error(messageOf(data, res.status));
  return data;
}
