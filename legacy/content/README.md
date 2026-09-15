# content/ — Flamona lug'ati

Bu papka **lug'atning yagona manbasi**. Supabase'dagi `content_blob` qatori — shunchaki
uning nusxasi. Har qanday o'zgarish avval shu yerda qilinadi, keyin `push-content.mjs`
orqali bazaga chiqariladi.

```
content/SERIES.json        kitoblar ro'yxati (library.html kartalari)
content/BOOK1.json         Essential 1   — 30 unit × 20 so'z
content/BOOK2.json         Essential 2
content/BOOK3.json         Essential 3
content/BOOK4.json         Essential 4
content/BOOK5.json         Essential 5   (tayyor)
content/BOOK6.json         Essential 6   (tayyor)
content/BOOKSAT.json       SAT Math      — 10 unit × 15 so'z
content/DESTINATION.json   Destination B1 (boshqa shakl — grammar bosqichlari)
```

## Skriptlar

```bash
export SUPABASE_URL=https://semarhsupmrtsxnckdfp.supabase.co
export SERVICE_ROLE_KEY=...            # Supabase → Settings → API → service_role

node scripts/pull-content.mjs          # bazadan content/ ga tortib olish
node scripts/validate-content.mjs      # tekshirish (push oldidan majburiy)
node scripts/push-content.mjs --dry    # nima o'zgarishini ko'rsatish
node scripts/push-content.mjs          # tekshir → zaxira → yozish
```

`push-content.mjs` har safar avtomatik zaxira oladi (`content_blob` da
`backup_<sana>` kaliti bilan) va kontent kamayib ketayotgan bo'lsa `--force`siz
to'xtaydi.

## So'z obyekti

```json
{
  "id":       "b2u7-13",
  "word":     "abandon",
  "pos":      "verb",
  "cefr":     "A2",
  "pron":     "/əˈbændən/",
  "en":       "To leave someone or something behind permanently.",
  "uz":       "Biror kishini yoki narsani butunlay tashlab ketmoq.",
  "simpleEn": "To leave and not come back.",
  "simpleUz": "Tashlab ketmoq.",
  "exEn":     "They had to abandon the car in the snow.",
  "exUz":     "Ular mashinani qorda tashlab ketishga majbur bo'lishdi."
}
```

Unit va kitob:

```json
{ "id": "b2u7", "n": 7, "name": "Unit 7", "subtitle": "Money & Trade", "words": [ /* 20 */ ] }

{ "id": "book2", "title": "Book 2", "level": "A2 · Elementary", "units": [ /* 30 */ ] }
```

## Buzilmaydigan qoidalar

1. **ID abadiy.** `user_state.studied`, `.srs` va `.bookmarks` so'z ID sini kalit
   qilib saqlaydi. Mavjud ID ni o'zgartirish yoki so'zlarni qayta tartiblash —
   foydalanuvchi progressini yo'q qilish demak. Xato topilsa, faqat matn tuzatiladi.
2. **`unitId`, `unitN`, `unitName`, `bookId` yozilmaydi.** `data-loader.js` ularni
   ishga tushganda o'zi qo'shadi. (BOOK1 ning eski 100 so'zida ular bor — bu tozalanishi kerak.)
3. **O'zbekcha matn — lotin yozuvida, faqat `'` (U+0027) apostrofi bilan.**
   `VW.fold` qidiruvda apostrofni olib tashlaydi; `ʻ` yoki `'` aralashsa natija buziladi.
4. **`exEn` so'zning o'zini ishlatadi** — ta'rifni takrorlamaydi.
5. **`simpleEn` / `simpleUz` — flashcard orqasi.** Qisqa: 3–6 va 1–3 so'z.
6. **So'z butun korpusda takrorlanmaydi.** Validator 7 kitob bo'ylab tekshiradi.
7. **Ta'rif va misollar o'zimizniki.** So'z ro'yxati asl seriyadan olinadi, ammo
   ta'riflar, misol jumlalar va hikoyalar mualliflik huquqi ostida — ko'chirilmaydi.
8. **Yarim tayyor kitob `SERIES` da `available: false` bo'lib turadi.** 30 unit
   to'lgandagina `true` qilinadi va `words` haqiqiy songa tenglashtiriladi.

## Daraja va CEFR

| Kitob | Daraja | Ruxsat etilgan CEFR |
|---|---|---|
| book1 | A1–A2 | A1, A2 |
| book2 | A2 | A1, A2, B1 |
| book3 | A2–B1 | A2, B1 |
| book4 | B1 | A2, B1, B2 |
| book5 | B2 | B1, B2, C1 |
| book6 | C1 | B2, C1, C2 |
| satmath | SAT | SAT |
