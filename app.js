// BZR Evidencije — glavna logika aplikacije
// Sve BZR tabele/view-ovi žive u Postgres šemi "bzr" (ne "public"),
// zato se svuda koristi supabaseClient.schema('bzr').from(...)

let zaposleniCache = [];
let trenutniZaposleni = null;

const els = {
  loginView: document.getElementById('login-view'),
  portalNav: document.getElementById('portal-nav'),
  navTabs: document.querySelectorAll('.nav-tab'),
  modulZaposleni: document.getElementById('modul-zaposleni'),
  modulOprema: document.getElementById('modul-oprema'),
  modulPovrede: document.getElementById('modul-povrede'),
  modulKatalog: document.getElementById('modul-katalog'),
  katalogNoviBtn: document.getElementById('katalog-novi-btn'),
  katalogForm: document.getElementById('katalog-form'),
  katalogFormNaslov: document.getElementById('katalog-form-naslov'),
  katalogSifraInput: document.getElementById('katalog-sifra-input'),
  katalogNazivInput: document.getElementById('katalog-naziv-input'),
  katalogPovecanRizikInput: document.getElementById('katalog-povecan-rizik-input'),
  katalogPeriodicitetInput: document.getElementById('katalog-periodicitet-input'),
  katalogOpisInput: document.getElementById('katalog-opis-input'),
  katalogOpasnostiInput: document.getElementById('katalog-opasnosti-input'),
  katalogSifraOpasnostiInput: document.getElementById('katalog-sifra-opasnosti-input'),
  katalogMereInput: document.getElementById('katalog-mere-input'),
  katalogLzoInput: document.getElementById('katalog-lzo-input'),
  katalogPosebniUsloviInput: document.getElementById('katalog-posebni-uslovi-input'),
  katalogAktivanInput: document.getElementById('katalog-aktivan-input'),
  katalogOtkaziBtn: document.getElementById('katalog-otkazi-btn'),
  katalogObrisiBtn: document.getElementById('katalog-obrisi-btn'),
  katalogFormError: document.getElementById('katalog-form-error'),
  katalogTbody: document.getElementById('katalog-tbody'),
  katalogInfo: document.getElementById('katalog-info'),
  zaposleniView: document.getElementById('zaposleni-view'),
  detailView: document.getElementById('detail-view'),
  logoutBtn: document.getElementById('logout-btn'),
  loginBtn: document.getElementById('login-btn'),
  loginEmail: document.getElementById('login-email'),
  loginPassword: document.getElementById('login-password'),
  loginError: document.getElementById('login-error'),
  backToList: document.getElementById('back-to-list'),
  detailIme: document.getElementById('detail-ime'),
  detailMeta: document.getElementById('detail-meta'),
  radnoMestoSelect: document.getElementById('radno-mesto-select'),
  radnoMestoSaveBtn: document.getElementById('radno-mesto-save-btn'),
  radnoMestoError: document.getElementById('radno-mesto-error'),
  radnoMestoSavedMsg: document.getElementById('radno-mesto-saved-msg'),
  pregrediList: document.getElementById('pregledi-list'),
  noviPregledForm: document.getElementById('novi-pregled-form'),
  pregledError: document.getElementById('pregled-error'),
  izvestajBrowseBtn: document.getElementById('izvestaj-browse-btn'),
  izvestajFile: document.getElementById('izvestaj-file'),
  izvestajFilename: document.getElementById('izvestaj-filename'),
  obrazac6BrowseBtn: document.getElementById('obrazac6-browse-btn'),
  obrazac6File: document.getElementById('obrazac6-file'),
  obrazac6Filename: document.getElementById('obrazac6-filename'),
  obrazac6DatumInput: document.getElementById('obrazac6-datum-input'),
  obrazac6UploadForm: document.getElementById('obrazac6-upload-form'),
  obrazac6UploadError: document.getElementById('obrazac6-upload-error'),
  obrasci6List: document.getElementById('obrasci6-list'),
  rizikPoAktuInfo: document.getElementById('rizik-po-aktu-info'),
  rizikOverrideSelect: document.getElementById('rizik-override-select'),
  rizikNapomenaInput: document.getElementById('rizik-napomena-input'),
  rizikSaveBtn: document.getElementById('rizik-save-btn'),
  rizikError: document.getElementById('rizik-error'),
  rizikSavedMsg: document.getElementById('rizik-saved-msg'),
  obrazac6Section: document.getElementById('obrazac6-section'),
  obrazac6RazlogInput: document.getElementById('obrazac6-razlog-input'),
  obrazac6GenerisiBtn: document.getElementById('obrazac6-generisi-btn'),
  obrazac6PdfBtn: document.getElementById('obrazac6-pdf-btn'),
  obrazac6GenError: document.getElementById('obrazac6-gen-error'),
  uputLekarskiSection: document.getElementById('uput-lekarski-section'),
  uputImeOcevoPrezimeInput: document.getElementById('uput-ime-ocevo-prezime-input'),
  uputJmbgInput: document.getElementById('uput-jmbg-input'),
  uputDatumRodjenjaInput: document.getElementById('uput-datum-rodjenja-input'),
  uputMestoRodjenjaInput: document.getElementById('uput-mesto-rodjenja-input'),
  uputZanimanjeInput: document.getElementById('uput-zanimanje-input'),
  uputSacuvajBtn: document.getElementById('uput-sacuvaj-btn'),
  uputSacuvajError: document.getElementById('uput-sacuvaj-error'),
  uputSacuvajOk: document.getElementById('uput-sacuvaj-ok'),
  uputGenerisiBtn: document.getElementById('uput-generisi-btn'),
  uputGenError: document.getElementById('uput-gen-error'),

  // Oprema za rad
  opremaListView: document.getElementById('oprema-list-view'),
  opremaDetailView: document.getElementById('oprema-detail-view'),
  opremaNoviBtn: document.getElementById('oprema-novi-btn'),
  obrazac8Btn: document.getElementById('obrazac8-btn'),
  opremaNoviForm: document.getElementById('oprema-novi-form'),
  opremaVrstaInput: document.getElementById('oprema-vrsta-input'),
  opremaFabrickiInput: document.getElementById('oprema-fabricki-input'),
  opremaGodinaInput: document.getElementById('oprema-godina-input'),
  opremaLokacijaInput: document.getElementById('oprema-lokacija-input'),
  opremaNamenaInput: document.getElementById('oprema-namena-input'),
  opremaNoviOtkaziBtn: document.getElementById('oprema-novi-otkazi-btn'),
  opremaNoviError: document.getElementById('oprema-novi-error'),
  opremaTbody: document.getElementById('oprema-tbody'),
  opremaInfo: document.getElementById('oprema-info'),
  opremaFilterVrsta: document.getElementById('oprema-filter-vrsta'),
  opremaFilterFabricki: document.getElementById('oprema-filter-fabricki'),
  opremaFilterLokacija: document.getElementById('oprema-filter-lokacija'),
  opremaFilterSemafor: document.getElementById('oprema-filter-semafor'),
  opremaFilterStatus: document.getElementById('oprema-filter-status'),
  opremaBackToList: document.getElementById('oprema-back-to-list'),
  opremaDetailNaslov: document.getElementById('oprema-detail-naslov'),
  opremaEditVrsta: document.getElementById('oprema-edit-vrsta'),
  opremaEditFabricki: document.getElementById('oprema-edit-fabricki'),
  opremaEditGodina: document.getElementById('oprema-edit-godina'),
  opremaEditLokacija: document.getElementById('oprema-edit-lokacija'),
  opremaEditNamena: document.getElementById('oprema-edit-namena'),
  opremaEditAktivna: document.getElementById('oprema-edit-aktivna'),
  opremaSacuvajBtn: document.getElementById('oprema-sacuvaj-btn'),
  opremaObrisiBtn: document.getElementById('oprema-obrisi-btn'),
  opremaEditError: document.getElementById('oprema-edit-error'),
  opremaPregrediList: document.getElementById('oprema-pregledi-list'),
  opremaNoviPregledForm: document.getElementById('oprema-novi-pregled-form'),
  opremaPregledBroj: document.getElementById('oprema-pregled-broj'),
  opremaPregledDatum: document.getElementById('oprema-pregled-datum'),
  opremaPregledSledeci: document.getElementById('oprema-pregled-sledeci'),
  opremaPregledNapomena: document.getElementById('oprema-pregled-napomena'),
  opremaPregledError: document.getElementById('oprema-pregled-error'),
  opremaPregledBrowseBtn: document.getElementById('oprema-pregled-browse-btn'),
  opremaPregledFile: document.getElementById('oprema-pregled-file'),
  opremaPregledFilename: document.getElementById('oprema-pregled-filename'),

  // Povrede na radu
  povredaNoviBtn: document.getElementById('povreda-novi-btn'),
  obrazac2Btn: document.getElementById('obrazac2-btn'),
  povredaForm: document.getElementById('povreda-form'),
  povredaFormNaslov: document.getElementById('povreda-form-naslov'),
  povredaZaposleniSelect: document.getElementById('povreda-zaposleni-select'),
  povredaImeInput: document.getElementById('povreda-ime-input'),
  povredaRadnoMestoInput: document.getElementById('povreda-radno-mesto-input'),
  povredaDatumInput: document.getElementById('povreda-datum-input'),
  povredaVremeInput: document.getElementById('povreda-vreme-input'),
  povredaVrstaSelect: document.getElementById('povreda-vrsta-select'),
  povredaOcenaSelect: document.getElementById('povreda-ocena-select'),
  povredaOpisInput: document.getElementById('povreda-opis-input'),
  povredaOtkaziBtn: document.getElementById('povreda-otkazi-btn'),
  povredaObrisiBtn: document.getElementById('povreda-obrisi-btn'),
  povredaFormError: document.getElementById('povreda-form-error'),
  povredaTbody: document.getElementById('povreda-tbody'),
  povredaInfo: document.getElementById('povreda-info'),
  povredaFilterIme: document.getElementById('povreda-filter-ime'),
  povredaFilterRadnoMesto: document.getElementById('povreda-filter-radno-mesto'),
  povredaFilterVrsta: document.getElementById('povreda-filter-vrsta'),
  povredaFilterOcena: document.getElementById('povreda-filter-ocena'),
};

let trenutniIzvestajFile = null; // File objekat iz <input type="file">, otprema se na Supabase tek pri submit-u forme
let trenutniObrazac6File = null; // isto kao izveštaj — otprema se na Supabase tek pri submit-u forme

// Naziv Supabase Storage bucket-a za izveštaje o lekarskim pregledima.
// Bucket se pravi ručno u Supabase dashboardu (Storage → New bucket), mora biti privatan
// (ne "Public") jer se radi o zdravstvenim podacima zaposlenih — vidi lekarski_izvestaji_storage_migracija.sql
const IZVESTAJ_BUCKET = 'lekarski-izvestaji';

// Koliko dugo signed URL za pregled/preuzimanje izveštaja važi (u sekundama)
const IZVESTAJ_SIGNED_URL_TTL = 300; // 5 minuta

// Obrazac br. 6 (evidencija o obuci) — vezan za zaposlenog, ne za lekarski pregled.
// Privatan bucket + tabela bzr.obrazac6_dokumenti, vidi obrazac6_storage_migracija.sql
const OBRAZAC6_BUCKET = 'obuka-obrazac6';

// Isti princip za stručne nalaze opreme (Storage bucket "oprema-strucni-nalazi")
const OPREMA_NALAZ_BUCKET = 'oprema-strucni-nalazi';
const OPREMA_NALAZ_SIGNED_URL_TTL = 300; // 5 minuta
let trenutniOpremaNalazFile = null; // File objekat iz <input type="file">, otprema se tek pri submit-u forme

// ---------- FAJLOVI SA PRIVATNOG STORAGE-A ----------
// Signed URL važi kratko (TTL gore), pa se NE pravi unapred pri prikazu liste —
// ranije je klik posle 5 minuta davao "InvalidJWT: exp claim timestamp check failed".
// Link nosi samo bucket i putanju; svež signed URL se pravi tek na klik.
// Ako je dat nazivFajla, fajl se preuzima pod tim imenom (u Storage-u se čuva pod
// brojem, npr. 1797587416644.pdf) umesto da se otvori u novom tabu.
function storageLinkHtml(bucket, path, tekst, nazivFajla) {
  return `<a href="#" class="storage-link" data-bucket="${escapeAttr(bucket)}" data-path="${escapeAttr(path)}"${nazivFajla ? ` data-naziv="${escapeAttr(nazivFajla)}"` : ''}>${escapeHtml(tekst)}</a>`;
}
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a.storage-link');
  if (!a) return;
  e.preventDefault();
  if (a.dataset.naziv) {
    const { data: blob, error } = await supabaseClient.storage.from(a.dataset.bucket).download(a.dataset.path);
    if (error || !blob) {
      alert('Fajl trenutno nije dostupan: ' + (error ? error.message : 'nepoznata greška'));
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = a.dataset.naziv;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return;
  }
  // Tab se otvara odmah (dok traje klik), da ga pregledač ne blokira
  const tab = window.open('', '_blank');
  const { data, error } = await supabaseClient
    .storage
    .from(a.dataset.bucket)
    .createSignedUrl(a.dataset.path, IZVESTAJ_SIGNED_URL_TTL);
  if (error || !data) {
    if (tab) tab.close();
    alert('Fajl trenutno nije dostupan: ' + (error ? error.message : 'nepoznata greška'));
    return;
  }
  if (tab) tab.location.href = data.signedUrl;
  else window.location.href = data.signedUrl;
});

// ---------- STARI LOKALNI FAJLOVI (file:// linkovi u starim redovima) ----------

// Vraća file:// URI nazad u putanju kakvu Windows Explorer razume (sa \ i bez file:///)
// Ako putanja sadrži razmak, uokviri je navodnicima — tako se sigurno lepi i u
// Explorer adresnu traku i u prozor "Run" (Win+R), bez obzira na razmake u nazivu.
function fileUrlToWindowsPath(url) {
  if (!url) return '';
  let p = url.replace(/^file:\/\/\//i, '').replace(/^file:\/\//i, '\\\\');
  try { p = decodeURIComponent(p); } catch (e) { /* ostavi kako jeste */ }
  if (!p.startsWith('\\\\')) p = p.replace(/\//g, '\\');
  else p = '\\\\' + p.slice(2).replace(/\//g, '\\');
  if (/\s/.test(p)) p = `"${p}"`;
  return p;
}

function escapeAttr(str) {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function escapeHtml(str) {
  return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Transliteracija srpske latinice u ćirilicu — koristi se samo za Obrazac 6, čiji je
// zvanični šablon ceo na ćirilici, dok baza zaposlenih, katalog radnih mesta i forma za
// unos čuvaju tekst na latinici. Datumi i brojevi prolaze nepromenjeni.
// NAPOMENA: ako izvorni tekst nema ispravne srpske kvačice (č, ć, š, ž, đ) — npr. ako su
// imena u bazi zaposlenih upisana bez njih (npr. "Djuric" umesto "Đurić") — transliteracija
// ne može da pogodi tačno slovo (obično "s" bez kvačice uvek postane "с", nikad "ш", i sl.).
// Ako primetiš da neko ime/pojam ispadne pogrešno, jedini pravi način da se to reši je da se
// ispravi izvorni upis (dodaju kvačice) na mestu gde se unosi.
function latinicaUCirilicu(text) {
  if (!text) return text;

  const digrafi = [
    ['Nj', 'Њ'], ['NJ', 'Њ'], ['nj', 'њ'],
    ['Lj', 'Љ'], ['LJ', 'Љ'], ['lj', 'љ'],
    ['Dž', 'Џ'], ['DŽ', 'Џ'], ['dž', 'џ'],
  ];

  let rez = String(text);
  for (const [lat, cir] of digrafi) {
    rez = rez.split(lat).join(cir);
  }

  const mapa = {
    A: 'А', B: 'Б', V: 'В', G: 'Г', D: 'Д', Đ: 'Ђ', E: 'Е', Ž: 'Ж', Z: 'З', I: 'И', J: 'Ј', K: 'К', L: 'Л',
    M: 'М', N: 'Н', O: 'О', P: 'П', R: 'Р', S: 'С', T: 'Т', Ć: 'Ћ', U: 'У', F: 'Ф', H: 'Х', C: 'Ц', Č: 'Ч', Š: 'Ш',
    a: 'а', b: 'б', v: 'в', g: 'г', d: 'д', đ: 'ђ', e: 'е', ž: 'ж', z: 'з', i: 'и', j: 'ј', k: 'к', l: 'л',
    m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', ć: 'ћ', u: 'у', f: 'ф', h: 'х', c: 'ц', č: 'ч', š: 'ш',
  };

  return rez.replace(/[A-Za-zĐđŽžĆćČčŠš]/g, (ch) => (mapa[ch] !== undefined ? mapa[ch] : ch));
}

// Neka radna mesta imaju oblik "Srpski naziv/ English translation" (npr. "Rukovodilac
// projekta/ Project manager", "Inž.plan.i analize izvrš./Planning off."). latinicaUCirilicu
// bi transliterisala i taj engleski deo, a on treba da ostane na latinici. Transliterujemo
// samo deo pre prve kose crte; sve od kose crte nadalje (uključujući nju samu) ostaje
// nepromenjeno.
function radnoMestoLatinicaUCirilicu(radnoMesto) {
  if (!radnoMesto) return radnoMesto;
  const tekst = String(radnoMesto);
  const idx = tekst.indexOf('/');
  if (idx === -1) return latinicaUCirilicu(tekst);
  return latinicaUCirilicu(tekst.slice(0, idx)) + tekst.slice(idx);
}

function formatDatumSrpski(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}.`;
}

// Formatira ISO datum (YYYY-MM-DD, kako ga vraća Postgres) u srpski format bez
// oslanjanja na Date parsiranje (izbegava pomeranje datuma zbog vremenske zone).
function formatDatumIso(isoStr) {
  if (!isoStr) return '';
  const [y, m, d] = String(isoStr).split('-');
  if (!y || !m || !d) return '';
  return `${d}.${m}.${y}.`;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function copyPathToClipboard(path, btn) {
  if (!path) return;
  const original = btn.textContent;
  try {
    await navigator.clipboard.writeText(path);
    btn.textContent = 'Kopirano!';
  } catch (err) {
    window.prompt('Kopiraj putanju (Ctrl+C):', path);
  }
  setTimeout(() => { btn.textContent = original; }, 1500);
}

// Izveštaj o lekarskom pregledu: fajl se samo bira ovde, stvarno otpremanje na
// Supabase Storage se dešava tek pri submit-u forme (vidi els.noviPregledForm handler).
els.izvestajBrowseBtn.addEventListener('click', () => els.izvestajFile.click());

els.izvestajFile.addEventListener('change', () => {
  const file = els.izvestajFile.files[0];
  trenutniIzvestajFile = file || null;
  els.izvestajFilename.textContent = file ? file.name : 'Nije izabran fajl';
});

// Stručni nalaz opreme: isti princip — fajl se bira ovde, otprema se na Supabase
// Storage tek pri submit-u forme (vidi els.opremaNoviPregledForm handler).
els.opremaPregledBrowseBtn.addEventListener('click', () => els.opremaPregledFile.click());

els.opremaPregledFile.addEventListener('change', () => {
  const file = els.opremaPregledFile.files[0];
  trenutniOpremaNalazFile = file || null;
  els.opremaPregledFilename.textContent = file ? file.name : 'Nije izabran fajl';
});

// Obrazac br. 6: fajl se bira ovde, otprema se tek pri submit-u forme za Obrazac 6
// (vidi els.obrazac6UploadForm handler) — nezavisno od lekarskih pregleda.
els.obrazac6BrowseBtn.addEventListener('click', () => els.obrazac6File.click());

els.obrazac6File.addEventListener('change', () => {
  const file = els.obrazac6File.files[0];
  trenutniObrazac6File = file || null;
  els.obrazac6Filename.textContent = file ? file.name : 'Nije izabran fajl';
});

function resetFilePickers() {
  trenutniIzvestajFile = null;
  els.izvestajFilename.textContent = 'Nije izabran fajl';
  els.izvestajFile.value = '';
}

function resetObrazac6Picker() {
  trenutniObrazac6File = null;
  els.obrazac6Filename.textContent = 'Nije izabran fajl';
  els.obrazac6File.value = '';
}

// Prebacuje između "Zaposleni" i "Detalji zaposlenog" unutar modula Zaposleni
function showView(view) {
  els.zaposleniView.classList.add('hidden');
  els.detailView.classList.add('hidden');
  view.classList.remove('hidden');
}

// Prebacuje između liste opreme i detalja opreme unutar modula Oprema za rad
function showOpremaView(view) {
  els.opremaListView.classList.add('hidden');
  els.opremaDetailView.classList.add('hidden');
  view.classList.remove('hidden');
}

// ---------- PORTAL (navigacija između modula) ----------

function showLogin() {
  els.portalNav.classList.add('hidden');
  els.logoutBtn.classList.add('hidden');
  els.loginView.classList.remove('hidden');
  els.modulZaposleni.classList.add('hidden');
  els.modulOprema.classList.add('hidden');
  els.modulPovrede.classList.add('hidden');
  els.modulKatalog.classList.add('hidden');
}

function switchModul(name) {
  els.modulZaposleni.classList.toggle('hidden', name !== 'zaposleni');
  els.modulOprema.classList.toggle('hidden', name !== 'oprema');
  els.modulPovrede.classList.toggle('hidden', name !== 'povrede');
  els.modulKatalog.classList.toggle('hidden', name !== 'katalog');
  els.navTabs.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.modul === name);
  });
  if (name === 'zaposleni') {
    showView(els.zaposleniView);
  }
  if (name === 'oprema') {
    showOpremaView(els.opremaListView);
    loadOprema();
  }
  if (name === 'povrede') {
    loadPovrede();
    popuniPovredaZaposleniSelect();
  }
  if (name === 'katalog') {
    loadKatalog();
  }
}

function showPortal() {
  els.loginView.classList.add('hidden');
  els.portalNav.classList.remove('hidden');
  els.logoutBtn.classList.remove('hidden');
  switchModul('zaposleni');
}

els.navTabs.forEach((btn) => {
  btn.addEventListener('click', () => switchModul(btn.dataset.modul));
});

// ---------- AUTH ----------

async function checkSession() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session) {
    showPortal();
    loadZaposleni();
    loadKadrovska();
  } else {
    showLogin();
  }
}

els.loginBtn.addEventListener('click', async () => {
  els.loginError.classList.add('hidden');
  const email = els.loginEmail.value.trim();
  const password = els.loginPassword.value;
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    els.loginError.textContent = 'Pogrešan email ili lozinka.';
    els.loginError.classList.remove('hidden');
    return;
  }
  // Istim email/lozinkom se prijavljujemo i na projekat sa kadrovskom evidencijom.
  // Ako tamo nalog ne postoji ili je lozinka drugačija, BZR radi normalno, a lista
  // kadrovske samo prikaže poruku.
  await kadrovskaClient.auth.signInWithPassword({ email, password });
  checkSession();
});

els.logoutBtn.addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  await kadrovskaClient.auth.signOut();
  checkSession();
});

// ---------- ZAPOSLENI (podaci bez tabele) ----------

// Tabela Zaposleni je uklonjena (zamenila ju je Kadrovska evidencija), ali se podaci
// i dalje učitavaju jer ih koristi padajuća lista zaposlenih u Povredama na radu.
async function loadZaposleni() {
  const { data, error } = await supabaseClient
    .schema('bzr')
    .from('v_zaposleni_radno_mesto')
    .select('*')
    .order('prezime_ime', { ascending: true });

  if (error) {
    console.error('Greška pri učitavanju zaposlenih: ' + error.message);
    return;
  }

  zaposleniCache = data || [];
}

// ---------- KADROVSKA (v_radnici_kadrovska, drugi Supabase projekat) ----------

let kadrovskaCache = [];
// mat_br -> red iz bzr.v_rizik_status_radno_mesto (Rizik i Semafor se računaju u bazi, ne ovde)
let rizikPoMatBr = new Map();
// mat_br -> red iz bzr.v_obrazac6_status (Semafor za Obrazac 6, isto računat u bazi)
let obrazac6PoMatBr = new Map();
// mat_br -> poslednji lekarski pregled ({ datum_pregleda, rezultat }), za oznaku "nesposoban"
let poslednjiPregledPoMatBr = new Map();
const kadrovskaEls = {
  tbody: document.getElementById('kadrovska-tbody'),
  info: document.getElementById('kadrovska-info'),
  obrazac1Btn: document.getElementById('kadrovska-obrazac1-btn'),
  filterMatbr: document.getElementById('kadrovska-filter-matbr'),
  filterIme: document.getElementById('kadrovska-filter-ime'),
  filterRadnoMesto: document.getElementById('kadrovska-filter-radno-mesto'),
  filterRadnaJedinica: document.getElementById('kadrovska-filter-radna-jedinica'),
  filterRizik: document.getElementById('kadrovska-filter-rizik'),
  filterSemafor: document.getElementById('kadrovska-filter-semafor'),
  filterObrazac6: document.getElementById('kadrovska-filter-obrazac6'),
  filterStatus: document.getElementById('kadrovska-filter-status'),
  checkAll: document.getElementById('kadrovska-check-all'),
  emailBtn: document.getElementById('kadrovska-email-btn'),
  emailInfo: document.getElementById('kadrovska-email-info'),
};

// mat_br zaposlenih označenih čekboksom (za slanje emaila) — ostaju označeni i kad se
// promeni filter, dok se ne odznače ručno
const kadrovskaIzabrani = new Set();
// mat_br zaposlenih koji su trenutno prikazani (posle filtera) — za "označi sve"
let kadrovskaPrikazani = [];

async function loadKadrovska() {
  kadrovskaEls.info.textContent = 'Učitavanje...';
  kadrovskaEls.tbody.innerHTML = '';

  const { data: { session } } = await kadrovskaClient.auth.getSession();
  if (!session) {
    kadrovskaEls.info.textContent =
      'Niste prijavljeni na kadrovsku evidenciju — nalog sa istim email-om i lozinkom ne postoji u projektu prisustvo-karnet-razvoj. Odjavite se i prijavite ponovo nakon što se nalog napravi.';
    return;
  }

  const [kadrovska, rizik, obrazac6, pregledi] = await Promise.all([
    kadrovskaClient
      .schema('evidencija')
      .from('v_radnici_kadrovska')
      .select('mat_br, prezime_ime, radno_mesto, radna_jedinica, aktivan, jmbg, datum_rodjenja, ime_oca')
      .order('prezime_ime', { ascending: true }),
    supabaseClient
      .schema('bzr')
      .from('v_rizik_status_radno_mesto')
      .select('mat_br, sifra_radnog_mesta, radno_mesto_rucno, povecan_rizik, povecan_rizik_po_aktu, rizik_rucno, rizik_napomena, semafor, semafor_opis'),
    supabaseClient
      .schema('bzr')
      .from('v_obrazac6_status')
      .select('mat_br, semafor, semafor_opis'),
    supabaseClient
      .schema('bzr')
      .from('lekarski_pregledi')
      .select('mat_br, datum_pregleda, rezultat')
      .order('datum_pregleda', { ascending: false }),
  ]);

  if (kadrovska.error) {
    kadrovskaEls.info.textContent = 'Greška pri učitavanju kadrovske: ' + kadrovska.error.message;
    return;
  }
  if (rizik.error) {
    kadrovskaEls.info.textContent = 'Greška pri učitavanju rizika: ' + rizik.error.message;
    return;
  }

  if (obrazac6.error) {
    kadrovskaEls.info.textContent = 'Greška pri učitavanju statusa Obrasca 6: ' + obrazac6.error.message;
    return;
  }

  if (pregledi.error) {
    kadrovskaEls.info.textContent = 'Greška pri učitavanju lekarskih pregleda: ' + pregledi.error.message;
    return;
  }

  rizikPoMatBr = new Map((rizik.data || []).map((r) => [r.mat_br, r]));
  obrazac6PoMatBr = new Map((obrazac6.data || []).map((r) => [r.mat_br, r]));
  // Lista je sortirana od najnovijeg — prvi red po zaposlenom je poslednji pregled
  poslednjiPregledPoMatBr = new Map();
  (pregledi.data || []).forEach((p) => {
    if (!poslednjiPregledPoMatBr.has(p.mat_br)) poslednjiPregledPoMatBr.set(p.mat_br, p);
  });
  // Ručno izabrano radno mesto (bzr.radno_mesto_override) važi samo u BZR evidenciji i
  // ima prednost nad kadrovskom; original ostaje u radno_mesto_kadrovska.
  kadrovskaCache = (kadrovska.data || []).map((r) => {
    const rucno = (rizikPoMatBr.get(r.mat_br) || {}).radno_mesto_rucno || null;
    return { ...r, radno_mesto: rucno || r.radno_mesto, radno_mesto_kadrovska: r.radno_mesto, radno_mesto_rucno: rucno };
  });
  if (kadrovskaCache.length === 0) {
    kadrovskaEls.info.textContent =
      'Kadrovska evidencija je prazna za ovaj nalog (vidljiva je samo korisnicima sa ulogom administrator ili obracun).';
    return;
  }

  applyKadrovskaFilter();
}

function applyKadrovskaFilter() {
    const matbr = kadrovskaEls.filterMatbr.value.trim().toLowerCase();
  const ime = kadrovskaEls.filterIme.value.trim().toLowerCase();
  const radnoMesto = kadrovskaEls.filterRadnoMesto.value.trim().toLowerCase();
  const radnaJedinica = kadrovskaEls.filterRadnaJedinica.value.trim().toLowerCase();
  const rizik = kadrovskaEls.filterRizik.value; // '', 'da', 'ne'
  const semafor = kadrovskaEls.filterSemafor.value; // '', 'red', 'orange', 'green', 'none'
  const semaforObrazac6 = kadrovskaEls.filterObrazac6.value; // '', 'red', 'orange', 'green'
  const status = kadrovskaEls.filterStatus.value; // '', 'aktivan', 'neaktivan'

  const list = kadrovskaCache.filter((r) => {
    const rz = rizikPoMatBr.get(r.mat_br);
    const povecan = !!(rz && rz.povecan_rizik);
    if (matbr && !(r.mat_br || '').toLowerCase().includes(matbr)) return false;
    if (ime && !(r.prezime_ime || '').toLowerCase().includes(ime)) return false;
    if (radnoMesto && !(r.radno_mesto || '').toLowerCase().includes(radnoMesto)) return false;
    if (radnaJedinica && !(r.radna_jedinica || '').toLowerCase().includes(radnaJedinica)) return false;
    if (rizik === 'da' && !povecan) return false;
    if (rizik === 'ne' && povecan) return false;
    if (semafor === 'nesposoban') {
      const pp = poslednjiPregledPoMatBr.get(r.mat_br);
      if (!pp || pp.rezultat !== 'nesposoban') return false;
    } else if (semafor && ((rz && rz.semafor) || 'none') !== semafor) return false;
    if (semaforObrazac6) {
      const o6 = obrazac6PoMatBr.get(r.mat_br);
      if (!o6 || o6.semafor !== semaforObrazac6) return false;
    }
    if (status === 'aktivan' && !r.aktivan) return false;
    if (status === 'neaktivan' && r.aktivan) return false;
    return true;
  });

  kadrovskaPrikazani = list.map((r) => r.mat_br);
  kadrovskaEls.info.textContent = `Prikazano: ${list.length} od ${kadrovskaCache.length}`;
  kadrovskaEls.tbody.innerHTML = list
    .map((r) => {
      // Boja i tekst semafora dolaze gotovi iz bzr.v_rizik_status
      const rz = rizikPoMatBr.get(r.mat_br);
      const dotHtml = rz && rz.semafor
        ? `<span class="rizik-dot rizik-dot-${rz.semafor}" title="${escapeAttr(rz.semafor_opis)}"></span>`
        : '';
      const rizikCell = !rz
        ? '<span class="info-msg">nema u BZR</span>'
        : `${rz.povecan_rizik ? '<span class="badge badge-risk">povećan rizik</span>' : ''}${rz.rizik_rucno ? ` <span class="badge" title="${escapeAttr(rz.rizik_napomena || 'Ručno promenjen status')}">ručno</span>` : ''}`;
      const semaforCell = rz && rz.semafor
        ? `${dotHtml}${escapeHtml(rz.semafor_opis)}`
        : '<span class="info-msg">—</span>';
      const o6 = obrazac6PoMatBr.get(r.mat_br);
      const obrazac6Cell = o6
        ? `<span class="rizik-dot rizik-dot-${o6.semafor}" title="${escapeAttr(o6.semafor_opis)}"></span>${escapeHtml(o6.semafor_opis)}`
        : '<span class="info-msg">nema u BZR</span>';
      // Poslednji lekarski pregled sa rezultatom "nesposoban" — upadljiva oznaka uz ime,
      // bez obzira na rizik i rok važenja
      const pp = poslednjiPregledPoMatBr.get(r.mat_br);
      const nesposoban = !!pp && pp.rezultat === 'nesposoban';
      const nesposobanHtml = nesposoban
        ? ` <span class="badge badge-nesposoban" title="Lekarski pregled ${escapeAttr(formatDatumIso(pp.datum_pregleda))}: nesposoban">NESPOSOBAN ${escapeHtml(formatDatumIso(pp.datum_pregleda))}</span>`
        : '';
      return `
      <tr class="row-clickable${nesposoban ? ' row-nesposoban' : ''}" data-mat-br="${escapeAttr(r.mat_br)}">
        <td class="col-check"><input type="checkbox" class="kadrovska-check" data-mat-br="${escapeAttr(r.mat_br)}"${kadrovskaIzabrani.has(r.mat_br) ? ' checked' : ''} /></td>
        <td>${escapeHtml(r.mat_br)}</td>
        <td class="col-ime">${dotHtml}${escapeHtml(r.prezime_ime)}${nesposobanHtml}</td>
        <td>${escapeHtml(r.radno_mesto)}${r.radno_mesto_rucno ? ` <span class="badge" title="U kadrovskoj: ${escapeAttr(r.radno_mesto_kadrovska || '—')}">ručno</span>` : ''}</td>
        <td>${escapeHtml(r.radna_jedinica)}</td>
        <td>${rizikCell}</td>
        <td>${semaforCell}</td>
        <td>${obrazac6Cell}</td>
        <td><span class="badge">${r.aktivan ? 'aktivan' : 'neaktivan'}</span></td>
      </tr>`;
    })
    .join('');
  osveziKadrovskaIzbor();
}

[kadrovskaEls.filterMatbr, kadrovskaEls.filterIme, kadrovskaEls.filterRadnoMesto, kadrovskaEls.filterRadnaJedinica].forEach((el) => {
  el.addEventListener('input', applyKadrovskaFilter);
});
[kadrovskaEls.filterRizik, kadrovskaEls.filterSemafor, kadrovskaEls.filterObrazac6, kadrovskaEls.filterStatus].forEach((el) => {
  el.addEventListener('change', applyKadrovskaFilter);
});

// Obrazac 1: spisak ljudi (ime, radno mesto, šifra) dolazi iz kadrovske, a povećan
// rizik iz bzr.v_rizik_status
kadrovskaEls.obrazac1Btn.addEventListener('click', () => {
  const lista = kadrovskaCache.map((k) => kadrovskaUZaposlenog(k.mat_br));
  generisiObrazac1(lista, kadrovskaEls.obrazac1Btn);
});

kadrovskaEls.tbody.addEventListener('click', (e) => {
  // Klik na čekboks (ili prostor oko njega) samo označava, ne otvara detalje
  if (e.target.closest('td.col-check')) return;
  const tr = e.target.closest('tr[data-mat-br]');
  if (tr) openKadrovskaDetail(tr.dataset.matBr);
});

// ---------- SLANJE EMAILA (lekarski izveštaj + Obrazac 6 za označene zaposlene) ----------
//
// Web stranica ne može da otvori novi mail sa prilozima (mailto: ne podržava priloge).
// Zato pravimo .eml nacrt poruke (sa zaglavljem X-Unsent: 1) sa ubačenim prilozima i
// nudimo ga za preuzimanje: Outlook (Windows) ga otvara kao novu poruku spremnu za slanje,
// a u Apple Mail-u se otvori kao primljena poruka, pa se šalje sa Poruka → Pošalji ponovo.

function osveziKadrovskaIzbor() {
  const n = kadrovskaIzabrani.size;
  kadrovskaEls.emailBtn.textContent = `Pošalji email (${n})`;
  kadrovskaEls.emailBtn.disabled = n === 0;
  const oznaceniPrikazani = kadrovskaPrikazani.filter((m) => kadrovskaIzabrani.has(m)).length;
  kadrovskaEls.checkAll.checked = kadrovskaPrikazani.length > 0 && oznaceniPrikazani === kadrovskaPrikazani.length;
  kadrovskaEls.checkAll.indeterminate = oznaceniPrikazani > 0 && oznaceniPrikazani < kadrovskaPrikazani.length;
}

kadrovskaEls.tbody.addEventListener('change', (e) => {
  const cb = e.target.closest('.kadrovska-check');
  if (!cb) return;
  if (cb.checked) kadrovskaIzabrani.add(cb.dataset.matBr);
  else kadrovskaIzabrani.delete(cb.dataset.matBr);
  osveziKadrovskaIzbor();
});

kadrovskaEls.checkAll.addEventListener('change', () => {
  const oznaci = kadrovskaEls.checkAll.checked;
  kadrovskaPrikazani.forEach((m) => {
    if (oznaci) kadrovskaIzabrani.add(m);
    else kadrovskaIzabrani.delete(m);
  });
  kadrovskaEls.tbody.querySelectorAll('.kadrovska-check').forEach((cb) => { cb.checked = oznaci; });
  osveziKadrovskaIzbor();
});

// Nazivi priloga bez kvačica i specijalnih znakova — neki mail klijenti loše prikazuju
// UTF-8 nazive fajlova u prilozima.
function bezbedanNazivFajla(text) {
  const mapa = { Đ: 'Dj', đ: 'dj', Ž: 'Z', ž: 'z', Ć: 'C', ć: 'c', Č: 'C', č: 'c', Š: 'S', š: 's' };
  return String(text || '')
    .replace(/[ĐđŽžĆćČčŠš]/g, (ch) => mapa[ch])
    .replace(/[^A-Za-z0-9._-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
}

function blobUBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function utf8UBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

// MIME zahteva redove od najviše 76 znakova za base64 sadržaj
function prelomiBase64(b64) {
  return (b64.match(/.{1,76}/g) || []).join('\r\n');
}

function napraviEml({ subject, body, prilozi }) {
  const granica = '----=_BZR_' + Date.now().toString(36) + Math.random().toString(36).slice(2);
  const delovi = [
    'X-Unsent: 1',
    'To: ',
    `Subject: =?UTF-8?B?${utf8UBase64(subject)}?=`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${granica}"`,
    '',
    `--${granica}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    prelomiBase64(utf8UBase64(body.replace(/\r?\n/g, '\r\n'))),
  ];
  prilozi.forEach((p) => {
    delovi.push(
      `--${granica}`,
      `Content-Type: ${p.contentType}; name="${p.naziv}"`,
      'Content-Transfer-Encoding: base64',
      `Content-Disposition: attachment; filename="${p.naziv}"`,
      '',
      prelomiBase64(p.base64),
    );
  });
  delovi.push(`--${granica}--`, '');
  return delovi.join('\r\n');
}

function contentTypeZaFajl(naziv, blob) {
  if (blob && blob.type) return blob.type;
  const ext = (naziv.split('.').pop() || '').toLowerCase();
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (ext === 'doc') return 'application/msword';
  return 'application/octet-stream';
}

kadrovskaEls.emailBtn.addEventListener('click', async () => {
  const matBrovi = [...kadrovskaIzabrani];
  if (matBrovi.length === 0) return;

  const btn = kadrovskaEls.emailBtn;
  const originalLabel = btn.textContent;
  btn.disabled = true;
  kadrovskaEls.emailInfo.classList.add('hidden');

  try {
    btn.textContent = 'Tražim dokumente...';
    const [pregledi, obrasci] = await Promise.all([
      supabaseClient
        .schema('bzr')
        .from('lekarski_pregledi')
        .select('mat_br, datum_pregleda, vazi_do, izvestaj_storage_path')
        .in('mat_br', matBrovi)
        .not('izvestaj_storage_path', 'is', null)
        .order('datum_pregleda', { ascending: false }),
      supabaseClient
        .schema('bzr')
        .from('obrazac6_dokumenti')
        .select('mat_br, datum_obuke, storage_path, naziv_fajla')
        .in('mat_br', matBrovi)
        .order('datum_obuke', { ascending: false })
        .order('created_at', { ascending: false }),
    ]);
    if (pregledi.error) throw new Error('Greška pri čitanju lekarskih pregleda: ' + pregledi.error.message);
    if (obrasci.error) throw new Error('Greška pri čitanju Obrazaca 6: ' + obrasci.error.message);

    // Liste su sortirane od najnovijeg — prvi red po zaposlenom je poslednji
    const poslednjiPregled = new Map();
    (pregledi.data || []).forEach((p) => { if (!poslednjiPregled.has(p.mat_br)) poslednjiPregled.set(p.mat_br, p); });
    const poslednjiObrazac6 = new Map();
    (obrasci.data || []).forEach((o) => { if (!poslednjiObrazac6.has(o.mat_br)) poslednjiObrazac6.set(o.mat_br, o); });

    const imePo = new Map(kadrovskaCache.map((k) => [k.mat_br, k.prezime_ime]));
    const zaposleni = matBrovi
      .map((m) => ({ matBr: m, ime: imePo.get(m) || m }))
      .sort((a, b) => a.ime.localeCompare(b.ime, 'sr'));

    const zaPreuzimanje = [];
    const redoviTela = [];
    const nedostaje = [];

    zaposleni.forEach(({ matBr, ime }) => {
      const pr = poslednjiPregled.get(matBr);
      const o6 = poslednjiObrazac6.get(matBr);
      const stavke = [];
      if (pr) {
        const ext = (pr.izvestaj_storage_path.split('.').pop() || 'pdf').toLowerCase();
        zaPreuzimanje.push({
          bucket: IZVESTAJ_BUCKET,
          path: pr.izvestaj_storage_path,
          naziv: `Lekarski_${bezbedanNazivFajla(ime)}_${pr.datum_pregleda}.${ext}`,
        });
        stavke.push(`lekarski pregled od ${formatDatumIso(pr.datum_pregleda)}${pr.vazi_do ? ` (važi do ${formatDatumIso(pr.vazi_do)})` : ''}`);
      } else {
        nedostaje.push(`${ime}: nema izveštaja o lekarskom pregledu na Supabase-u`);
      }
      if (o6) {
        const ext = (o6.storage_path.split('.').pop() || 'pdf').toLowerCase();
        zaPreuzimanje.push({
          bucket: OBRAZAC6_BUCKET,
          path: o6.storage_path,
          naziv: `Obrazac6_${bezbedanNazivFajla(ime)}_${o6.datum_obuke}.${ext}`,
        });
        stavke.push(`Obrazac 6 od ${formatDatumIso(o6.datum_obuke)}`);
      } else {
        nedostaje.push(`${ime}: nema sačuvanog Obrasca 6`);
      }
      redoviTela.push(`- ${ime}: ${stavke.length ? stavke.join('; ') : 'nema dokumenata'}`);
    });

    if (zaPreuzimanje.length === 0) {
      throw new Error('Za označene zaposlene nema nijednog dokumenta na Supabase-u.\n\n' + nedostaje.join('\n'));
    }

    const prilozi = [];
    for (let i = 0; i < zaPreuzimanje.length; i++) {
      const f = zaPreuzimanje[i];
      btn.textContent = `Preuzimam ${i + 1}/${zaPreuzimanje.length}...`;
      const { data: blob, error } = await supabaseClient.storage.from(f.bucket).download(f.path);
      if (error || !blob) throw new Error(`Preuzimanje fajla ${f.naziv} nije uspelo: ` + (error ? error.message : 'nepoznata greška'));
      prilozi.push({ naziv: f.naziv, contentType: contentTypeZaFajl(f.naziv, blob), base64: await blobUBase64(blob), velicina: blob.size });
    }

    const danas = formatDatumSrpski(new Date());
    const body = [
      'Poštovani,',
      '',
      'u prilogu su izveštaji o lekarskim pregledima i Obrasci 6 (evidencija o obučenosti za BZR i LZO) za sledeće zaposlene:',
      '',
      ...redoviTela,
      '',
      'Srdačan pozdrav',
    ].join('\n');

    const eml = napraviEml({
      subject: `BZR dokumenta — lekarski pregledi i Obrasci 6 (${danas})`,
      body,
      prilozi,
    });
    triggerDownload(new Blob([eml], { type: 'message/rfc822' }), `BZR_dokumenta_${new Date().toISOString().slice(0, 10)}.eml`);

    const ukupnoMb = prilozi.reduce((s, p) => s + p.velicina, 0) / (1024 * 1024);
    const poruke = [
      `Preuzet je nacrt emaila sa ${prilozi.length} priloga (${ukupnoMb.toFixed(1)} MB). Otvori ga iz foldera za preuzimanja (Downloads):`,
      '• Outlook (Windows): otvara se kao nova poruka — upiši primaoca i pošalji.',
      '• Apple Mail: otvara se kao primljena poruka — izaberi Poruka → Pošalji ponovo (⇧⌘D).',
    ];
    if (ukupnoMb > 20) poruke.push(`⚠ Ukupna veličina priloga je ${ukupnoMb.toFixed(1)} MB — mnogi mail serveri ne primaju poruke veće od ~20 MB. Razmisli da pošalješ u više delova.`);
    if (nedostaje.length) poruke.push('', 'Nije ubačeno:', ...nedostaje.map((n) => '• ' + n));
    kadrovskaEls.emailInfo.textContent = poruke.join('\n');
    kadrovskaEls.emailInfo.classList.remove('hidden');
  } catch (err) {
    alert(err.message);
  } finally {
    btn.textContent = originalLabel;
    osveziKadrovskaIzbor();
  }
});

// Red iz kadrovske + red iz bzr.v_rizik_status, u obliku koji očekuje panel
// "Detalji zaposlenog" (isti oblik kao red iz v_zaposleni_status_rizika).
function kadrovskaUZaposlenog(matBr) {
  const r = kadrovskaCache.find((k) => k.mat_br === matBr);
  if (!r) return null;
  const rz = rizikPoMatBr.get(matBr) || {};
  return {
    mat_br: r.mat_br,
    prezime_ime: r.prezime_ime,
    radno_mesto: r.radno_mesto,
    radno_mesto_kadrovska: r.radno_mesto_kadrovska,
    radno_mesto_rucno: r.radno_mesto_rucno,
    radna_jedinica: r.radna_jedinica,
    aktivan: r.aktivan,
    // Za pre-fill Uputa
    jmbg: r.jmbg || null,
    datum_rodjenja: r.datum_rodjenja || null,
    ime_oca: r.ime_oca || null,
    sifra_radnog_mesta: rz.sifra_radnog_mesta || null,
    povecan_rizik: !!rz.povecan_rizik,
    povecan_rizik_po_aktu: !!rz.povecan_rizik_po_aktu,
    // Ručni izuzetak uvek ima prednost, pa je njegova vrednost upravo povecan_rizik
    rizik_override: rz.rizik_rucno ? !!rz.povecan_rizik : null,
    rizik_napomena: rz.rizik_napomena || null,
  };
}

els.backToList.addEventListener('click', () => {
  showView(els.zaposleniView);
});

// ---------- OBRAZAC 1 (evidencija o radnim mestima sa povećanim rizikom, zaposlenima i
// lekarskim pregledima) — generiše se kao .docx po zvaničnom šablonu, jedan red po
// zaposlenom sa povećanim rizikom, sa istorijom lekarskih pregleda (prethodni + do 4
// najnovija periodična/vanredna pregleda).

// lista: redovi sa mat_br, prezime_ime, radno_mesto, sifra_radnog_mesta, povecan_rizik
// (kadrovska preko kadrovskaUZaposlenog); btn: dugme koje je pokrenulo
async function generisiObrazac1(lista, btn) {
  const rizicni = lista.filter((z) => z.povecan_rizik);
  if (rizicni.length === 0) {
    alert('Nema zaposlenih sa povećanim rizikom za Obrazac 1.');
    return;
  }

  btn.disabled = true;
  const originalLabel = btn.textContent;
  btn.textContent = 'Pripremam...';

  try {
    const matBrovi = rizicni.map((z) => z.mat_br);

    const { data: katalog, error: katalogErr } = await supabaseClient
      .schema('bzr')
      .from('radna_mesta_rizik')
      .select('sifra_radnog_mesta, periodicitet_meseci')
      .eq('aktivan', true);
    if (katalogErr) throw katalogErr;
    const periodicitetMap = {};
    (katalog || []).forEach((r) => { periodicitetMap[r.sifra_radnog_mesta] = r.periodicitet_meseci; });

    const { data: pregledi, error: pregErr } = await supabaseClient
      .schema('bzr')
      .from('lekarski_pregledi')
      .select('mat_br, vrsta_pregleda, datum_pregleda, vazi_do, broj_uverenja, rezultat')
      .in('mat_br', matBrovi)
      .order('datum_pregleda', { ascending: true });
    if (pregErr) throw pregErr;

    const pregrediPoZaposlenom = {};
    (pregledi || []).forEach((p) => {
      if (!pregrediPoZaposlenom[p.mat_br]) pregrediPoZaposlenom[p.mat_br] = [];
      pregrediPoZaposlenom[p.mat_br].push(p);
    });

    const redovi = rizicni
      .slice()
      .sort((a, b) => (a.prezime_ime || '').localeCompare(b.prezime_ime || ''))
      .map((z, idx) => {
        const svi = pregrediPoZaposlenom[z.mat_br] || [];
        const prethodni = svi.find((p) => p.vrsta_pregleda === 'prethodni');
        // Periodični i vanredni pregledi zajedno, hronološki (niz je već sortiran rastuće
        // po datumu) — uzimamo poslednja 4, jer šablon ima 4 reda za njih.
        const periodicni = svi.filter((p) => p.vrsta_pregleda !== 'prethodni').slice(-4);

        const red = {
          redni_broj: `${idx + 1}.`,
          radno_mesto: z.radno_mesto || '',
          ime_prezime: z.prezime_ime || '',
          interval: periodicitetMap[z.sifra_radnog_mesta] != null ? String(periodicitetMap[z.sifra_radnog_mesta]) : '',
          datum_prethodni: (prethodni && formatDatumIso(prethodni.datum_pregleda)) || '',
          sledeci_prethodni: (prethodni && formatDatumIso(prethodni.vazi_do)) || '',
          broj_prethodni: (prethodni && prethodni.broj_uverenja) || '',
          ocena_prethodni: (prethodni && prethodni.rezultat) || '',
          mere_prethodni: '',
        };

        for (let i = 0; i < 4; i++) {
          const p = periodicni[i];
          red[`datum_p${i + 1}`] = (p && formatDatumIso(p.datum_pregleda)) || '';
          red[`sledeci_p${i + 1}`] = (p && formatDatumIso(p.vazi_do)) || '';
          red[`broj_p${i + 1}`] = (p && p.broj_uverenja) || '';
          red[`ocena_p${i + 1}`] = (p && p.rezultat) || '';
          red[`mere_p${i + 1}`] = '';
        }
        return red;
      });

    const resp = await fetch('templates/obrazac1-template.docx');
    if (!resp.ok) throw new Error('Ne mogu da učitam šablon Obrasca 1 (templates/obrazac1-template.docx).');
    const templateBuf = await resp.arrayBuffer();

    const zip = new window.PizZip(templateBuf);
    const doc = new window.Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
    doc.render({ zaposleni: redovi });

    const blob = doc.getZip().generate({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    const danasOznaka = formatDatumSrpski(new Date()).replace(/\./g, '-').replace(/-+$/, '');
    triggerDownload(blob, `Obrazac1_${danasOznaka}.docx`);
  } catch (err) {
    alert('Greška pri generisanju Obrasca 1: ' + (err.message || err));
  } finally {
    btn.disabled = false;
    btn.textContent = originalLabel;
  }
}


// ---------- DETALJI + LEKARSKI PREGLEDI ----------

// Panel "Detalji zaposlenog" se otvara iz Kadrovske evidencije
function nadjiZaposlenog(matBr) {
  return kadrovskaUZaposlenog(matBr);
}

async function openKadrovskaDetail(matBr) {
  await prikaziDetalj(matBr);
}

function prikaziZaglavljeDetalja(z) {
  els.detailIme.textContent = z.prezime_ime;
  const rizikBadge = z.povecan_rizik
    ? ' · <span class="badge badge-risk">povećan rizik</span>'
    : '';
  const rucno = z.radno_mesto_rucno
    ? ` <span class="badge">ručno</span> (u kadrovskoj: ${escapeHtml(z.radno_mesto_kadrovska || '—')})`
    : '';
  els.detailMeta.innerHTML =
    `Mat. br. ${escapeHtml(z.mat_br)} · ${escapeHtml(z.radno_mesto || '—')}${rucno} · ${escapeHtml(z.radna_jedinica || '—')}${rizikBadge}`;
}

// Posle čuvanja ručnog radnog mesta ili rizika: ponovo učitaj liste i osveži panel,
// osim ako je korisnik u međuvremenu otvorio drugog zaposlenog.
async function osveziDetaljPosleCuvanja(matBr) {
  await Promise.all([loadZaposleni(), loadKadrovska()]);
  if (!trenutniZaposleni || trenutniZaposleni.mat_br !== matBr) return;
  const z = nadjiZaposlenog(matBr);
  if (!z) return;
  trenutniZaposleni = z;
  prikaziZaglavljeDetalja(z);
  prikaziRizikStatus(z);
  await prikaziIzborRadnogMesta(z);
}

// ---------- RADNO MESTO (ručna izmena, samo u BZR evidenciji) ----------

// Padajuća lista: "iz kadrovske" + aktivna radna mesta iz kataloga. Bira se iz kataloga
// (a ne slobodan tekst) jer šifra određuje rizik i sadržaj Obrasca 6 i Uputa.
async function prikaziIzborRadnogMesta(z) {
  els.radnoMestoError.classList.add('hidden');
  els.radnoMestoSavedMsg.classList.add('hidden');
  els.radnoMestoSelect.innerHTML = '';
  els.radnoMestoSaveBtn.disabled = true;

  const { data, error } = await supabaseClient
    .schema('bzr')
    .from('radna_mesta_rizik')
    .select('sifra_radnog_mesta, naziv')
    .eq('aktivan', true)
    .order('naziv', { ascending: true });

  if (!trenutniZaposleni || trenutniZaposleni.mat_br !== z.mat_br) return;
  if (error) {
    els.radnoMestoError.textContent = 'Greška pri učitavanju kataloga radnih mesta: ' + error.message;
    els.radnoMestoError.classList.remove('hidden');
    return;
  }

  const izabrana = z.radno_mesto_rucno ? z.sifra_radnog_mesta : '';
  const lista = (data || []).map((r) => ({ sifra: r.sifra_radnog_mesta, naziv: r.naziv || r.sifra_radnog_mesta }));
  // Ranije izabrano mesto koje više nije aktivno u katalogu i dalje mora da se vidi
  if (izabrana && !lista.some((r) => r.sifra === izabrana)) {
    lista.unshift({ sifra: izabrana, naziv: z.radno_mesto_rucno });
  }

  els.radnoMestoSelect.append(new Option(`Iz kadrovske: ${z.radno_mesto_kadrovska || '—'}`, ''));
  lista.forEach((r) => {
    const o = new Option(`${r.naziv} (šifra ${r.sifra})`, r.sifra);
    o.dataset.naziv = r.naziv;
    els.radnoMestoSelect.append(o);
  });
  els.radnoMestoSelect.value = izabrana;
  els.radnoMestoSaveBtn.disabled = false;
}

els.radnoMestoSaveBtn.addEventListener('click', async () => {
  if (!trenutniZaposleni) return;
  els.radnoMestoError.classList.add('hidden');
  els.radnoMestoSavedMsg.classList.add('hidden');

  const matBr = trenutniZaposleni.mat_br;
  const opcija = els.radnoMestoSelect.selectedOptions[0];
  if (!opcija) return;

  els.radnoMestoSaveBtn.disabled = true;
  const tabela = supabaseClient.schema('bzr').from('radno_mesto_override');
  const { error } = opcija.value === ''
    ? await tabela.delete().eq('mat_br', matBr) // nazad na radno mesto iz kadrovske
    : await tabela.upsert({ mat_br: matBr, sifra_radnog_mesta: opcija.value, radno_mesto: opcija.dataset.naziv });
  els.radnoMestoSaveBtn.disabled = false;

  if (error) {
    els.radnoMestoError.textContent = 'Greška pri čuvanju: ' + error.message;
    els.radnoMestoError.classList.remove('hidden');
    return;
  }

  await osveziDetaljPosleCuvanja(matBr);
  if (trenutniZaposleni && trenutniZaposleni.mat_br === matBr) els.radnoMestoSavedMsg.classList.remove('hidden');
});

async function prikaziDetalj(matBr) {
  trenutniZaposleni = nadjiZaposlenog(matBr);
  if (!trenutniZaposleni) return;

  prikaziZaglavljeDetalja(trenutniZaposleni);
  prikaziRizikStatus(trenutniZaposleni);
  await Promise.all([ucitajLicnePodatkeZaUput(matBr), prikaziIzborRadnogMesta(trenutniZaposleni)]);

  showView(els.detailView);
  await loadPregledi(matBr);
}

// Lični podaci za "Uput za periodični lekarski pregled" (JMBG, datum/mesto rođenja,
// zanimanje) -- ne dolaze iz Adamove baze, čuvaju se lokalno po zaposlenom
// (bzr.zaposleni_licni_podaci) i sama aplikacija ih predlaže sledeći put.
// Prva slova reči velika, ostalo malo -- za sastavljanje imena iz kadrovske
// (koja stoje velikim slovima, npr. "PETROVIĆ PETAR").
function velikoPrvoSlovo(str) {
  return (str || '')
    .toLocaleLowerCase('sr-Latn-RS')
    .replace(/(^|[\s-])\p{L}/gu, (c) => c.toLocaleUpperCase('sr-Latn-RS'));
}

// "PREZIME IME" (kako stoji u kadrovskoj, prezime_ime je JEDNO polje) + ime oca
// -> predlog za "Ime, očevo ime i prezime". Ovo je samo PREDLOG, ostaje u
// izmenjivom polju koje korisnik proveri/ispravi pre generisanja uputa --
// pretpostavka da je poslednja reč ime a sve pre nje prezime nije tačna za
// svakoga (prezimena od dve reči i sl).
function predlogImeOcevoPrezime(prezimeIme, imeOca) {
  const reci = (prezimeIme || '').trim().split(/\s+/).filter(Boolean);
  if (!reci.length) return '';
  const ime = reci.length > 1 ? reci[reci.length - 1] : '';
  const prezime = reci.length > 1 ? reci.slice(0, -1).join(' ') : reci[0];
  const delovi = [velikoPrvoSlovo(ime), velikoPrvoSlovo(imeOca), velikoPrvoSlovo(prezime)].filter(Boolean);
  return delovi.join(' ');
}

async function ucitajLicnePodatkeZaUput(matBr) {
  els.uputImeOcevoPrezimeInput.value = '';
  els.uputJmbgInput.value = '';
  els.uputDatumRodjenjaInput.value = '';
  els.uputMestoRodjenjaInput.value = '';
  els.uputZanimanjeInput.value = '';

  const { data, error } = await supabaseClient
    .schema('bzr')
    .from('zaposleni_licni_podaci')
    .select('ime_ocevo_ime_prezime, jmbg, datum_rodjenja, mesto_rodjenja_opstina, zanimanje, ime_oca')
    .eq('mat_br', matBr)
    .maybeSingle();

  // JMBG, datum rođenja i ime oca dolaze iz kadrovske (v_radnici_kadrovska, koju
  // spoljni proces drži ažurnom). Ručno sačuvana vrednost
  // iz zaposleni_licni_podaci se koristi samo ako kadrovska nema podatak.
  // Mesto rođenja, zanimanje i potvrđeno "ime, očevo ime i prezime" ne postoje u
  // kadrovskoj, pa i dalje dolaze samo iz ručnog unosa.
  const licni = (!error && data) || {};
  const k = trenutniZaposleni || {};
  const imeOca = k.ime_oca || licni.ime_oca || null;

  els.uputJmbgInput.value = k.jmbg || licni.jmbg || '';
  els.uputDatumRodjenjaInput.value = k.datum_rodjenja || licni.datum_rodjenja || '';
  els.uputMestoRodjenjaInput.value = licni.mesto_rodjenja_opstina || '';
  els.uputZanimanjeInput.value = licni.zanimanje || '';

  if (licni.ime_ocevo_ime_prezime) {
    els.uputImeOcevoPrezimeInput.value = licni.ime_ocevo_ime_prezime;
  } else if (imeOca && k.prezime_ime) {
    // Nema ručno potvrđenog imena -- ponudi predlog iz kadrovske, ali ga
    // ne čuvaj dok korisnik sam ne proveri i klikne "Generiši".
    els.uputImeOcevoPrezimeInput.value = predlogImeOcevoPrezime(k.prezime_ime, imeOca);
    els.uputImeOcevoPrezimeInput.placeholder = 'Predlog iz kadrovske — proveri redosled i ispravi ako treba';
  }
}

// ---------- STATUS RIZIKA (ručni izuzetak od kataloga radnih mesta) ----------

function prikaziRizikStatus(z) {
  els.rizikError.classList.add('hidden');
  els.rizikSavedMsg.classList.add('hidden');

  els.rizikPoAktuInfo.classList.remove('rizik-po-aktu-da', 'rizik-po-aktu-ne');
  if (z.povecan_rizik_po_aktu) {
    els.rizikPoAktuInfo.innerHTML = 'Prema Aktu o proceni rizika, ovo radno mesto <strong>JESTE</strong> sa povećanim rizikom.';
    els.rizikPoAktuInfo.classList.add('rizik-po-aktu-da');
  } else {
    els.rizikPoAktuInfo.innerHTML = 'Prema Aktu o proceni rizika, ovo radno mesto <strong>NIJE</strong> sa povećanim rizikom.';
    els.rizikPoAktuInfo.classList.add('rizik-po-aktu-ne');
  }

  if (z.rizik_override === true) {
    els.rizikOverrideSelect.value = 'da';
  } else if (z.rizik_override === false) {
    els.rizikOverrideSelect.value = 'ne';
  } else {
    els.rizikOverrideSelect.value = '';
  }
  els.rizikNapomenaInput.value = z.rizik_napomena || '';

  // Obrazac 6 (evidencija o obučenosti za BZR i LZO) se generiše za SVE zaposlene,
  // ne samo za one sa povećanim rizikom -- "Uput za periodični lekarski pregled" i dalje
  // ostaje vezan samo za zaposlene sa povećanim rizikom (njima se periodični lekarski
  // pregled i radi).
  els.obrazac6Section.classList.remove('hidden');
  els.obrazac6GenError.classList.add('hidden');
  els.obrazac6UploadError.classList.add('hidden');
  els.obrazac6UploadForm.reset();
  resetObrazac6Picker();
  loadObrasci6(z.mat_br);
  els.uputLekarskiSection.classList.toggle('hidden', !z.povecan_rizik);
  els.uputGenError.classList.add('hidden');
  els.uputSacuvajError.classList.add('hidden');
  els.uputSacuvajOk.classList.add('hidden');
}

els.rizikSaveBtn.addEventListener('click', async () => {
  if (!trenutniZaposleni) return;
  els.rizikError.classList.add('hidden');
  els.rizikSavedMsg.classList.add('hidden');

  const izbor = els.rizikOverrideSelect.value; // '', 'da', 'ne'
  const napomena = els.rizikNapomenaInput.value.trim() || null;
  const matBr = trenutniZaposleni.mat_br;

  els.rizikSaveBtn.disabled = true;
  let error;

  if (izbor === '') {
    // Automatski (prema Aktu) — briše ručni izuzetak ako postoji
    ({ error } = await supabaseClient.schema('bzr').from('rizik_override').delete().eq('mat_br', matBr));
  } else {
    ({ error } = await supabaseClient.schema('bzr').from('rizik_override').upsert({
      mat_br: matBr,
      povecan_rizik: izbor === 'da',
      napomena,
    }));
  }

  els.rizikSaveBtn.disabled = false;

  if (error) {
    els.rizikError.textContent = 'Greška pri čuvanju: ' + error.message;
    els.rizikError.classList.remove('hidden');
    return;
  }

  els.rizikSavedMsg.classList.remove('hidden');
  await osveziDetaljPosleCuvanja(matBr);
});

// ---------- OBRAZAC 6 (generisanje .docx iz stvarnih podataka) ----------

// Popunjava šablon Obrasca 6 podacima o trenutnom zaposlenom i vraća .docx kao Blob.
// Isti dokument se koristi i za .docx i za PDF verziju.
async function napraviObrazac6Docx(razlogObuke) {
  const { data: rmRow, error: rmError } = await supabaseClient
    .schema('bzr')
    .from('radna_mesta_rizik')
    .select('opis_posla, lzo_lista, opasnosti, mere')
    .eq('sifra_radnog_mesta', trenutniZaposleni.sifra_radnog_mesta)
    .eq('aktivan', true)
    .maybeSingle();

  if (rmError) throw new Error('Greška pri čitanju kataloga radnih mesta: ' + rmError.message);

  if (!rmRow || !rmRow.opis_posla) {
    throw new Error(
      `Za radno mesto "${trenutniZaposleni.radno_mesto || ''}" još nisu popunjeni opis posla / LZO / ` +
      'opasnosti / mere u katalogu (tabela radna_mesta_rizik). Dopuni ih pa pokušaj ponovo.'
    );
  }

  // ?v=... — promeni pri izmeni šablona, da browser ne bi koristio staru verziju iz keša
  const resp = await fetch('templates/obrazac6-template.docx?v=20261016');
  if (!resp.ok) throw new Error('Ne mogu da učitam šablon Obrasca 6 (templates/obrazac6-template.docx).');
  const templateBuf = await resp.arrayBuffer();

  const zip = new window.PizZip(templateBuf);
  const doc = new window.Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });

  const danas = formatDatumSrpski(new Date());

  // Šablon Obrasca 6 je ceo na ćirilici — sav tekst koji ubacujemo (iz baze, kataloga
  // radnih mesta i forme, gde se sve čuva na latinici) transliterujemo pre umetanja,
  // da fajl ne bi ispao mešovit. Datumi (danas) su brojevi, ne treba ih transliterovati.
  // radno_mesto ide kroz radnoMestoLatinicaUCirilicu jer neka radna mesta imaju oblik
  // "Srpski naziv/ English translation" -- engleski deo iza kose crte treba da ostane
  // na latinici.
  doc.render({
    ime_prezime: latinicaUCirilicu(trenutniZaposleni.prezime_ime || ''),
    radno_mesto: radnoMestoLatinicaUCirilicu(trenutniZaposleni.radno_mesto || ''),
    opis_posla: latinicaUCirilicu(rmRow.opis_posla || ''),
    razlog_obuke: latinicaUCirilicu(razlogObuke),
    datum_obuke_teor: danas,
    datum_obuke_prakt: danas,
    datum_provere_teor: danas,
    datum_provere_prakt: danas,
    lzo_lista: latinicaUCirilicu(rmRow.lzo_lista || ''),
    datum_lzo: danas,
    opasnosti: latinicaUCirilicu(rmRow.opasnosti || ''),
    mere: latinicaUCirilicu(rmRow.mere || ''),
    obavestenja: latinicaUCirilicu(
      `Upoznat sa Aktom o proceni rizika za radno mesto ${trenutniZaposleni.radno_mesto || ''} ` +
      'i internim uputstvima poslodavca o bezbednosti i zdravlju na radu.'
    ),
  });

  return doc.getZip().generate({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

// PDF verzija: popunjeni .docx se prikaže u skrivenom delu stranice (docx-preview), svaka
// strana se "fotografiše" (html2canvas) i složi u A4 PDF (jsPDF). Biblioteke su velike
// (~700 KB), pa se učitavaju tek pri prvom kliku na PDF dugme, ne pri otvaranju aplikacije.
// Tekst u PDF-u je slika (ne može da se označi/kopira) — za izmene služi .docx verzija.
const PDF_BIBLIOTEKE = [
  'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
  'https://cdn.jsdelivr.net/npm/docx-preview@0.3.2/dist/docx-preview.min.js',
  'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',
  'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
];

function ucitajSkriptu(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[data-src="${src}"]`)) return resolve();
    const el = document.createElement('script');
    el.src = src;
    el.dataset.src = src;
    el.onload = () => resolve();
    el.onerror = () => { el.remove(); reject(new Error('Ne mogu da učitam biblioteku za PDF (' + src + '). Proveri internet vezu.')); };
    document.head.appendChild(el);
  });
}

// Traži mesto za rez strane: idući naviše od najniže moguće tačke, prvi red piksela u kome
// skoro nema tamnih tačaka (samo vertikalne linije tabele) — to je razmak između redova
// teksta. Ako takav red ne postoji u donjih ~20% strane, seče na punoj visini.
function nadjiRez(pikseli, sirina, pocetak, maxVisina) {
  const dozvoljenoTamnih = Math.max(4, Math.round(sirina * 0.03));
  const najmanje = Math.round(maxVisina * 0.8);
  for (let h = maxVisina; h > najmanje; h--) {
    const red = (pocetak + h) * sirina * 4;
    let tamnih = 0;
    for (let x = 0; x < sirina; x++) {
      const i = red + x * 4;
      if (pikseli[i] + pikseli[i + 1] + pikseli[i + 2] < 600) {
        tamnih++;
        if (tamnih > dozvoljenoTamnih) break;
      }
    }
    if (tamnih <= dozvoljenoTamnih) return h;
  }
  return maxVisina;
}

// Slika iz prikaza dokumenta kao PNG data URL (čuva providnost — potpisi su providni PNG)
function slikaUPng(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  return c.toDataURL('image/png');
}

async function docxUPdf(docxBlob) {
  for (const src of PDF_BIBLIOTEKE) await ucitajSkriptu(src);

  // Dokument se prikazuje u zasebnom, praznom iframe-u (van ekrana), a ne direktno u
  // stranici: inače bi stilovi aplikacije (razmaci u ćelijama tabela, font Barlow...)
  // "procurili" u prikaz i redovi bi bili znatno viši nego u Word-u.
  const okvir = document.createElement('iframe');
  okvir.setAttribute('style', 'position:fixed;left:-20000px;top:0;width:1000px;height:1500px;border:0;');
  document.body.appendChild(okvir);
  const okvirDoc = okvir.contentDocument;
  okvirDoc.open();
  okvirDoc.write('<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#fff"></body></html>');
  okvirDoc.close();
  const host = okvirDoc.body;

  try {
    await window.docx.renderAsync(docxBlob, host, okvirDoc.head, {
      inWrapper: false,
      breakPages: true,
      useBase64URL: true,
      experimental: true,
    });
    // docx-preview pretvara poravnanje REDA tabele (Word: položaj tabele na strani) u
    // centriranje teksta u svim ćelijama tog reda. Word to ne radi — ćelije bez sopstvenog
    // poravnanja ostaju levo — pa to uklanjamo.
    host.querySelectorAll('tr').forEach((tr) => { tr.style.textAlign = ''; });
    // Prored kao u Word-u. Word "single" prored za Arial je ≈ 1,15 visine slova i računa ga
    // samo po fontu teksta; browser bi visinu reda računao i po podrazumevanom fontu pasusa
    // (12 pt iz šablona), pa bi svaki red bio viši nego u Word-u. Zato pasus dobija veličinu
    // fonta svog teksta (prazni pasusi 10 pt, kao ostatak Obrasca 6). Uz zadat prored
    // html2canvas i ne pomera tekst naniže (sa "normal" je poslednji red prelazio liniju).
    const prored = okvirDoc.createElement('style');
    // font-kerning: none — Word ne primenjuje kerning (osim ako je izričito uključen), pa
    // bez ovoga Chrome slaže slova gušće i tekst se u ćelijama lomi na drugim mestima.
    prored.textContent = 'section.docx p, section.docx span { line-height: 1.15 !important; font-kerning: none; }';
    okvirDoc.head.appendChild(prored);
    host.querySelectorAll('section.docx p').forEach((p) => {
      const tekst = [...p.querySelectorAll('span')].filter((sp) => sp.textContent.trim());
      const velicine = tekst
        .map((sp) => parseFloat(okvirDoc.defaultView.getComputedStyle(sp).fontSize))
        .filter((v) => v > 0);
      p.style.fontSize = velicine.length ? Math.max(...velicine) + 'px' : '10pt';
      // I font pasusa kao font teksta — inače se visina reda računa i po drugom fontu
      // (drugačiji gornji/donji deo slova), pa je svaki red ~4% viši nego u Word-u.
      p.style.fontFamily = tekst.length ? okvirDoc.defaultView.getComputedStyle(tekst[0]).fontFamily : 'Arial';
    });
    if (okvirDoc.fonts && okvirDoc.fonts.ready) await okvirDoc.fonts.ready;
    // Tabulatore (npr. naziv/adresa/PIB poslodavca u zaglavlju) docx-preview izračuna tek
    // ~0,5 s posle prikaza — sačekaj da svi dobiju širinu (najduže 2 s).
    for (let t = 0; t < 2000; t += 100) {
      const tabovi = [...host.querySelectorAll('.docx-tab-stop')];
      if (tabovi.every((tab) => tab.getAttribute('style'))) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    // Sačekaj da se učitaju slike iz šablona (potpisi) — inače ih html2canvas ponekad
    // "fotografiše" pre nego što su spremne i u PDF-u ih nema.
    await Promise.all([...host.querySelectorAll('img')].map((img) => (
      img.complete && img.naturalWidth
        ? Promise.resolve()
        : new Promise((resolve) => { img.onload = resolve; img.onerror = resolve; })
    )));

    const strane = [...host.querySelectorAll('section.docx')];
    if (strane.length === 0) throw new Error('Prikaz dokumenta za PDF nije uspeo.');

    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const A4_SIRINA = 210;
    const A4_VISINA = 297;
    let prvaStrana = true;

    for (const strana of strane) {
      // Slike (potpisi) se iscrtavaju posebno, svaka cela na strani svog pasusa: u šablonu su
      // pomerene naviše u odnosu na pasus za koji su vezane, pa bi pri prelomu strane njihov
      // gornji deo ostao na prethodnoj strani.
      const okvirZaSlike = strana.getBoundingClientRect();
      const slike = [...strana.querySelectorAll('img')].map((img) => {
        const b = img.getBoundingClientRect();
        const sidro = img.closest('p') || img.parentElement;
        return {
          img,
          x: b.left - okvirZaSlike.left,
          y: b.top - okvirZaSlike.top,
          w: b.width,
          h: b.height,
          sidroY: sidro.getBoundingClientRect().top - okvirZaSlike.top,
        };
      }).filter((sl) => sl.w > 0 && sl.h > 0);
      slike.forEach((sl) => { sl.img.style.visibility = 'hidden'; });

      const canvas = await window.html2canvas(strana, { scale: 2.5, backgroundColor: '#ffffff', useCORS: true });
      const pikseli = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;

      // Mere strane u CSS pikselima prikaza (r = koliko canvas piksela ima jedan CSS piksel)
      const okvirStrane = strana.getBoundingClientRect();
      const r = canvas.width / okvirStrane.width;
      const pxPoMm = okvirStrane.width / A4_SIRINA;
      const visinaStrane = A4_VISINA * pxPoMm;
      const stil = okvirDoc.defaultView.getComputedStyle(strana);
      const marginaGore = parseFloat(stil.paddingTop) || 0;
      const marginaDole = parseFloat(stil.paddingBottom) || 0;
      // Kraj stvarnog sadržaja (ne visina strane — ona je najmanje cela A4 strana, pa bi
      // zaokruživanje moglo da napravi praznu drugu stranu)
      const krajSadrzaja = Math.max(
        0,
        ...[...strana.querySelectorAll(':scope > article > *, img')]
          .map((el) => el.getBoundingClientRect().bottom - okvirStrane.top)
      );

      // Mesta gde sme da se prelomi strana: početak svakog reda tabele i svakog pasusa/tabele
      // van tabele. Za početak reda koji nije prvi u tabeli pamtimo i levu/desnu ivicu
      // tabele — tu se na dnu strane docrtava linija koja "zatvara" tabelu.
      const prelomi = [];
      strana.querySelectorAll('tr').forEach((tr) => {
        const tabela = tr.closest('table');
        const t = tabela.getBoundingClientRect();
        const prviRed = tabela.rows[0] === tr;
        prelomi.push({
          y: tr.getBoundingClientRect().top - okvirStrane.top,
          linija: prviRed ? null : { levo: t.left - okvirStrane.left, desno: t.right - okvirStrane.left },
        });
      });
      strana.querySelectorAll(':scope > article > p, :scope > article > table').forEach((el) => {
        prelomi.push({ y: el.getBoundingClientRect().top - okvirStrane.top, linija: null });
      });
      prelomi.sort((x, y) => x.y - y.y);

      // Podela na strane (u CSS pikselima): prva strana od vrha (sa svojom gornjom
      // marginom iz dokumenta), sledeće od mesta preloma, sa istom gornjom marginom.
      const delovi = [];
      let od = 0;
      while (od < krajSadrzaja - 1) {
        const prva = delovi.length === 0;
        const granica = prva ? visinaStrane - marginaDole : od + visinaStrane - marginaGore - marginaDole;
        if (krajSadrzaja <= granica) {
          delovi.push({ od, do: krajSadrzaja, linija: null });
          break;
        }
        const kandidat = prelomi.filter((pr) => pr.y > od + 20 && pr.y <= granica).pop();
        if (kandidat) {
          delovi.push({ od, do: kandidat.y, linija: kandidat.linija });
          od = kandidat.y;
        } else {
          // Jedan red je sam veći od strane — seče se unutar njega, između redova teksta
          const odPx = Math.round(od * r);
          const visinaPx = nadjiRez(pikseli, canvas.width, odPx, Math.round((granica - od) * r));
          delovi.push({ od, do: od + visinaPx / r, linija: null });
          od += visinaPx / r;
        }
      }

      delovi.forEach((deo, i) => {
        const pomeraj = i === 0 ? 0 : marginaGore;
        const odPx = Math.round(deo.od * r);
        const visinaPx = Math.max(1, Math.min(Math.round((deo.do - deo.od) * r), canvas.height - odPx));

        const isecak = document.createElement('canvas');
        isecak.width = canvas.width;
        isecak.height = Math.round(visinaStrane * r);
        const ctx = isecak.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, isecak.width, isecak.height);
        ctx.drawImage(canvas, 0, odPx, canvas.width, visinaPx, 0, Math.round(pomeraj * r), canvas.width, visinaPx);

        if (!prvaStrana) pdf.addPage();
        prvaStrana = false;
        pdf.addImage(isecak.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, A4_SIRINA, A4_VISINA);

        // Tabela prelazi na sledeću stranu: zatvori je linijom na dnu ove strane, a na
        // sledećoj strani je otvori linijom na vrhu (ta linija ostaje u isečku prethodne strane)
        pdf.setDrawColor(0);
        pdf.setLineWidth(0.18); // ≈ 0,5 pt, kao linije u Obrascu
        if (deo.linija) {
          const y = (pomeraj + deo.do - deo.od) / pxPoMm;
          pdf.line(deo.linija.levo / pxPoMm, y, deo.linija.desno / pxPoMm, y);
        }
        const prethodni = delovi[i - 1];
        if (prethodni && prethodni.linija) {
          const y = pomeraj / pxPoMm;
          pdf.line(prethodni.linija.levo / pxPoMm, y, prethodni.linija.desno / pxPoMm, y);
        }

        // Slike čiji je pasus na ovoj strani
        const poslednji = i === delovi.length - 1;
        slike
          .filter((sl) => sl.sidroY >= deo.od && (sl.sidroY < deo.do || poslednji))
          .forEach((sl) => {
            const y = Math.max(0, pomeraj + sl.y - deo.od);
            pdf.addImage(slikaUPng(sl.img), 'PNG', sl.x / pxPoMm, y / pxPoMm, sl.w / pxPoMm, sl.h / pxPoMm);
          });
      });
    }

    return pdf.output('blob');
  } finally {
    okvir.remove();
  }
}

// Zajedničko za oba dugmeta: provera, stanje dugmeta, poruka o grešci
async function generisiObrazac6(btn, format) {
  if (!trenutniZaposleni) return;
  els.obrazac6GenError.classList.add('hidden');

  const razlogObuke = els.obrazac6RazlogInput.value.trim();
  if (!razlogObuke) {
    els.obrazac6GenError.textContent = 'Unesi slučaj/razlog obuke.';
    els.obrazac6GenError.classList.remove('hidden');
    return;
  }

  els.obrazac6GenerisiBtn.disabled = true;
  els.obrazac6PdfBtn.disabled = true;
  const originalLabel = btn.textContent;
  btn.textContent = 'Generišem...';

  try {
    const docxBlob = await napraviObrazac6Docx(razlogObuke);

    const bezbedno = (trenutniZaposleni.prezime_ime || 'zaposleni').replace(/[^\p{L}\p{N}]+/gu, '_');
    const osnova = `Obrazac6_${bezbedno}_${new Date().toISOString().slice(0, 10)}`;

    if (format === 'pdf') {
      btn.textContent = 'Pravim PDF...';
      triggerDownload(await docxUPdf(docxBlob), osnova + '.pdf');
    } else {
      triggerDownload(docxBlob, osnova + '.docx');
    }
  } catch (err) {
    let msg = err && err.message ? err.message : String(err);
    if (err && err.properties && Array.isArray(err.properties.errors) && err.properties.errors.length) {
      msg = err.properties.errors
        .map((e) => (e.properties && e.properties.explanation) || e.message)
        .join('; ');
    }
    els.obrazac6GenError.textContent = 'Greška: ' + msg;
    els.obrazac6GenError.classList.remove('hidden');
  } finally {
    els.obrazac6GenerisiBtn.disabled = false;
    els.obrazac6PdfBtn.disabled = false;
    btn.textContent = originalLabel;
  }
}

els.obrazac6GenerisiBtn.addEventListener('click', () => generisiObrazac6(els.obrazac6GenerisiBtn, 'docx'));
els.obrazac6PdfBtn.addEventListener('click', () => generisiObrazac6(els.obrazac6PdfBtn, 'pdf'));

// ---------- OBRAZAC 6 (čuvanje popunjenih obrazaca na Supabase Storage-u) ----------

async function loadObrasci6(matBr) {
  els.obrasci6List.innerHTML = '<p class="info-msg">Učitavanje...</p>';

  const { data, error } = await supabaseClient
    .schema('bzr')
    .from('obrazac6_dokumenti')
    .select('*')
    .eq('mat_br', matBr)
    .order('datum_obuke', { ascending: false });

  // Korisnik je u međuvremenu možda otvorio drugog zaposlenog
  if (!trenutniZaposleni || trenutniZaposleni.mat_br !== matBr) return;

  if (error) {
    els.obrasci6List.innerHTML = `<p class="error-msg">Greška: ${escapeHtml(error.message)}</p>`;
    return;
  }

  if (!data || data.length === 0) {
    els.obrasci6List.innerHTML = '<p class="info-msg">Nema sačuvanih Obrazaca 6.</p>';
    return;
  }

  els.obrasci6List.innerHTML = data.map((d) => `
    <div class="pregled-item">
      <div><strong>${formatDatumIso(d.datum_obuke)}</strong>${d.razlog_obuke ? ` — ${escapeHtml(d.razlog_obuke)}` : ''}</div>
      <div class="pregled-links">
        ${storageLinkHtml(OBRAZAC6_BUCKET, d.storage_path, d.naziv_fajla || 'Obrazac br. 6', d.naziv_fajla || ('Obrazac6_' + (d.datum_obuke || 'dokument') + '.' + (String(d.storage_path).split('.').pop() || 'pdf')))}
      </div>
      <div class="pregled-actions">
        <button type="button" class="danger-link btn-obrisi-obrazac6" data-id="${d.id}" data-path="${escapeAttr(d.storage_path)}">Obriši</button>
      </div>
    </div>
  `).join('');
}

els.obrasci6List.addEventListener('click', async (e) => {
  const btn = e.target.closest('.btn-obrisi-obrazac6');
  if (!btn) return;

  if (!confirm('Da li sigurno želiš da obrišeš ovaj Obrazac 6? Fajl se trajno uklanja sa Supabase-a.')) {
    return;
  }

  btn.disabled = true;

  const { error } = await supabaseClient.schema('bzr').from('obrazac6_dokumenti').delete().eq('id', btn.dataset.id);
  if (error) {
    alert('Greška pri brisanju: ' + error.message);
    btn.disabled = false;
    return;
  }

  await supabaseClient.storage.from(OBRAZAC6_BUCKET).remove([btn.dataset.path]).catch(() => {});

  if (trenutniZaposleni) await loadObrasci6(trenutniZaposleni.mat_br);
  loadKadrovska(); // osveži semafor za Obrazac 6 u listi zaposlenih
});

els.obrazac6UploadForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.obrazac6UploadError.classList.add('hidden');

  if (!trenutniZaposleni) return;

  if (!trenutniObrazac6File) {
    els.obrazac6UploadError.textContent = 'Izaberi fajl Obrasca 6.';
    els.obrazac6UploadError.classList.remove('hidden');
    return;
  }

  const submitBtn = els.obrazac6UploadForm.querySelector('button[type="submit"]');
  const originalLabel = submitBtn.textContent;
  submitBtn.disabled = true;

  const matBr = trenutniZaposleni.mat_br;
  let storagePath = null;

  try {
    // Prvo otpremi fajl — tek ako to uspe, upisujemo red u bazu (da ne ostane red bez
    // fajla ili fajl bez reda).
    submitBtn.textContent = 'Otpremanje...';
    const ext = (trenutniObrazac6File.name.split('.').pop() || '').replace(/[^a-zA-Z0-9]/g, '');
    storagePath = `${matBr}/${Date.now()}${ext ? '.' + ext : ''}`;

    const { error: uploadError } = await supabaseClient
      .storage
      .from(OBRAZAC6_BUCKET)
      .upload(storagePath, trenutniObrazac6File, {
        contentType: trenutniObrazac6File.type || 'application/octet-stream',
        upsert: false,
      });

    if (uploadError) {
      storagePath = null;
      throw new Error('Otpremanje Obrasca 6 na Supabase nije uspelo: ' + uploadError.message);
    }

    submitBtn.textContent = 'Čuvanje...';

    const { error } = await supabaseClient.schema('bzr').from('obrazac6_dokumenti').insert({
      mat_br: matBr,
      datum_obuke: els.obrazac6DatumInput.value,
      razlog_obuke: els.obrazac6RazlogInput.value.trim() || null,
      storage_path: storagePath,
      naziv_fajla: trenutniObrazac6File.name,
    });

    if (error) throw new Error('Greška pri čuvanju: ' + error.message);

    els.obrazac6DatumInput.value = '';
    resetObrazac6Picker();
    await loadObrasci6(matBr);
    loadKadrovska(); // osveži semafor za Obrazac 6 u listi zaposlenih
  } catch (err) {
    // Ako je fajl otpremljen ali upis reda nije uspeo, ukloni ga da ne ostane siroče na Storage-u.
    if (storagePath) {
      await supabaseClient.storage.from(OBRAZAC6_BUCKET).remove([storagePath]).catch(() => {});
    }
    els.obrazac6UploadError.textContent = err.message;
    els.obrazac6UploadError.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalLabel;
  }
});

// ---------- UPUT ZA PERIODIČNI LEKARSKI PREGLED (generisanje .docx) ----------
// Šablon je na latinici (za razliku od Obrasca 6) -- ne transliterujemo u ćirilicu.

// Čita polja iz forme i upisuje ih u bzr.zaposleni_licni_podaci. Koristi ga i
// dugme "Sačuvaj" i dugme "Generiši..." (ovo drugo i dalje generiše uput čak i
// ako čuvanje ne uspe -- ali greška se uvek prikazuje, ne sme proći nezapaženo).
async function sacuvajLicnePodatkeZaUput() {
  if (!trenutniZaposleni) return { error: null };

  const payload = {
    mat_br: trenutniZaposleni.mat_br,
    ime_ocevo_ime_prezime: els.uputImeOcevoPrezimeInput.value.trim() || null,
    jmbg: els.uputJmbgInput.value.trim() || null,
    datum_rodjenja: els.uputDatumRodjenjaInput.value || null, // YYYY-MM-DD ili ''
    mesto_rodjenja_opstina: els.uputMestoRodjenjaInput.value.trim() || null,
    zanimanje: els.uputZanimanjeInput.value.trim() || null,
    azurirano_at: new Date().toISOString(),
  };

  const { error } = await supabaseClient.schema('bzr').from('zaposleni_licni_podaci').upsert(payload);
  return { error };
}

els.uputSacuvajBtn.addEventListener('click', async () => {
  if (!trenutniZaposleni) return;
  els.uputSacuvajError.classList.add('hidden');
  els.uputSacuvajOk.classList.add('hidden');

  els.uputSacuvajBtn.disabled = true;
  try {
    const { error } = await sacuvajLicnePodatkeZaUput();
    if (error) {
      els.uputSacuvajError.textContent = 'Greška pri čuvanju: ' + error.message;
      els.uputSacuvajError.classList.remove('hidden');
    } else {
      els.uputSacuvajOk.classList.remove('hidden');
    }
  } finally {
    els.uputSacuvajBtn.disabled = false;
  }
});

els.uputGenerisiBtn.addEventListener('click', async () => {
  if (!trenutniZaposleni) return;
  els.uputGenError.classList.add('hidden');

  const matBr = trenutniZaposleni.mat_br;
  const imeOcevoPrezime = els.uputImeOcevoPrezimeInput.value.trim();
  const jmbg = els.uputJmbgInput.value.trim();
  const datumRodjenjaIso = els.uputDatumRodjenjaInput.value; // YYYY-MM-DD ili ''
  const mestoRodjenja = els.uputMestoRodjenjaInput.value.trim();
  const zanimanje = els.uputZanimanjeInput.value.trim();

  els.uputGenerisiBtn.disabled = true;
  const originalLabel = els.uputGenerisiBtn.textContent;
  els.uputGenerisiBtn.textContent = 'Generišem...';

  try {
    // Sačuvaj lične podatke za sledeći put (ne blokira generisanje ako ovo ne uspe --
    // ali greška se MORA prikazati, ne sme proći nezapaženo kao do sada).
    const { error: saveError } = await sacuvajLicnePodatkeZaUput();
    if (saveError) {
      els.uputGenError.textContent =
        'Napomena: lični podaci NISU sačuvani za sledeći put (greška: ' + saveError.message +
        '). Uput se ipak generiše sa upravo unetim podacima.';
      els.uputGenError.classList.remove('hidden');
    }

    const { data: rmRow, error: rmError } = await supabaseClient
      .schema('bzr')
      .from('radna_mesta_rizik')
      .select('opis_posla, opasnosti, posebni_zdravstveni_uslovi')
      .eq('sifra_radnog_mesta', trenutniZaposleni.sifra_radnog_mesta)
      .eq('aktivan', true)
      .maybeSingle();

    if (rmError) throw new Error('Greška pri čitanju kataloga radnih mesta: ' + rmError.message);

    if (!rmRow || !rmRow.opis_posla || !rmRow.opasnosti || !rmRow.posebni_zdravstveni_uslovi) {
      throw new Error(
        `Za radno mesto "${trenutniZaposleni.radno_mesto || ''}" još nisu popunjeni opis posla / procenjeni ` +
        'rizici / posebni zdravstveni uslovi u katalogu (tabela radna_mesta_rizik). Dopuni ih pa pokušaj ponovo.'
      );
    }

    // Prethodni (poslednji unet) periodični pregled -- ako postoji.
    const { data: poslednjiPregled, error: pregledError } = await supabaseClient
      .schema('bzr')
      .from('lekarski_pregledi')
      .select('datum_pregleda, ustanova, rezultat')
      .eq('mat_br', matBr)
      .order('datum_pregleda', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (pregledError) throw new Error('Greška pri čitanju lekarskih pregleda: ' + pregledError.message);

    // Sledeći redni broj uputa (atomski, počev od 274).
    const { data: brojUputa, error: brojError } = await supabaseClient
      .schema('bzr')
      .rpc('next_uput_lekarski_broj');

    if (brojError) throw new Error('Greška pri dodeli rednog broja uputa: ' + brojError.message);

    const resp = await fetch('templates/uput-lekarski-template.docx');
    if (!resp.ok) throw new Error('Ne mogu da učitam šablon uputa (templates/uput-lekarski-template.docx).');
    const templateBuf = await resp.arrayBuffer();

    const zip = new window.PizZip(templateBuf);
    const doc = new window.Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });

    const danas = formatDatumSrpski(new Date());

    doc.render({
      datum_izdavanja: danas,
      broj_uputa: String(brojUputa),
      ime_prezime_puno: imeOcevoPrezime,
      jmbg: jmbg,
      datum_rodjenja: datumRodjenjaIso ? formatDatumIso(datumRodjenjaIso) : '',
      mesto_rodjenja_opstina: mestoRodjenja,
      zanimanje: zanimanje,
      radno_mesto: trenutniZaposleni.radno_mesto || '',
      datum_prethodnog_pregleda: poslednjiPregled ? formatDatumIso(poslednjiPregled.datum_pregleda) : '',
      ustanova_prethodnog_pregleda: (poslednjiPregled && poslednjiPregled.ustanova) || '',
      rezultat_prethodnog_pregleda: (poslednjiPregled && poslednjiPregled.rezultat) || '',
      opis_posla: rmRow.opis_posla || '',
      opasnosti: rmRow.opasnosti || '',
      posebni_zdravstveni_uslovi: rmRow.posebni_zdravstveni_uslovi || '',
    });

    const blob = doc.getZip().generate({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    // Evidencija izdatog uputa (radi praćenja, ne utiče na sam dokument).
    await supabaseClient.schema('bzr').from('uput_lekarski_evidencija').insert({
      redni_broj: brojUputa,
      mat_br: matBr,
      ime_prezime: trenutniZaposleni.prezime_ime || null,
    });

    const bezbedno = (trenutniZaposleni.prezime_ime || 'zaposleni').replace(/[^\p{L}\p{N}]+/gu, '_');
    const nazivFajla = `Uput_lekarski_${brojUputa}_${bezbedno}_${new Date().toISOString().slice(0, 10)}.docx`;
    triggerDownload(blob, nazivFajla);
  } catch (err) {
    let msg = err && err.message ? err.message : String(err);
    if (err && err.properties && Array.isArray(err.properties.errors) && err.properties.errors.length) {
      msg = err.properties.errors
        .map((e) => (e.properties && e.properties.explanation) || e.message)
        .join('; ');
    }
    els.uputGenError.textContent = 'Greška: ' + msg;
    els.uputGenError.classList.remove('hidden');
  } finally {
    els.uputGenerisiBtn.disabled = false;
    els.uputGenerisiBtn.textContent = originalLabel;
  }
});

async function loadPregledi(matBr) {
  els.pregrediList.innerHTML = '<p class="info-msg">Učitavanje...</p>';

  const { data, error } = await supabaseClient
    .schema('bzr')
    .from('lekarski_pregledi')
    .select('*')
    .eq('mat_br', matBr)
    .order('datum_pregleda', { ascending: false });

  if (error) {
    els.pregrediList.innerHTML = `<p class="error-msg">Greška: ${error.message}</p>`;
    return;
  }

  if (!data || data.length === 0) {
    els.pregrediList.innerHTML = '<p class="info-msg">Nema unetih pregleda.</p>';
    return;
  }

  const rezultatClass = (r) => {
    if (r === 'sposoban') return 'rezultat-sposoban';
    if (r === 'nesposoban') return 'rezultat-nesposoban';
    return 'rezultat-uslovno';
  };

  const danasIso = new Date().toISOString().slice(0, 10);

  els.pregrediList.innerHTML = data.map((p) => {
    // Podsetnik za arhiviranje: fajl je i dalje na Supabase-u, rok ("važi do") je prošao,
    // i još nije arhiviran — vreme je da se preuzme na disk i ukloni sa Supabase-a.
    const zaArhiviranje = !!p.izvestaj_storage_path && !p.izvestaj_arhiviran && !!p.vazi_do && p.vazi_do < danasIso;

    return `
    <div class="pregled-item">
      <div><strong>${p.datum_pregleda}</strong> — ${p.vrsta_pregleda}</div>
      <div class="${rezultatClass(p.rezultat)}">${p.rezultat}</div>
      ${p.ustanova ? `<div>Ustanova: ${p.ustanova}</div>` : ''}
      ${p.broj_uverenja ? `<div>Broj uverenja: ${p.broj_uverenja}</div>` : ''}
      ${p.vazi_do ? `<div>Važi do: ${p.vazi_do}</div>` : ''}
      ${p.napomena ? `<div>Napomena: ${p.napomena}</div>` : ''}
      <div class="pregled-links">
        ${p.izvestaj_storage_path ? storageLinkHtml(IZVESTAJ_BUCKET, p.izvestaj_storage_path, 'Izveštaj o pregledu') : ''}
        ${(!p.izvestaj_storage_path && p.izvestaj_url) ? `
          <a href="${p.izvestaj_url}" target="_blank" rel="noopener">Izveštaj o pregledu (stari lokalni fajl)</a>
          <button type="button" class="link-btn btn-copy-path" data-path="${escapeAttr(fileUrlToWindowsPath(p.izvestaj_url))}">Kopiraj putanju</button>
        ` : ''}
        ${(!p.izvestaj_storage_path && !p.izvestaj_url && p.izvestaj_arhiviran) ? `<span class="badge">Izveštaj arhiviran lokalno</span>` : ''}
        ${p.obrazac6_url ? `
          <a href="${p.obrazac6_url}" target="_blank" rel="noopener">Obrazac br. 6 (stari lokalni fajl)</a>
          <button type="button" class="link-btn btn-copy-path" data-path="${escapeAttr(fileUrlToWindowsPath(p.obrazac6_url))}">Kopiraj putanju</button>
        ` : ''}
      </div>
      ${zaArhiviranje ? `
        <div class="arhiviranje-podsetnik">
          <span>⚠ Rok je istekao (važi do ${formatDatumIso(p.vazi_do)}) — vreme je da arhiviraš ovaj izveštaj.</span>
          <button type="button" class="secondary btn-arhiviraj-izvestaj" data-id="${p.id}" data-path="${escapeAttr(p.izvestaj_storage_path)}">Preuzmi i ukloni sa Supabase-a</button>
        </div>
      ` : ''}
      <div class="pregled-actions">
        <button type="button" class="danger-link btn-obrisi-pregled" data-id="${p.id}">Obriši pregled</button>
      </div>
    </div>
  `;
  }).join('');
}

// Preuzima izveštaj sa Supabase Storage-a na disk korisnika, pa (posle potvrde)
// trajno uklanja fajl sa Supabase-a i markira red kao arhiviran. Fajl ostaje samo
// lokalno kod korisnika od tog trenutka — Supabase se koristi da drži samo tekuće,
// još važeće izveštaje.
async function arhivirajIzvestaj(id, storagePath, btn) {
  const originalLabel = btn.textContent;
  btn.disabled = true;

  try {
    btn.textContent = 'Preuzimanje...';
    const { data: signed, error: signErr } = await supabaseClient
      .storage
      .from(IZVESTAJ_BUCKET)
      .createSignedUrl(storagePath, IZVESTAJ_SIGNED_URL_TTL);

    if (signErr || !signed) {
      throw new Error('Nije moguće generisati link za preuzimanje: ' + (signErr ? signErr.message : 'nepoznata greška'));
    }

    const resp = await fetch(signed.signedUrl);
    if (!resp.ok) throw new Error('Preuzimanje fajla nije uspelo (HTTP ' + resp.status + ').');
    const blob = await resp.blob();
    const filename = storagePath.split('/').pop() || 'izvestaj.pdf';
    triggerDownload(blob, filename);

    const potvrda = confirm(
      'Fajl je preuzet u tvoj folder za preuzimanja (Downloads).\n\n' +
      'Proveri da je fajl stvarno stigao na disk, pa potvrdi da ga trajno uklonim sa Supabase-a.'
    );
    if (!potvrda) {
      btn.textContent = originalLabel;
      btn.disabled = false;
      return;
    }

    btn.textContent = 'Uklanjanje sa Supabase-a...';
    const { error: removeErr } = await supabaseClient.storage.from(IZVESTAJ_BUCKET).remove([storagePath]);
    if (removeErr) throw new Error('Uklanjanje sa Supabase-a nije uspelo: ' + removeErr.message);

    const { error: updateErr } = await supabaseClient
      .schema('bzr')
      .from('lekarski_pregledi')
      .update({ izvestaj_storage_path: null, izvestaj_arhiviran: true })
      .eq('id', id);

    if (updateErr) {
      throw new Error('Fajl je uklonjen sa Supabase-a, ali ažuriranje evidencije nije uspelo: ' + updateErr.message);
    }

    if (trenutniZaposleni) await loadPregledi(trenutniZaposleni.mat_br);
  } catch (err) {
    alert(err.message);
    btn.textContent = originalLabel;
    btn.disabled = false;
  }
}

// Kopiranje putanje do lokalnog fajla (browser iz bezbednosnih razloga često ne
// dozvoljava da se file:// link sam otvori sa https stranice — ovo je pouzdana zamena)
els.pregrediList.addEventListener('click', async (e) => {
  const copyBtn = e.target.closest('.btn-copy-path');
  if (copyBtn) {
    copyPathToClipboard(copyBtn.dataset.path, copyBtn);
    return;
  }

  const arhivirajBtn = e.target.closest('.btn-arhiviraj-izvestaj');
  if (arhivirajBtn) {
    await arhivirajIzvestaj(arhivirajBtn.dataset.id, arhivirajBtn.dataset.path, arhivirajBtn);
    return;
  }

  const btn = e.target.closest('.btn-obrisi-pregled');
  if (!btn) return;

  const id = btn.dataset.id;
  if (!confirm('Da li sigurno želiš da obrišeš ovaj lekarski pregled? Ovo se ne može poništiti.')) {
    return;
  }

  btn.disabled = true;

  // Ako pregled ima izveštaj na Supabase Storage-u, ukloni i njega da ne ostane siroče.
  const { data: redZaBrisanje } = await supabaseClient
    .schema('bzr')
    .from('lekarski_pregledi')
    .select('izvestaj_storage_path')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabaseClient.schema('bzr').from('lekarski_pregledi').delete().eq('id', id);

  if (error) {
    alert('Greška pri brisanju: ' + error.message);
    btn.disabled = false;
    return;
  }

  if (redZaBrisanje && redZaBrisanje.izvestaj_storage_path) {
    await supabaseClient.storage.from(IZVESTAJ_BUCKET).remove([redZaBrisanje.izvestaj_storage_path]).catch(() => {});
  }

  if (trenutniZaposleni) {
    await loadPregledi(trenutniZaposleni.mat_br);
  }
  loadKadrovska(); // osveži oznaku "nesposoban" i semafor u listi zaposlenih
});

// Automatski postavi "Važi do" na datum pregleda + 1 godina (periodicitet od 12 meseci)
document.getElementById('datum-pregleda').addEventListener('change', (e) => {
  const val = e.target.value;
  if (!val) return;
  const d = new Date(val);
  d.setFullYear(d.getFullYear() + 1);
  const vaziDoInput = document.getElementById('vazi-do');
  // Ne prepisuj ako je korisnik već ručno uneo datum
  if (!vaziDoInput.value) {
    vaziDoInput.value = d.toISOString().slice(0, 10);
  }
});

els.noviPregledForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.pregledError.classList.add('hidden');

  if (!trenutniZaposleni) return;

  const submitBtn = els.noviPregledForm.querySelector('button[type="submit"]');
  const originalLabel = submitBtn.textContent;
  submitBtn.disabled = true;

  let izvestajStoragePath = null;

  try {
    // Ako je izabran fajl, prvo ga otpremi na Supabase Storage — tek ako to uspe,
    // upisujemo red u bazu (da ne ostane red bez fajla ili fajl bez reda).
    if (trenutniIzvestajFile) {
      submitBtn.textContent = 'Otpremanje izveštaja...';
      const ext = (trenutniIzvestajFile.name.split('.').pop() || '').replace(/[^a-zA-Z0-9]/g, '');
      izvestajStoragePath = `${trenutniZaposleni.mat_br}/${Date.now()}${ext ? '.' + ext : ''}`;

      const { error: uploadError } = await supabaseClient
        .storage
        .from(IZVESTAJ_BUCKET)
        .upload(izvestajStoragePath, trenutniIzvestajFile, {
          contentType: trenutniIzvestajFile.type || 'application/pdf',
          upsert: false,
        });

      if (uploadError) {
        throw new Error('Otpremanje izveštaja na Supabase nije uspelo: ' + uploadError.message);
      }
    }

    submitBtn.textContent = 'Čuvanje...';

    const payload = {
      mat_br: trenutniZaposleni.mat_br,
      vrsta_pregleda: document.getElementById('vrsta-pregleda').value,
      datum_pregleda: document.getElementById('datum-pregleda').value,
      rezultat: document.getElementById('rezultat').value,
      ustanova: document.getElementById('ustanova').value || null,
      broj_uverenja: document.getElementById('broj-uverenja').value || null,
      vazi_do: document.getElementById('vazi-do').value || null,
      napomena: document.getElementById('napomena').value || null,
      izvestaj_storage_path: izvestajStoragePath,
    };

    const { error } = await supabaseClient.schema('bzr').from('lekarski_pregledi').insert(payload);

    if (error) {
      throw new Error('Greška pri čuvanju: ' + error.message);
    }

    els.noviPregledForm.reset();
    resetFilePickers();

    // Novi pregled može da promeni status rizika (npr. datum isteka) — osveži listu
    // i vrati se na nju, umesto da ostaneš na detaljima zaposlenog.
    await Promise.all([loadZaposleni(), loadKadrovska()]);
    showView(els.zaposleniView);
  } catch (err) {
    // Ako je fajl otpremljen ali upis reda nije uspeo, ukloni ga da ne ostane siroče na Storage-u.
    if (izvestajStoragePath) {
      await supabaseClient.storage.from(IZVESTAJ_BUCKET).remove([izvestajStoragePath]).catch(() => {});
    }
    els.pregledError.textContent = err.message;
    els.pregledError.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalLabel;
  }
});

// ---------- OPREMA ZA RAD (Obrazac 8) ----------

let opremaCache = [];
let trenutnaOprema = null;

function formatOpisOpreme(o) {
  const parts = [];
  if (o.vrsta) parts.push(o.vrsta);
  if (o.fabricki_broj) parts.push(`fabr. br. ${o.fabricki_broj}`);
  if (o.godina_proizvodnje) parts.push(`god. proizv. ${o.godina_proizvodnje}`);
  if (o.lokacija) parts.push(`lokacija: ${o.lokacija}`);
  if (o.namena) parts.push(`namena: ${o.namena}`);
  return parts.join(', ');
}

function computeOpremaStatus(o) {
  if (!o.poslednji_pregled_sledeci) {
    return { color: 'red', label: 'Nema evidentiran pregled/proveru' };
  }
  const danas = new Date();
  danas.setHours(0, 0, 0, 0);
  const sledeci = new Date(o.poslednji_pregled_sledeci);
  const diffDays = Math.round((sledeci - danas) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { color: 'red', label: `Istekao pre ${Math.abs(diffDays)} dan(a)` };
  if (diffDays <= 15) return { color: 'orange', label: `Ističe za ${diffDays} dan(a)` };
  return { color: 'green', label: `Važi do ${o.poslednji_pregled_sledeci}` };
}

async function loadOprema() {
  els.opremaInfo.textContent = 'Učitavanje...';
  const { data, error } = await supabaseClient
    .schema('bzr')
    .from('v_oprema_status')
    .select('*')
    .order('vrsta', { ascending: true });

  if (error) {
    els.opremaInfo.textContent = 'Greška pri učitavanju: ' + error.message;
    return;
  }

  opremaCache = data || [];
  els.opremaInfo.textContent = `Ukupno: ${opremaCache.length}`;
  applyOpremaFilters();
}

function renderOpremaTable(list) {
  els.opremaInfo.textContent = `Prikazano: ${list.length} od ${opremaCache.length}`;
  els.opremaTbody.innerHTML = '';
  list.forEach((o) => {
    const tr = document.createElement('tr');
    tr.className = 'row-clickable';
    const status = computeOpremaStatus(o);
    const dotHtml = `<span class="rizik-dot rizik-dot-${status.color}" title="${escapeAttr(status.label)}"></span>`;
    tr.innerHTML = `
      <td>${dotHtml}${escapeHtml(o.vrsta || '')}</td>
      <td>${escapeHtml(o.fabricki_broj || '')}</td>
      <td>${o.godina_proizvodnje || ''}</td>
      <td>${escapeHtml(o.lokacija || '')}</td>
      <td>${escapeHtml(o.namena || '')}</td>
      <td>${status.label}</td>
      <td><span class="badge">${o.aktivna ? 'aktivna' : 'neaktivna'}</span></td>
    `;
    tr.addEventListener('click', () => openOpremaDetail(o.id));
    els.opremaTbody.appendChild(tr);
  });
}

function applyOpremaFilters() {
  const vrsta = els.opremaFilterVrsta.value.trim().toLowerCase();
  const fabricki = els.opremaFilterFabricki.value.trim().toLowerCase();
  const lokacija = els.opremaFilterLokacija.value.trim().toLowerCase();
  const semafor = els.opremaFilterSemafor.value;
  const status = els.opremaFilterStatus.value;

  const filtered = opremaCache.filter((o) => {
    if (vrsta && !(o.vrsta || '').toLowerCase().includes(vrsta)) return false;
    if (fabricki && !(o.fabricki_broj || '').toLowerCase().includes(fabricki)) return false;
    if (lokacija && !(o.lokacija || '').toLowerCase().includes(lokacija)) return false;
    if (semafor) {
      const s = computeOpremaStatus(o);
      if (s.color !== semafor) return false;
    }
    if (status === 'aktivna' && !o.aktivna) return false;
    if (status === 'neaktivna' && o.aktivna) return false;
    return true;
  });

  renderOpremaTable(filtered);
}

[els.opremaFilterVrsta, els.opremaFilterFabricki, els.opremaFilterLokacija].forEach((el) => {
  el.addEventListener('input', applyOpremaFilters);
});
[els.opremaFilterSemafor, els.opremaFilterStatus].forEach((el) => {
  el.addEventListener('change', applyOpremaFilters);
});

els.opremaBackToList.addEventListener('click', () => {
  showOpremaView(els.opremaListView);
});

// ---- Nova oprema ----

els.opremaNoviBtn.addEventListener('click', () => {
  els.opremaNoviForm.classList.remove('hidden');
  els.opremaNoviError.classList.add('hidden');
});

els.opremaNoviOtkaziBtn.addEventListener('click', () => {
  els.opremaNoviForm.classList.add('hidden');
  els.opremaNoviForm.reset();
});

els.opremaNoviForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.opremaNoviError.classList.add('hidden');

  const payload = {
    vrsta: els.opremaVrstaInput.value.trim(),
    fabricki_broj: els.opremaFabrickiInput.value.trim() || null,
    godina_proizvodnje: els.opremaGodinaInput.value ? Number(els.opremaGodinaInput.value) : null,
    lokacija: els.opremaLokacijaInput.value.trim() || null,
    namena: els.opremaNamenaInput.value.trim() || null,
  };

  const { error } = await supabaseClient.schema('bzr').from('oprema_za_rad').insert(payload);

  if (error) {
    els.opremaNoviError.textContent = 'Greška pri čuvanju: ' + error.message;
    els.opremaNoviError.classList.remove('hidden');
    return;
  }

  els.opremaNoviForm.reset();
  els.opremaNoviForm.classList.add('hidden');
  await loadOprema();
});

// ---- Detalji opreme ----

async function openOpremaDetail(id) {
  trenutnaOprema = opremaCache.find((o) => o.id === id);
  if (!trenutnaOprema) return;

  els.opremaDetailNaslov.textContent = trenutnaOprema.vrsta || '(bez naziva)';
  els.opremaEditVrsta.value = trenutnaOprema.vrsta || '';
  els.opremaEditFabricki.value = trenutnaOprema.fabricki_broj || '';
  els.opremaEditGodina.value = trenutnaOprema.godina_proizvodnje || '';
  els.opremaEditLokacija.value = trenutnaOprema.lokacija || '';
  els.opremaEditNamena.value = trenutnaOprema.namena || '';
  els.opremaEditAktivna.checked = !!trenutnaOprema.aktivna;
  els.opremaEditError.classList.add('hidden');

  showOpremaView(els.opremaDetailView);
  await loadOpremaPregledi(id);
}

els.opremaSacuvajBtn.addEventListener('click', async () => {
  els.opremaEditError.classList.add('hidden');
  if (!trenutnaOprema) return;

  const payload = {
    vrsta: els.opremaEditVrsta.value.trim(),
    fabricki_broj: els.opremaEditFabricki.value.trim() || null,
    godina_proizvodnje: els.opremaEditGodina.value ? Number(els.opremaEditGodina.value) : null,
    lokacija: els.opremaEditLokacija.value.trim() || null,
    namena: els.opremaEditNamena.value.trim() || null,
    aktivna: els.opremaEditAktivna.checked,
  };

  const { error } = await supabaseClient.schema('bzr').from('oprema_za_rad').update(payload).eq('id', trenutnaOprema.id);

  if (error) {
    els.opremaEditError.textContent = 'Greška pri čuvanju: ' + error.message;
    els.opremaEditError.classList.remove('hidden');
    return;
  }

  await loadOprema();
  showOpremaView(els.opremaListView);
});

els.opremaObrisiBtn.addEventListener('click', async () => {
  if (!trenutnaOprema) return;
  if (!confirm(`Da li sigurno želiš da obrišeš opremu "${trenutnaOprema.vrsta}" i celu istoriju njenih pregleda? Ovo se ne može poništiti.`)) {
    return;
  }

  els.opremaObrisiBtn.disabled = true;
  const { error } = await supabaseClient.schema('bzr').from('oprema_za_rad').delete().eq('id', trenutnaOprema.id);
  els.opremaObrisiBtn.disabled = false;

  if (error) {
    els.opremaEditError.textContent = 'Greška pri brisanju: ' + error.message;
    els.opremaEditError.classList.remove('hidden');
    return;
  }

  await loadOprema();
  showOpremaView(els.opremaListView);
});

// ---- Istorija pregleda opreme ----

async function loadOpremaPregledi(opremaId) {
  els.opremaPregrediList.innerHTML = 'Učitavanje...';
  const { data, error } = await supabaseClient
    .schema('bzr')
    .from('pregledi_opreme')
    .select('*')
    .eq('oprema_id', opremaId)
    .order('datum_pregleda', { ascending: false });

  if (error) {
    els.opremaPregrediList.innerHTML = `<p class="error-msg">Greška: ${escapeHtml(error.message)}</p>`;
    return;
  }

  if (!data || data.length === 0) {
    els.opremaPregrediList.innerHTML = '<p class="info-msg">Još nema evidentiranih pregleda.</p>';
    return;
  }

  const danasIso = new Date().toISOString().slice(0, 10);

  els.opremaPregrediList.innerHTML = data.map((p) => {
    // Podsetnik za arhiviranje: nalaz je i dalje na Supabase-u, rok (datum sledećeg
    // pregleda) je prošao, i još nije arhiviran.
    const zaArhiviranje = !!p.strucni_nalaz_storage_path && !p.strucni_nalaz_arhiviran && !!p.datum_sledeceg && p.datum_sledeceg < danasIso;

    return `
    <div class="pregled-item">
      <div><strong>${escapeHtml(p.datum_pregleda)}</strong>${p.broj_nalaza ? ` — br. nalaza: ${escapeHtml(p.broj_nalaza)}` : ''}</div>
      ${p.datum_sledeceg ? `<div>Sledeći pregled: ${escapeHtml(p.datum_sledeceg)}</div>` : ''}
      ${p.napomena ? `<div>Napomena: ${escapeHtml(p.napomena)}</div>` : ''}
      <div class="pregled-links">
        ${p.strucni_nalaz_storage_path ? storageLinkHtml(OPREMA_NALAZ_BUCKET, p.strucni_nalaz_storage_path, 'Stručni nalaz') : ''}
        ${(!p.strucni_nalaz_storage_path && p.strucni_nalaz_arhiviran) ? `<span class="badge">Nalaz arhiviran lokalno</span>` : ''}
      </div>
      ${zaArhiviranje ? `
        <div class="arhiviranje-podsetnik">
          <span>⚠ Rok je istekao (sledeći pregled: ${formatDatumIso(p.datum_sledeceg)}) — vreme je da arhiviraš ovaj nalaz.</span>
          <button type="button" class="secondary btn-arhiviraj-nalaz" data-id="${p.id}" data-path="${escapeAttr(p.strucni_nalaz_storage_path)}">Preuzmi i ukloni sa Supabase-a</button>
        </div>
      ` : ''}
      <div class="pregled-actions">
        <button type="button" class="danger-link btn-obrisi-opremu-pregled" data-id="${p.id}">Obriši pregled</button>
      </div>
    </div>
  `;
  }).join('');
}

// Preuzima stručni nalaz sa Supabase Storage-a na disk korisnika, pa (posle potvrde)
// trajno uklanja fajl sa Supabase-a i markira red kao arhiviran — isti princip kao
// arhivirajIzvestaj() za lekarske preglede.
async function arhivirajNalazOpreme(id, storagePath, btn) {
  const originalLabel = btn.textContent;
  btn.disabled = true;

  try {
    btn.textContent = 'Preuzimanje...';
    const { data: signed, error: signErr } = await supabaseClient
      .storage
      .from(OPREMA_NALAZ_BUCKET)
      .createSignedUrl(storagePath, OPREMA_NALAZ_SIGNED_URL_TTL);

    if (signErr || !signed) {
      throw new Error('Nije moguće generisati link za preuzimanje: ' + (signErr ? signErr.message : 'nepoznata greška'));
    }

    const resp = await fetch(signed.signedUrl);
    if (!resp.ok) throw new Error('Preuzimanje fajla nije uspelo (HTTP ' + resp.status + ').');
    const blob = await resp.blob();
    const filename = storagePath.split('/').pop() || 'strucni-nalaz.pdf';
    triggerDownload(blob, filename);

    const potvrda = confirm(
      'Fajl je preuzet u tvoj folder za preuzimanja (Downloads).\n\n' +
      'Proveri da je fajl stvarno stigao na disk, pa potvrdi da ga trajno uklonim sa Supabase-a.'
    );
    if (!potvrda) {
      btn.textContent = originalLabel;
      btn.disabled = false;
      return;
    }

    btn.textContent = 'Uklanjanje sa Supabase-a...';
    const { error: removeErr } = await supabaseClient.storage.from(OPREMA_NALAZ_BUCKET).remove([storagePath]);
    if (removeErr) throw new Error('Uklanjanje sa Supabase-a nije uspelo: ' + removeErr.message);

    const { error: updateErr } = await supabaseClient
      .schema('bzr')
      .from('pregledi_opreme')
      .update({ strucni_nalaz_storage_path: null, strucni_nalaz_arhiviran: true })
      .eq('id', id);

    if (updateErr) {
      throw new Error('Fajl je uklonjen sa Supabase-a, ali ažuriranje evidencije nije uspelo: ' + updateErr.message);
    }

    if (trenutnaOprema) await loadOpremaPregledi(trenutnaOprema.id);
  } catch (err) {
    alert(err.message);
    btn.textContent = originalLabel;
    btn.disabled = false;
  }
}

els.opremaPregrediList.addEventListener('click', async (e) => {
  const arhivirajBtn = e.target.closest('.btn-arhiviraj-nalaz');
  if (arhivirajBtn) {
    await arhivirajNalazOpreme(arhivirajBtn.dataset.id, arhivirajBtn.dataset.path, arhivirajBtn);
    return;
  }

  const btn = e.target.closest('.btn-obrisi-opremu-pregled');
  if (!btn) return;

  if (!confirm('Da li sigurno želiš da obrišeš ovaj pregled/proveru? Ovo se ne može poništiti.')) {
    return;
  }

  btn.disabled = true;

  // Ako pregled ima stručni nalaz na Supabase Storage-u, ukloni i njega da ne ostane siroče.
  const { data: redZaBrisanje } = await supabaseClient
    .schema('bzr')
    .from('pregledi_opreme')
    .select('strucni_nalaz_storage_path')
    .eq('id', btn.dataset.id)
    .maybeSingle();

  const { error } = await supabaseClient.schema('bzr').from('pregledi_opreme').delete().eq('id', btn.dataset.id);

  if (error) {
    alert('Greška pri brisanju: ' + error.message);
    btn.disabled = false;
    return;
  }

  if (redZaBrisanje && redZaBrisanje.strucni_nalaz_storage_path) {
    await supabaseClient.storage.from(OPREMA_NALAZ_BUCKET).remove([redZaBrisanje.strucni_nalaz_storage_path]).catch(() => {});
  }

  if (trenutnaOprema) {
    await loadOpremaPregledi(trenutnaOprema.id);
  }
});

els.opremaNoviPregledForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.opremaPregledError.classList.add('hidden');
  if (!trenutnaOprema) return;

  const submitBtn = els.opremaNoviPregledForm.querySelector('button[type="submit"]');
  const originalLabel = submitBtn.textContent;
  submitBtn.disabled = true;

  let nalazStoragePath = null;

  try {
    if (trenutniOpremaNalazFile) {
      submitBtn.textContent = 'Otpremanje nalaza...';
      const ext = (trenutniOpremaNalazFile.name.split('.').pop() || '').replace(/[^a-zA-Z0-9]/g, '');
      nalazStoragePath = `${trenutnaOprema.id}/${Date.now()}${ext ? '.' + ext : ''}`;

      const { error: uploadError } = await supabaseClient
        .storage
        .from(OPREMA_NALAZ_BUCKET)
        .upload(nalazStoragePath, trenutniOpremaNalazFile, {
          contentType: trenutniOpremaNalazFile.type || 'application/pdf',
          upsert: false,
        });

      if (uploadError) {
        throw new Error('Otpremanje nalaza na Supabase nije uspelo: ' + uploadError.message);
      }
    }

    submitBtn.textContent = 'Čuvanje...';

    const payload = {
      oprema_id: trenutnaOprema.id,
      broj_nalaza: els.opremaPregledBroj.value.trim() || null,
      datum_pregleda: els.opremaPregledDatum.value,
      datum_sledeceg: els.opremaPregledSledeci.value || null,
      napomena: els.opremaPregledNapomena.value.trim() || null,
      strucni_nalaz_storage_path: nalazStoragePath,
    };

    const { error } = await supabaseClient.schema('bzr').from('pregledi_opreme').insert(payload);

    if (error) {
      throw new Error('Greška pri čuvanju: ' + error.message);
    }

    els.opremaNoviPregledForm.reset();
    trenutniOpremaNalazFile = null;
    els.opremaPregledFilename.textContent = 'Nije izabran fajl';
    els.opremaPregledFile.value = '';

    // Novi pregled menja semafor status — osveži listu i vrati se na nju.
    await loadOprema();
    showOpremaView(els.opremaListView);
  } catch (err) {
    if (nalazStoragePath) {
      await supabaseClient.storage.from(OPREMA_NALAZ_BUCKET).remove([nalazStoragePath]).catch(() => {});
    }
    els.opremaPregledError.textContent = err.message;
    els.opremaPregledError.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalLabel;
  }
});

// ---- Obrazac 8 (.docx) ----

async function generisiObrazac8() {
  const aktivna = opremaCache.filter((o) => o.aktivna);
  if (aktivna.length === 0) {
    alert('Nema aktivne opreme za Obrazac 8.');
    return;
  }

  els.obrazac8Btn.disabled = true;
  const originalLabel = els.obrazac8Btn.textContent;
  els.obrazac8Btn.textContent = 'Pripremam...';

  try {
    const ids = aktivna.map((o) => o.id);

    const { data: pregledi, error: pregErr } = await supabaseClient
      .schema('bzr')
      .from('pregledi_opreme')
      .select('oprema_id, broj_nalaza, datum_pregleda, datum_sledeceg, napomena')
      .in('oprema_id', ids)
      .order('datum_pregleda', { ascending: true });
    if (pregErr) throw pregErr;

    const pregrediPoOpremi = {};
    (pregledi || []).forEach((p) => {
      if (!pregrediPoOpremi[p.oprema_id]) pregrediPoOpremi[p.oprema_id] = [];
      pregrediPoOpremi[p.oprema_id].push(p);
    });

    const redovi = aktivna
      .slice()
      .sort((a, b) => (a.vrsta || '').localeCompare(b.vrsta || ''))
      .map((o, idx) => {
        const svi = (pregrediPoOpremi[o.id] || []).slice(-4);
        const red = {
          redni_broj: `${idx + 1}.`,
          opis_opreme: formatOpisOpreme(o),
        };
        for (let i = 0; i < 4; i++) {
          const p = svi[i];
          red[`broj_${i + 1}`] = (p && p.broj_nalaza) || '';
          red[`datum_${i + 1}`] = (p && formatDatumIso(p.datum_pregleda)) || '';
          red[`sledeci_${i + 1}`] = (p && formatDatumIso(p.datum_sledeceg)) || '';
          red[`napomena_${i + 1}`] = (p && p.napomena) || '';
        }
        return red;
      });

    const resp = await fetch('templates/obrazac8-template.docx');
    if (!resp.ok) throw new Error('Ne mogu da učitam šablon Obrasca 8 (templates/obrazac8-template.docx).');
    const templateBuf = await resp.arrayBuffer();

    const zip = new window.PizZip(templateBuf);
    const doc = new window.Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
    doc.render({ oprema: redovi });

    const blob = doc.getZip().generate({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    const danasOznaka = formatDatumSrpski(new Date()).replace(/\./g, '-').replace(/-+$/, '');
    triggerDownload(blob, `Obrazac8_${danasOznaka}.docx`);
  } catch (err) {
    alert('Greška pri generisanju Obrasca 8: ' + (err.message || err));
  } finally {
    els.obrazac8Btn.disabled = false;
    els.obrazac8Btn.textContent = originalLabel;
  }
}

els.obrazac8Btn.addEventListener('click', generisiObrazac8);

// ---------- POVREDE NA RADU (Obrazac 2) ----------

let povredaCache = [];
let trenutnaPovredaId = null;

const DANI_U_SEDMICI = ['nedelja', 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota'];

function danUSedmiciIso(isoStr) {
  if (!isoStr) return '';
  const [y, m, d] = String(isoStr).split('-').map(Number);
  if (!y || !m || !d) return '';
  const dt = new Date(Date.UTC(y, m - 1, d));
  return DANI_U_SEDMICI[dt.getUTCDay()];
}

function formatVremeNastanka(datumPovrede, vremePovrede) {
  const datumFmt = formatDatumIso(datumPovrede);
  const dan = danUSedmiciIso(datumPovrede);
  let out = datumFmt;
  if (dan) out += ` (${dan})`;
  if (vremePovrede) out += `, ${vremePovrede}h`;
  return out.trim();
}

function tezinaClass(ocena) {
  if (ocena === 'laka') return 'tezina-laka';
  if (ocena === 'teška') return 'tezina-teska';
  if (ocena === 'smrtna') return 'tezina-smrtna';
  return '';
}

// Popunjava padajuću listu zaposlenih u formi za povredu (iz već učitanog zaposleniCache
// — modul Zaposleni se učitava odmah nakon prijave, pre nego što korisnik ovde dođe).
function popuniPovredaZaposleniSelect() {
  const trenutna = els.povredaZaposleniSelect.value;
  els.povredaZaposleniSelect.innerHTML = '<option value="">-- unesi ručno --</option>' +
    zaposleniCache
      .slice()
      .sort((a, b) => (a.prezime_ime || '').localeCompare(b.prezime_ime || ''))
      .map((z) => `<option value="${escapeAttr(z.mat_br)}">${escapeHtml(z.prezime_ime || z.mat_br)}</option>`)
      .join('');
  els.povredaZaposleniSelect.value = trenutna;
}

els.povredaZaposleniSelect.addEventListener('change', () => {
  const matBr = els.povredaZaposleniSelect.value;
  if (!matBr) return;
  const z = zaposleniCache.find((x) => x.mat_br === matBr);
  if (!z) return;
  els.povredaImeInput.value = z.prezime_ime || '';
  els.povredaRadnoMestoInput.value = z.radno_mesto || '';
});

async function loadPovrede() {
  els.povredaInfo.textContent = 'Učitavanje...';
  const { data, error } = await supabaseClient
    .schema('bzr')
    .from('povrede_na_radu')
    .select('*')
    .order('datum_povrede', { ascending: false });

  if (error) {
    els.povredaInfo.textContent = 'Greška pri učitavanju: ' + error.message;
    return;
  }

  povredaCache = data || [];
  els.povredaInfo.textContent = `Ukupno: ${povredaCache.length}`;
  applyPovredaFilters();
}

function renderPovredaTable(list) {
  els.povredaInfo.textContent = `Prikazano: ${list.length} od ${povredaCache.length}`;
  els.povredaTbody.innerHTML = '';
  list.forEach((p) => {
    const tr = document.createElement('tr');
    tr.className = 'row-clickable';
    tr.innerHTML = `
      <td>${escapeHtml(formatDatumIso(p.datum_povrede))}</td>
      <td>${escapeHtml(p.ime_prezime || '')}</td>
      <td>${escapeHtml(p.radno_mesto || '')}</td>
      <td>${p.vreme_povrede ? escapeHtml(p.vreme_povrede.slice(0, 5)) + 'h' : ''}</td>
      <td>${escapeHtml(p.vrsta_povrede || '')}</td>
      <td class="${tezinaClass(p.ocena_tezine)}">${escapeHtml(p.ocena_tezine || '')}</td>
    `;
    tr.addEventListener('click', () => openPovredaEdit(p.id));
    els.povredaTbody.appendChild(tr);
  });
}

function applyPovredaFilters() {
  const ime = els.povredaFilterIme.value.trim().toLowerCase();
  const radnoMesto = els.povredaFilterRadnoMesto.value.trim().toLowerCase();
  const vrsta = els.povredaFilterVrsta.value;
  const ocena = els.povredaFilterOcena.value;

  const filtered = povredaCache.filter((p) => {
    if (ime && !(p.ime_prezime || '').toLowerCase().includes(ime)) return false;
    if (radnoMesto && !(p.radno_mesto || '').toLowerCase().includes(radnoMesto)) return false;
    if (vrsta && p.vrsta_povrede !== vrsta) return false;
    if (ocena && p.ocena_tezine !== ocena) return false;
    return true;
  });

  renderPovredaTable(filtered);
}

[els.povredaFilterIme, els.povredaFilterRadnoMesto].forEach((el) => {
  el.addEventListener('input', applyPovredaFilters);
});
[els.povredaFilterVrsta, els.povredaFilterOcena].forEach((el) => {
  el.addEventListener('change', applyPovredaFilters);
});

// ---- Forma (dodavanje / izmena) ----

function resetPovredaForm() {
  els.povredaForm.reset();
  els.povredaZaposleniSelect.value = '';
  els.povredaFormError.classList.add('hidden');
}

function openPovredaNovo() {
  trenutnaPovredaId = null;
  resetPovredaForm();
  els.povredaFormNaslov.textContent = 'Nova povreda';
  els.povredaObrisiBtn.classList.add('hidden');
  els.povredaForm.classList.remove('hidden');
}

function openPovredaEdit(id) {
  const p = povredaCache.find((x) => x.id === id);
  if (!p) return;
  trenutnaPovredaId = id;
  resetPovredaForm();
  els.povredaFormNaslov.textContent = 'Izmena povrede';
  els.povredaImeInput.value = p.ime_prezime || '';
  els.povredaRadnoMestoInput.value = p.radno_mesto || '';
  els.povredaDatumInput.value = p.datum_povrede || '';
  els.povredaVremeInput.value = p.vreme_povrede ? p.vreme_povrede.slice(0, 5) : '';
  els.povredaVrstaSelect.value = p.vrsta_povrede || 'pojedinačna';
  els.povredaOcenaSelect.value = p.ocena_tezine || 'laka';
  els.povredaOpisInput.value = p.opis || '';
  els.povredaObrisiBtn.classList.remove('hidden');
  els.povredaForm.classList.remove('hidden');
}

els.povredaNoviBtn.addEventListener('click', openPovredaNovo);

els.povredaOtkaziBtn.addEventListener('click', () => {
  els.povredaForm.classList.add('hidden');
  resetPovredaForm();
  trenutnaPovredaId = null;
});

els.povredaForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.povredaFormError.classList.add('hidden');

  const payload = {
    ime_prezime: els.povredaImeInput.value.trim(),
    radno_mesto: els.povredaRadnoMestoInput.value.trim(),
    datum_povrede: els.povredaDatumInput.value,
    vreme_povrede: els.povredaVremeInput.value || null,
    vrsta_povrede: els.povredaVrstaSelect.value,
    ocena_tezine: els.povredaOcenaSelect.value,
    opis: els.povredaOpisInput.value.trim() || null,
    mat_br: els.povredaZaposleniSelect.value || null,
  };

  let error;
  if (trenutnaPovredaId) {
    ({ error } = await supabaseClient.schema('bzr').from('povrede_na_radu').update(payload).eq('id', trenutnaPovredaId));
  } else {
    ({ error } = await supabaseClient.schema('bzr').from('povrede_na_radu').insert(payload));
  }

  if (error) {
    els.povredaFormError.textContent = 'Greška pri čuvanju: ' + error.message;
    els.povredaFormError.classList.remove('hidden');
    return;
  }

  els.povredaForm.classList.add('hidden');
  resetPovredaForm();
  trenutnaPovredaId = null;
  await loadPovrede();
});

els.povredaObrisiBtn.addEventListener('click', async () => {
  if (!trenutnaPovredaId) return;
  if (!confirm('Da li sigurno želiš da obrišeš ovu povredu na radu? Ovo se ne može poništiti.')) {
    return;
  }

  els.povredaObrisiBtn.disabled = true;
  const { error } = await supabaseClient.schema('bzr').from('povrede_na_radu').delete().eq('id', trenutnaPovredaId);
  els.povredaObrisiBtn.disabled = false;

  if (error) {
    els.povredaFormError.textContent = 'Greška pri brisanju: ' + error.message;
    els.povredaFormError.classList.remove('hidden');
    return;
  }

  els.povredaForm.classList.add('hidden');
  resetPovredaForm();
  trenutnaPovredaId = null;
  await loadPovrede();
});

// ---- Obrazac 2 (.docx) ----

async function generisiObrazac2() {
  if (povredaCache.length === 0) {
    alert('Nema evidentiranih povreda na radu za Obrazac 2.');
    return;
  }

  els.obrazac2Btn.disabled = true;
  const originalLabel = els.obrazac2Btn.textContent;
  els.obrazac2Btn.textContent = 'Pripremam...';

  try {
    const redovi = povredaCache
      .slice()
      .sort((a, b) => (a.datum_povrede || '').localeCompare(b.datum_povrede || ''))
      .map((p, idx) => ({
        redni_broj: `${idx + 1}.`,
        radno_mesto: p.radno_mesto || '',
        ime_prezime: p.ime_prezime || '',
        vreme_nastanka: formatVremeNastanka(p.datum_povrede, p.vreme_povrede ? p.vreme_povrede.slice(0, 5) : ''),
        vrsta_povrede: p.vrsta_povrede || '',
        ocena_tezine: p.ocena_tezine || '',
      }));

    const resp = await fetch('templates/obrazac2-template.docx');
    if (!resp.ok) throw new Error('Ne mogu da učitam šablon Obrasca 2 (templates/obrazac2-template.docx).');
    const templateBuf = await resp.arrayBuffer();

    const zip = new window.PizZip(templateBuf);
    const doc = new window.Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
    doc.render({ povrede: redovi });

    const blob = doc.getZip().generate({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    const danasOznaka = formatDatumSrpski(new Date()).replace(/\./g, '-').replace(/-+$/, '');
    triggerDownload(blob, `Obrazac2_${danasOznaka}.docx`);
  } catch (err) {
    alert('Greška pri generisanju Obrasca 2: ' + (err.message || err));
  } finally {
    els.obrazac2Btn.disabled = false;
    els.obrazac2Btn.textContent = originalLabel;
  }
}

els.obrazac2Btn.addEventListener('click', generisiObrazac2);

// ---------- KATALOG RADNIH MESTA (administracija kroz UI) ----------
// Sadržaj koji se ovde unosi koristi se za Obrazac 1, Obrazac 6 i Uput za
// periodični lekarski pregled. Tabela bzr.radna_mesta_rizik ima svoju kolonu
// naziv (obavezna) -- unosi se i čuva direktno ovde, ne izvodi se više iz
// evidencije zaposlenih.

let katalogCache = [];
let trenutniKatalogSifra = null; // null => forma je za NOVO radno mesto

const KATALOG_POLJA_ZA_POPUNJENOST = ['opis_posla', 'opasnosti', 'mere', 'lzo_lista', 'posebni_zdravstveni_uslovi'];

async function loadKatalog() {
  els.katalogInfo.textContent = 'Učitavanje...';
  const { data, error } = await supabaseClient
    .schema('bzr')
    .from('radna_mesta_rizik')
    .select('sifra_radnog_mesta, naziv, povecan_rizik_po_aktu, periodicitet_meseci, opis_posla, opasnosti, sifra_opasnosti, mere, lzo_lista, posebni_zdravstveni_uslovi, aktivan')
    .order('sifra_radnog_mesta', { ascending: true });

  if (error) {
    els.katalogInfo.textContent = 'Greška pri učitavanju: ' + error.message;
    return;
  }

  katalogCache = data || [];
  renderKatalogTable();
}

function renderKatalogTable() {
  els.katalogInfo.textContent = `Ukupno radnih mesta u katalogu: ${katalogCache.length}`;
  els.katalogTbody.innerHTML = '';

  katalogCache.forEach((r) => {
    const popunjeno = KATALOG_POLJA_ZA_POPUNJENOST.filter((polje) => r[polje] && String(r[polje]).trim()).length;
    const ukupno = KATALOG_POLJA_ZA_POPUNJENOST.length;
    const boja = popunjeno === ukupno ? 'green' : popunjeno === 0 ? 'red' : 'orange';

    const tr = document.createElement('tr');
    tr.className = 'row-clickable';
    tr.innerHTML = `
      <td>${escapeHtml(r.sifra_radnog_mesta)}</td>
      <td>${escapeHtml(r.naziv || '')}</td>
      <td>${r.povecan_rizik_po_aktu ? '<span class="badge badge-risk">da</span>' : 'ne'}</td>
      <td><span class="rizik-dot rizik-dot-${boja}"></span>${popunjeno}/${ukupno}</td>
      <td>${r.aktivan ? 'da' : 'ne'}</td>
    `;
    tr.addEventListener('click', () => otvoriKatalogForma(r.sifra_radnog_mesta));
    els.katalogTbody.appendChild(tr);
  });
}

function praznaKatalogForma() {
  els.katalogFormError.classList.add('hidden');
  els.katalogSifraInput.value = '';
  els.katalogSifraInput.disabled = false;
  els.katalogNazivInput.value = '';
  els.katalogPovecanRizikInput.checked = false;
  els.katalogPeriodicitetInput.value = '';
  els.katalogOpisInput.value = '';
  els.katalogOpasnostiInput.value = '';
  els.katalogSifraOpasnostiInput.value = '';
  els.katalogMereInput.value = '';
  els.katalogLzoInput.value = '';
  els.katalogPosebniUsloviInput.value = '';
  els.katalogAktivanInput.checked = true;
}

els.katalogNoviBtn.addEventListener('click', () => {
  trenutniKatalogSifra = null;
  praznaKatalogForma();
  els.katalogFormNaslov.textContent = 'Novo radno mesto';
  els.katalogObrisiBtn.classList.add('hidden');
  els.katalogForm.classList.remove('hidden');
  els.katalogForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

function otvoriKatalogForma(sifra) {
  const r = katalogCache.find((x) => x.sifra_radnog_mesta === sifra);
  if (!r) return;

  trenutniKatalogSifra = sifra;
  praznaKatalogForma();

  els.katalogSifraInput.value = r.sifra_radnog_mesta || '';
  els.katalogSifraInput.disabled = true; // šifra je ključ -- ne menja se posle unosa
  els.katalogNazivInput.value = r.naziv || '';
  els.katalogPovecanRizikInput.checked = !!r.povecan_rizik_po_aktu;
  els.katalogPeriodicitetInput.value = r.periodicitet_meseci != null ? r.periodicitet_meseci : '';
  els.katalogOpisInput.value = r.opis_posla || '';
  els.katalogOpasnostiInput.value = r.opasnosti || '';
  els.katalogSifraOpasnostiInput.value = r.sifra_opasnosti || '';
  els.katalogMereInput.value = r.mere || '';
  els.katalogLzoInput.value = r.lzo_lista || '';
  els.katalogPosebniUsloviInput.value = r.posebni_zdravstveni_uslovi || '';
  els.katalogAktivanInput.checked = !!r.aktivan;

  els.katalogFormNaslov.textContent = r.naziv ? `${sifra} — ${r.naziv}` : `Radno mesto ${sifra}`;
  els.katalogObrisiBtn.classList.remove('hidden');
  els.katalogForm.classList.remove('hidden');
  els.katalogForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

els.katalogOtkaziBtn.addEventListener('click', () => {
  els.katalogForm.classList.add('hidden');
});

els.katalogForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.katalogFormError.classList.add('hidden');

  const sifra = els.katalogSifraInput.value.trim();
  if (!sifra) {
    els.katalogFormError.textContent = 'Unesi šifru radnog mesta.';
    els.katalogFormError.classList.remove('hidden');
    return;
  }

  const naziv = els.katalogNazivInput.value.trim();
  if (!naziv) {
    els.katalogFormError.textContent = 'Unesi naziv radnog mesta.';
    els.katalogFormError.classList.remove('hidden');
    return;
  }

  const payload = {
    naziv,
    povecan_rizik_po_aktu: els.katalogPovecanRizikInput.checked,
    periodicitet_meseci: els.katalogPeriodicitetInput.value ? parseInt(els.katalogPeriodicitetInput.value, 10) : null,
    opis_posla: els.katalogOpisInput.value.trim() || null,
    opasnosti: els.katalogOpasnostiInput.value.trim() || null,
    sifra_opasnosti: els.katalogSifraOpasnostiInput.value.trim() || null,
    mere: els.katalogMereInput.value.trim() || null,
    lzo_lista: els.katalogLzoInput.value.trim() || null,
    posebni_zdravstveni_uslovi: els.katalogPosebniUsloviInput.value.trim() || null,
    aktivan: els.katalogAktivanInput.checked,
  };

  const submitBtn = els.katalogForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  let error;
  if (trenutniKatalogSifra === null) {
    // Novo radno mesto -- proveri da već ne postoji (šifra je ključ).
    if (katalogCache.some((r) => r.sifra_radnog_mesta === sifra)) {
      submitBtn.disabled = false;
      els.katalogFormError.textContent = `Radno mesto sa šifrom "${sifra}" već postoji u katalogu.`;
      els.katalogFormError.classList.remove('hidden');
      return;
    }
    ({ error } = await supabaseClient
      .schema('bzr')
      .from('radna_mesta_rizik')
      .insert({ sifra_radnog_mesta: sifra, ...payload }));
  } else {
    ({ error } = await supabaseClient
      .schema('bzr')
      .from('radna_mesta_rizik')
      .update(payload)
      .eq('sifra_radnog_mesta', trenutniKatalogSifra));
  }

  submitBtn.disabled = false;

  if (error) {
    els.katalogFormError.textContent = 'Greška pri čuvanju: ' + error.message;
    els.katalogFormError.classList.remove('hidden');
    return;
  }

  els.katalogForm.classList.add('hidden');
  await loadKatalog();
});

els.katalogObrisiBtn.addEventListener('click', async () => {
  if (trenutniKatalogSifra === null) return;
  if (!confirm(`Obrisati radno mesto "${trenutniKatalogSifra}" iz kataloga? Ovo ne briše zaposlene, samo opis/rizike/mere za ovu šifru.`)) return;

  const { error } = await supabaseClient
    .schema('bzr')
    .from('radna_mesta_rizik')
    .delete()
    .eq('sifra_radnog_mesta', trenutniKatalogSifra);

  if (error) {
    els.katalogFormError.textContent = 'Greška pri brisanju: ' + error.message;
    els.katalogFormError.classList.remove('hidden');
    return;
  }

  els.katalogForm.classList.add('hidden');
  await loadKatalog();
});

// ---------- START ----------

checkSession();
