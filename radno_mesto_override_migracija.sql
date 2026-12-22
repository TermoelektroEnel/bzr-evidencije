-- Ručno promenjeno radno mesto po zaposlenom — važi SAMO u BZR evidenciji.
--
-- Projekat: BZR (yalsccrxelnswxdekzsf). Pokrenuto 22.12.2026. (provera: 85 / 85, razlika 0).
--
-- Samo DODAJE nove objekte (jednu tabelu i dva pogleda). Ne menja nijedan postojeći objekat
-- i ništa ne upisuje u Adamovu bazu. Namerno bez OR REPLACE / IF NOT EXISTS, da pukne
-- umesto da pregazi ako objekat već postoji (tada se cela transakcija poništava).
--
-- Bez reda u bzr.radno_mesto_override važi radno mesto iz kadrovske. Sa redom, ručno
-- izabrano radno mesto određuje i šifru, pa time rizik, semafor, Obrazac 1, Obrazac 6 i Uput.

begin;

create table bzr.radno_mesto_override (
  mat_br text primary key,
  sifra_radnog_mesta text not null,   -- šifra iz bzr.radna_mesta_rizik
  radno_mesto text not null,          -- naziv iz kataloga u trenutku izbora
  created_at timestamptz not null default now()
);

alter table bzr.radno_mesto_override enable row level security;

create policy authenticated_all_radno_mesto_override
  on bzr.radno_mesto_override
  for all
  to authenticated
  using (true)
  with check (true);

grant select, insert, update, delete on bzr.radno_mesto_override to authenticated;

-- Isto što i bzr.v_zaposleni_status_rizika, uz ručno radno mesto ispred kadrovske
create view bzr.v_zaposleni_radno_mesto as
select
  z.mat_br,
  z.prezime_ime,
  coalesce(rm.radno_mesto, z.radno_mesto::text)               as radno_mesto,
  coalesce(rm.sifra_radnog_mesta, z.sifra_radnog_mesta::text) as sifra_radnog_mesta,
  z.radna_jedinica,
  z.aktivan,
  coalesce(o.povecan_rizik, r.povecan_rizik_po_aktu, false)   as povecan_rizik,
  coalesce(r.povecan_rizik_po_aktu, false)                    as povecan_rizik_po_aktu,
  o.povecan_rizik                                             as rizik_override,
  o.napomena                                                  as rizik_napomena,
  rm.radno_mesto                                              as radno_mesto_rucno
from bzr.bzr_zaposleni z
left join bzr.radno_mesto_override rm on rm.mat_br = z.mat_br::text
left join bzr.radna_mesta_rizik r
  on r.sifra_radnog_mesta = coalesce(rm.sifra_radnog_mesta, z.sifra_radnog_mesta::text)
 and r.aktivan
left join bzr.rizik_override o on o.mat_br = z.mat_br;

-- Isto što i bzr.v_rizik_status (ista pravila semafora), ali nad pogledom iznad
create view bzr.v_rizik_status_radno_mesto as
with p as (
  select
    15 as prag_dana,                                         -- prag za narandžasto
    (now() at time zone 'Europe/Belgrade')::date as danas    -- lokalni datum, ne UTC
)
select
  v.mat_br,
  v.sifra_radnog_mesta,
  v.radno_mesto_rucno,
  v.povecan_rizik,
  v.povecan_rizik_po_aktu,
  v.rizik_override is not null as rizik_rucno,
  v.rizik_napomena,
  case
    when lp.rezultat = 'nesposoban'               then 'red'
    when not v.povecan_rizik                      then null
    when lp.vazi_do is null                       then 'red'
    when lp.vazi_do < p.danas                     then 'red'
    when lp.vazi_do - p.danas <= p.prag_dana      then 'orange'
    else 'green'
  end as semafor,
  case
    when lp.rezultat = 'nesposoban'               then format('Nesposoban na pregledu %s', to_char(lp.datum_pregleda, 'DD.MM.YYYY.'))
    when not v.povecan_rizik                      then null
    when lp.vazi_do is null                       then 'Nema evidentiran lekarski pregled'
    when lp.vazi_do < p.danas                     then format('Lekarski istekao pre %s dan(a)', p.danas - lp.vazi_do)
    when lp.vazi_do - p.danas <= p.prag_dana      then format('Ističe za %s dan(a)', lp.vazi_do - p.danas)
    else format('Važi do %s', lp.vazi_do)
  end as semafor_opis
from bzr.v_zaposleni_radno_mesto v
cross join p
left join lateral (
  select l.rezultat, l.datum_pregleda, l.vazi_do
  from bzr.lekarski_pregledi l
  where l.mat_br = v.mat_br
  order by l.datum_pregleda desc
  limit 1
) lp on true;

revoke all on bzr.radno_mesto_override, bzr.v_zaposleni_radno_mesto, bzr.v_rizik_status_radno_mesto from anon;
grant select on bzr.v_zaposleni_radno_mesto, bzr.v_rizik_status_radno_mesto to authenticated;

commit;

-- Provera (samo čita): dok nema ručnih izmena, "razlika" mora biti 0,
-- a "novi" i "stari" isti broj zaposlenih.
select
  (select count(*) from bzr.v_rizik_status_radno_mesto) as novi,
  (select count(*) from bzr.v_rizik_status)             as stari,
  (select count(*)
     from bzr.v_rizik_status s
     full join bzr.v_rizik_status_radno_mesto n on n.mat_br = s.mat_br
    where (s.sifra_radnog_mesta::text, s.povecan_rizik, s.povecan_rizik_po_aktu, s.rizik_rucno, s.semafor, s.semafor_opis)
          is distinct from
          (n.sifra_radnog_mesta, n.povecan_rizik, n.povecan_rizik_po_aktu, n.rizik_rucno, n.semafor, n.semafor_opis)
  ) as razlika;
