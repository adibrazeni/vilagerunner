/* Tahap grafik: 0 ringan, 1 sedang, 2 cantik. Dipilih sekali semasa buka, ikut peranti atau pilihan pemain */
{
const baca = k => { try { return JSON.parse(localStorage.getItem('larikampung.' + k)); } catch { return null; } };
const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1, tel = ios || /Android|Mobile/.test(ua);
function agak() {
  let g = ''; try { const c = document.createElement('canvas'), x = c.getContext('webgl2') || c.getContext('webgl'), e = x.getExtension('WEBGL_debug_renderer_info'); g = String(x.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : x.RENDERER)); x.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
  const ram = navigator.deviceMemory || 8, teras = navigator.hardwareConcurrency || 4; self.KAD = g;
  if (/SwiftShader|llvmpipe|Basic Render|Software/i.test(g)) return 0;
  if (ios) return 1;
  if (tel) return ram <= 4 || teras <= 4 || /Mali-(T|G[357][0-7])|Adreno.*\b[3-6]\d\d|PowerVR/i.test(g) ? 0 : 1;
  if (/Apple M|Apple GPU|NVIDIA|GeForce|RTX|Radeon (RX|Pro)/i.test(g) && ram > 4) return 2;
  if (ram <= 4 || teras <= 4 || /Intel.*(HD|UHD) Graphics|Mali|Adreno/i.test(g)) return 0;
  return 1;
}
const url = new URLSearchParams(location.search).get('mutu'), pilih = url ?? baca('mutu'), auto = baca('mutuAuto'), sah = v => v === 0 || v === 1 || v === 2;
self.TEL = tel; self.IOS = ios; self.SENTUH = tel || matchMedia('(pointer: coarse)').matches;
self.MUTU_PILIH = pilih !== null && sah(+pilih) && pilih !== 'auto' ? +pilih : 'auto';
self.MUTU = self.MUTU_PILIH !== 'auto' ? self.MUTU_PILIH : sah(auto) ? auto : agak();
}
