# Lari Kampung

Game larian 3D bertemakan kampung, untuk 1 atau 2 pemain. Dimainkan dalam browser dengan badan, isyarat tangan (melalui webcam) atau papan kekunci.

## Cuba di komputer sendiri

```
python3 -m http.server 8000
```

Kemudian buka http://localhost:8000. Kamera hanya berfungsi pada `localhost` atau alamat `https`.

## Terbitkan dengan GitHub Pages

1. Buka **Settings → Pages** dalam repo ini.
2. Pada **Source**, pilih **Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, kemudian tekan **Save**.

## Kamera dan data

- Gambar kamera diproses dalam browser pemain dan tidak dihantar ke mana-mana.
- Nama pemain dan markah disimpan dalam browser itu sahaja.
- Fon dimuat turun daripada Google Fonts.

## Fail

| Fail | Kegunaan |
|---|---|
| `index.html` | Halaman, menu dan gaya |
| `main.js` | Aliran permainan, fizik, kamera, markah dan bunyi |
| `kampung.js`, `jalan.js` | Persekitaran kampung dan jenis jalan |
| `watak.js`, `adik.js`, `muka.js` | Gerakan, watak dan mimik muka |
| `mutu.js` | Pilih tahap grafik (ringan, sedang, cantik) ikut peranti |
| `baju.js`, `ringan.js` | Bentuk watak, baju dan rambut: set penuh dan set ringan |
| `tebuan.js` | Tebuan |
| `bentuk.js` | Bentuk dan bahan asas |
| `badan.js`, `m-*.js` | Pengesanan badan dan tangan |

## Perisian pihak ketiga

- [three.js](https://threejs.org) r158, lesen MIT
- [MediaPipe](https://github.com/google-ai-edge/mediapipe), lesen Apache 2.0
