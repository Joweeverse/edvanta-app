import { avatarUrl } from '../src/utils/avatar';
import { uploadAvatar, removeAvatar } from '../src/services/AvatarService';

test('avatarUrl: null bila tanpa foto atau tanpa id', () => {
  expect(avatarUrl(null, 'https://x/api')).toBeNull();
  expect(avatarUrl({ id: 'u1', avatar: '' }, 'https://x/api')).toBeNull();
  expect(avatarUrl({ avatar: 'a.jpg' }, 'https://x/api')).toBeNull();
});

test('avatarUrl: membentuk alamat berkas dan meng-encode nama berkas', () => {
  expect(avatarUrl({ id: 'u1', avatar: 'foto saya_ab12.jpg' }, 'https://x/api'))
    .toBe('https://x/api/files/users/u1/foto%20saya_ab12.jpg');
});

test('removeAvatar mengirim avatar: null dengan Bearer', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve('{"id":"u1","avatar":""}') }));
  const r = await removeAvatar('TOK', 'u1');
  const [url, opts] = fetch.mock.calls[0];
  expect(url).toMatch(/\/auth\/records\/u1$/);
  expect(opts.method).toBe('PATCH');
  expect(opts.headers.Authorization).toBe('Bearer TOK');
  expect(JSON.parse(opts.body)).toEqual({ avatar: null });
  expect(r.avatar).toBe('');
});

test('removeAvatar: error server menjadi pesan', async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 403, text: () => Promise.resolve('{"message":"Dilarang"}') }));
  await expect(removeAvatar('T', 'u1')).rejects.toThrow('Dilarang');
});

class FakeXHR {
  open(m, u) { this.m = m; this.u = u; this.h = {}; }
  setRequestHeader(k, v) { this.h[k] = v; }
  send(body) { FakeXHR.last = this; this.body = body; this.status = FakeXHR.status; this.responseText = FakeXHR.text; setTimeout(() => this.onload(), 0); }
}

test('uploadAvatar memakai PATCH multipart dan mengembalikan record', async () => {
  global.XMLHttpRequest = FakeXHR;
  FakeXHR.status = 200; FakeXHR.text = '{"id":"u1","avatar":"a_x.jpg"}';
  const r = await uploadAvatar('TOK', 'u1', { uri: 'file:///a.jpg', name: 'a.jpg', mimeType: 'image/jpeg' });
  expect(r.avatar).toBe('a_x.jpg');
  expect(FakeXHR.last.m).toBe('PATCH');
  expect(FakeXHR.last.u).toMatch(/\/auth\/records\/u1$/);
  expect(FakeXHR.last.h.Authorization).toBe('Bearer TOK');
});

test('uploadAvatar: pesan error dari server ditampilkan', async () => {
  global.XMLHttpRequest = FakeXHR;
  FakeXHR.status = 400; FakeXHR.text = '{"message":"gagal","data":{"avatar":{"message":"Berkas terlalu besar."}}}';
  await expect(uploadAvatar('T', 'u1', { uri: 'x' })).rejects.toThrow('Berkas terlalu besar.');
});
