# CLAUDE.md — BZR Portal (Termoelektro Enel AD)

Uputstvo za Claude-a koji nastavlja rad na ovom projektu. Detaljan opis funkcija, migracija i statusa je u `README.md` — pročitaj ga pre bilo kakve izmene. Ovde su pravila rada i kontekst koji nije zapisan u kodu.

## Šta je projekat

Statički web portal (HTML/CSS/JS, bez build koraka) za BZR evidencije, hostovan na GitHub Pages iz repozitorijuma `TermoelektroEnel/bzr-evidencije` (grana `main`). Podaci su u Supabase-u. Generisanje obrazaca (.docx, Obrazac 6 i kao PDF) radi se u browseru.

Glavni fajlovi: `index.html`, `app.js` (sva logika, ~3000 linija), `config.js` (Supabase klijenti), `style.css`, `templates/*.docx`, `vendor/docx-bundle.js`, `*_migracija.sql` (SQL skripte koje korisnik pokreće ili ih je već pokrenuo).

## Dva Supabase projekta

| Projekat | Ref | Uloga |
|---|---|---|
| `zahtev-za-nabavku` | `yalsccrxelnswxdekzsf` | Glavna baza. BZR podaci su u šemi `bzr`, a projekat se deli sa aplikacijom za nabavku. |
| `prisustvo-karnet-razvoj` (Adamov) | `ledlwnzvmcetfufzwnki` | Kadrovska evidencija. Aplikacija samo čita pogled `evidencija.v_radnici_kadrovska` preko `kadrovskaClient`. |

**Odakle dolaze podaci o zaposlenima (provereno 18.12.2026.):** sve je uživo iz Adamove baze, BZR nema svoju kopiju.
- Lista (ime, radno mesto, radna jedinica, aktivan, JMBG…): `evidencija.v_radnici_kadrovska` nad tabelom `evidencija.radnici`, preko `kadrovskaClient`.
- Šifra radnog mesta, rizik i semafor (pa i Obrazac 6 i Uput): `bzr.v_zaposleni_status_rizika` čita `bzr.bzr_zaposleni`, a to je **strana tabela** (server `adam_radnici_srv` → `evidencija.bzr_zaposleni` u Adamovom projektu), ne kopija.
- Adamova tabela se puni ručnim uvozom kadrovske iz DBF-a (tabela `evidencija.uvozi`, otprilike na 1–3 nedelje). Novi zaposleni ili promena radnog mesta vide se u BZR tek posle sledećeg uvoza.
- U SQL Editoru `v_radnici_kadrovska` vraća 0 redova (filter `evidencija.vidi_licne_podatke()`); za brojanje koristiti `evidencija.radnici` direktno.

Korisnik mora da postoji u oba projekta sa istom lozinkom, a u prisustvu mora imati ulogu `administrator` ili `obracun` (`evidencija.osoblje`). Nalozi koji se trenutno koriste: `radosav.djuric@te-enel.rs` i `adam.zivkovic@te-enel.rs`.

## Pravila rada (od korisnika)

- **Nikad ne briši, ne drop-uj i ne menjaj postojeće objekte u bazama** (tabele, poglede, podatke, politike), posebno u Adamovom projektu. Dozvoljeno je samo dodavanje novih objekata. Pre pokretanja SQL-a prvo pokaži upit korisniku.
- Dok se nešto dijagnostikuje, **ne popravljaj ništa** dok korisnik izričito ne kaže šta da se popravi.
- Logiku (rizik, semafor, statusi) računaj u bazi kroz poglede, a ne u browseru.
- Zdravstveni podaci i dokumenti idu samo u **privatne** Storage bucket-e, sa signed URL-ovima.
- Tok rada: nova grana → commit → push → PR. Korisnik spaja PR porukom tipa „spoji PR N“. Ne radi direktno na `main`.
- Pre svakog posla `git pull`: radi se i na PC-u i na Mac-u (isti Claude nalog, ali istorija razgovora se ne prenosi između računara — zato su pravila ovde).
- Pre push-a korisnik proverava izmene lokalno: „pokreni aplikaciju lokalno“ znači pokreni preview `bzr-portal` iz `.claude/launch.json` (Mac: Python server na http://localhost:8000, bez keša). Na PC-u: preview `bzr` iz `D:\Portal Enel\.claude\launch.json` (http://localhost:5180) ili `bzr-lokalno` iz `.claude\launch.json` repoa zahtev-za-nabavku (http://localhost:8090). Push tek kad korisnik kaže „Pushuj“; „Ugasi ga“ znači ugasi lokalni server.
- Pri svakoj izmeni `app.js` ili `style.css` povećaj oznaku `?v=...` u `index.html`. Pri izmeni šablona Obrasca 6 povećaj `?v=` u adresi šablona u `app.js`. GitHub Pages kešira fajlove 10 minuta, pa bi inače browser učitao stari kod.
- Posle izmene ažuriraj sekciju „Status“ u `README.md`.
- Korisnik piše na srpskom (latinica). Odgovaraj na srpskom.

## Istorija (ukratko)

1. Lista „Kadrovska evidencija“ zamenila je staru tabelu Zaposleni i DBF uvoz (PR #1). Rizik i semafor računa `bzr.v_rizik_status`.
2. Obrazac 6 se čuva na Supabase Storage-u (`obuka-obrazac6`), uveden je semafor za Obrazac 6 (važi 12 meseci) i `.eml` nacrti emailova sa prilozima (PR #2).
3. Izgled „BZR signalna“ sa logom firme (PR #3).
4. Obrazac 6 kao PDF, vizuelno usklađen sa Word verzijom, uključujući prelom tabele preko više strana (PR #4). Korisnik će javiti ako se kod nekog zaposlenog prelom opet pokvari.
5. Oznaka i crven semafor kad je zaposleni na poslednjem lekarskom pregledu ocenjen kao „nije sposoban“ (PR #5, 2.11.).
6. Tamni izgled (tamnoplava + signalno žuta) sa prekidačem ☀/🌙 (PR #6, 4.11.). Samo izgled, bez izmene funkcija.
7. Linkovi na fajlove sa Storage-a (Obrazac 6, izveštaj o lekarskom pregledu, stručni nalaz opreme) prave svež signed URL tek na klik (`storageLinkHtml` + globalni klik na `a.storage-link`), 18.12. Ranije su pravljeni pri prikazu liste i posle 5 minuta davali „InvalidJWT: exp claim timestamp check failed“. Nove linkove na Storage praviti isto tako. Obrazac 6 se na klik preuzima pod sačuvanim imenom (`naziv_fajla`, npr. Obrazac6_JOVIĆ_ALEKSA_2026-12-18.pdf) preko blob-a i `a.download`, jer je u Storage-u pod brojem (18.12.).
8. Ručna izmena radnog mesta u detaljima zaposlenog, samo u BZR evidenciji (22.12.): tabela `bzr.radno_mesto_override`, izbor iz kataloga. App sada čita nove poglede `v_zaposleni_radno_mesto` i `v_rizik_status_radno_mesto` (SQL: `radno_mesto_override_migracija.sql`); stari `v_zaposleni_status_rizika` i `v_rizik_status` nisu menjani i ne znaju za ručno radno mesto. Izmenu pravila semafora raditi u novom pogledu.

## Otvoreno

- Katalog radnih mesta (`bzr.radna_mesta_rizik`): opis posla, LZO, opasnosti i mere popunjeni su samo za grupu „Poslovi izvođenja radova na gradilištu“. Ostala radna mesta treba dopuniti.
- Predlog koji nije urađen: ako je korisnik prijavljen na BZR, a nije na prisustvo, prikazati poziv „Prijavi se na kadrovsku“ umesto prazne liste.

## Stari transkripti

Rezervna kopija ranijih Claude sesija (svi projekti) nalazi se u `~/Documents/claude-backup/claude-projects-2026-11-16.tar.gz`. Za ovaj projekat najvažnije su:
- `186b78af-…jsonl`: Obrazac 6 na Supabase-u, email, izgled, PDF
- `4fd5064f-…jsonl`: prelazak na kadrovsku evidenciju, korisnici u Supabase-u
