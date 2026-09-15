# Flamona — motion entrance

Videolarning kirish qismi. 3.0 soniya, 60 fps, monoxrom.

## Sahna (nima bo'ladi)
| Vaqt | Nima |
|---|---|
| 0.0–0.6 s | Yo'l — bitta ingichka chiziq markazdan ikki tomonga chiziladi |
| 0.4–1.2 s | Girih rozeta shu chiziq ustida quriladi (spitsalar → sakkiz burchakli yulduz → sakkizburchak) |
| 1.05–1.6 s | Rozeta kichrayib belgining doirasiga aylanadi; yo'l pastga tushib, so'z ostidagi chiziqqa aylanadi |
| 1.35–1.9 s | Doira yopiladi, boyqush paydo bo'ladi, bitta to'lqin tarqaladi |
| 1.5–2.2 s | "Flamona" — har bir harf pastdan ketma-ket ko'tariladi |
| 2.0–2.5 s | LIFELONG LEARNING va e-corner burchaklar |
| 2.5–3.0 s | Ushlab turish (oxirgi kadr — tayyor lockup) |

## Fayllar
- `flamona-intro-1920x1080-dark.mp4` — YouTube, uzun videolar (asosiy)
- `flamona-intro-1080x1920-dark.mp4` — Reels / TikTok / Shorts
- `flamona-intro-1080x1080-dark.mp4` — Instagram lenta
- `...-light.mp4` — oq fon variantlari (ochiq rangli montaj uchun)
- `...-sfx.mp4` — ovozli variant (riser → zarb → jaranglash → pad)
- `flamona-sting.wav` — ovozning o'zi, alohida
- `flamona-lockup-*.png` — oxirgi kadr; thumbnail yoki endcard uchun
- `source/intro.html` — animatsiyaning manbasi (Canvas). Brauzerda oching — o'zi aylanadi.

## Ishlatish
Videoning eng boshiga qo'ying. Oxirgi kadr tayyor lockup — agar uzunroq ushlab turish kerak bo'lsa,
oxirgi kadrni muzlatib (freeze frame) 0.5–1 s cho'zing. Ovozli variantni ishlatsangiz, o'z musiqangizni
3-soniyadan keyin kiriting.

## Eslatma — shriftlar
Render qilingan muhitda Fraunces va Montserrat yo'q edi; sarlavha uchun **Lora Bold**,
yorliq uchun **Liberation Mono** ishlatildi. Yakuniy versiyada asl Fraunces bilan qayta
render qilish mumkin — `source/intro.html` ichida `DISPLAY` o'zgaruvchisini almashtirish kifoya.
