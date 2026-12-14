/* Arslan Grup A.Ş. · İSG tanıtım uygulaması */
(() => {
  'use strict';
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sayiBicim = new Intl.NumberFormat('tr-TR');
  const WA = '905058197411';
  const EPOSTA = 'teklif@arslangrup.com.tr';

  const bildiri = (metin) => {
    const b = $('#bildiri');
    b.textContent = metin;
    b.classList.add('gor');
    clearTimeout(bildiri.t);
    bildiri.t = setTimeout(() => b.classList.remove('gor'), 2600);
  };

  $('#yil').textContent = new Date().getFullYear();

  /* Üst bar ve aktif bölüm */
  const ustBar = $('#ustBar');
  const barGuncelle = () => ustBar.classList.toggle('dolu', scrollY > 40);
  barGuncelle();
  addEventListener('scroll', barGuncelle, { passive: true });

  const menuLinkleri = $$('#menu a');
  const izlenen = menuLinkleri.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const bolumGozcu = new IntersectionObserver((girdiler) => {
    girdiler.forEach(g => {
      if (!g.isIntersecting) return;
      menuLinkleri.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + g.target.id)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  izlenen.forEach(b => bolumGozcu.observe(b));

  /* Mobil menü */
  const menu = $('#menu');
  const menuAc = $('#menuAc');
  const menuKapat = () => { menu.classList.remove('acik'); menuAc.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
  menuAc.addEventListener('click', () => {
    const acik = menu.classList.toggle('acik');
    menuAc.setAttribute('aria-expanded', String(acik));
    document.body.style.overflow = acik ? 'hidden' : '';
  });
  menuLinkleri.forEach(a => a.addEventListener('click', menuKapat));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('acik')) { menuKapat(); menuAc.focus(); } });

  /* Görünme animasyonu */
  const ortaya = $$('.ortaya');
  if (azHareket || !('IntersectionObserver' in window)) {
    ortaya.forEach(e => e.classList.add('gorundu'));
  } else {
    const go = new IntersectionObserver((gs) => gs.forEach(g => {
      if (g.isIntersecting) { g.target.classList.add('gorundu'); go.unobserve(g.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    ortaya.forEach(e => go.observe(e));
  }

  /* Sayaçlar */
  const sayaclar = $$('[data-say]');
  const say = (el) => {
    const hedef = +el.dataset.say, ek = el.dataset.ek || '';
    if (azHareket) { el.textContent = sayiBicim.format(hedef) + ek; return; }
    const sure = 1600, bas = performance.now();
    const adim = (t) => {
      const p = Math.min(1, (t - bas) / sure), e = 1 - Math.pow(1 - p, 4);
      el.textContent = sayiBicim.format(Math.round(hedef * e)) + (p === 1 ? ek : '');
      if (p < 1) requestAnimationFrame(adim);
    };
    requestAnimationFrame(adim);
  };
  const sg = new IntersectionObserver((gs) => gs.forEach(g => {
    if (g.isIntersecting) { say(g.target); sg.unobserve(g.target); }
  }), { threshold: 0.6 });
  sayaclar.forEach(s => sg.observe(s));

  /* Grup şirketleri dizini */
  const satirAc = (satir, ac) => {
    satir.classList.toggle('acik', ac);
    $('.dizin-bas', satir).setAttribute('aria-expanded', String(ac));
  };
  $$('.dizin-satir').forEach(satir => {
    $('.dizin-bas', satir).addEventListener('click', () => {
      const acilacak = !satir.classList.contains('acik');
      $$('.dizin-satir').forEach(s => satirAc(s, false));
      satirAc(satir, acilacak);
    });
  });
  $$('.hero-serit a[data-ac]').forEach(a => a.addEventListener('click', () => {
    const hedef = $('#s-' + a.dataset.ac);
    $$('.dizin-satir').forEach(s => satirAc(s, s === hedef));
  }));

  /* OSGB sekmeleri (klavye: ok tuşları) */
  const sekmeler = $$('[role="tab"]');
  const sekmeSec = (s, odak) => {
    sekmeler.forEach(x => {
      const secili = x === s;
      x.setAttribute('aria-selected', String(secili));
      x.tabIndex = secili ? 0 : -1;
      const p = $('#' + x.getAttribute('aria-controls'));
      p.hidden = !secili;
      p.classList.toggle('aktif', secili);
    });
    if (odak) s.focus();
  };
  sekmeler.forEach((s, i) => {
    s.addEventListener('click', () => sekmeSec(s));
    s.addEventListener('keydown', e => {
      const yon = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (yon) { e.preventDefault(); sekmeSec(sekmeler[(i + yon + sekmeler.length) % sekmeler.length], true); }
      if (e.key === 'Home') { e.preventDefault(); sekmeSec(sekmeler[0], true); }
      if (e.key === 'End') { e.preventDefault(); sekmeSec(sekmeler[sekmeler.length - 1], true); }
    });
  });

  /* Eğitim kataloğu: arama ve filtre */
  const kartlar = $$('#egitimListe .egitim');
  const ara = $('#ara');
  const sayac = $('#sayac');
  const bos = $('#bos');
  let kategori = 'hepsi';
  let hepsiAcik = false;
  const SINIR = 9;
  const dahaBtn = $('#dahaBtn');
  dahaBtn.addEventListener('click', () => { hepsiAcik = true; filtrele(); });
  const norm = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
  kartlar.forEach(k => { k._metin = norm(k.textContent); k._baslik = $('h3', k).textContent; });
  const kacir = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const filtrele = () => {
    const q = norm(ara.value.trim());
    let n = 0;
    const kisalt = kategori === 'hepsi' && !q && !hepsiAcik;
    kartlar.forEach(k => {
      const uygun = (kategori === 'hepsi' || k.dataset.k === kategori) && (!q || k._metin.includes(q));
      k.hidden = !uygun || (kisalt && n >= SINIR);
      const h = $('h3', k);
      if (uygun && q) {
        const nb = norm(k._baslik), i = nb.indexOf(q);
        h.innerHTML = i >= 0 ? kacir(k._baslik.slice(0, i)) + '<mark>' + kacir(k._baslik.slice(i, i + q.length)) + '</mark>' + kacir(k._baslik.slice(i + q.length)) : kacir(k._baslik);
      } else h.textContent = k._baslik;
      if (uygun) n++;
    });
    bos.hidden = n > 0;
    dahaBtn.hidden = !(kisalt && n > SINIR);
    dahaBtn.textContent = 'Tüm eğitimleri göster (' + n + ')';
    sayac.textContent = n + ' eğitim';
  };
  const kategoriSec = (k) => {
    kategori = k;
    $$('#filtreler button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    filtrele();
  };
  $$('#filtreler button').forEach(b => b.addEventListener('click', () => kategoriSec(b.dataset.k)));
  ara.addEventListener('input', filtrele);
  $$('[data-filtre]').forEach(a => a.addEventListener('click', () => { ara.value = ''; kategoriSec(a.dataset.filtre); }));
  filtrele();

  /* Yükümlülük hesaplayıcı
     Kaynaklar: İSG Hizmetleri Yönetmeliği (uzman/hekim/DSP süreleri), İlkyardım Yönetmeliği (ilk yardımcı oranı),
     Çalışanların İSG Eğitimleri Yönetmeliği, Risk Değerlendirmesi Yönetmeliği, Çalışanların Sağlık Gözetimi. */
  const KURAL = {
    az:        { ad: 'az tehlikeli',  uzman: 10, uzmanSinif: 'C sınıfı (veya üstü)', hekim: 5,  ilk: 20, egitim: 8,  tekrar: 'her 3 yılda bir', muayene: 'her 5 yılda bir', risk: 6 },
    tehlikeli: { ad: 'tehlikeli',     uzman: 20, uzmanSinif: 'en az B sınıfı',       hekim: 10, ilk: 15, egitim: 12, tekrar: 'her 2 yılda bir', muayene: 'her 3 yılda bir', risk: 4 },
    cok:       { ad: 'çok tehlikeli', uzman: 40, uzmanSinif: 'A sınıfı',             hekim: 15, ilk: 10, egitim: 16, tekrar: 'her yıl',          muayene: 'her yıl',          risk: 2 }
  };
  const sure = (dk) => {
    const s = Math.floor(dk / 60), d = dk % 60;
    if (!s) return { b: String(d), u: 'dk / ay' };
    return { b: sayiBicim.format(s) + (d ? ',' + String(Math.round(d / 6)) : ''), u: 'saat / ay' };
  };
  const yaz = (id, b, u, a) => {
    $('#r-' + id).classList.toggle('yazi', !/\d/.test(b));
    $('#r-' + id).innerHTML = kacir(b) + (u ? '<sub>' + kacir(u) + '</sub>' : '');
    $('#r-' + id + '-a').textContent = a;
  };
  const calisanInput = $('#calisan'), kaydir = $('#calisanKaydir');
  const hesapla = () => {
    let n = Math.round(+calisanInput.value || 0);
    if (n < 1) n = 1;
    if (n > 5000) n = 5000;
    const s = $('input[name="sinif"]:checked').value, k = KURAL[s];
    const u = sure(n * k.uzman), h = sure(n * k.hekim);
    yaz('uzman', u.b, u.u, `${k.uzmanSinif} uzman · çalışan başına ayda ${k.uzman} dakika`);
    yaz('hekim', h.b, h.u, `Çalışan başına ayda ${k.hekim} dakika`);
    if (s === 'cok' && n >= 10) { const d = sure(n * 10); yaz('dsp', d.b, d.u, 'Çok tehlikeli sınıfta 10 ve üzeri çalışanda, çalışan başına ayda 10 dakika'); }
    else yaz('dsp', 'Gerekmez', '', 'Yalnızca çok tehlikeli sınıfta 10 ve üzeri çalışanlı işyerlerinde zorunludur');
    yaz('ilk', sayiBicim.format(Math.ceil(n / k.ilk)), 'kişi', `Her ${k.ilk} çalışan için en az bir ilk yardımcı`);
    yaz('egitim', String(k.egitim), 'ders saati', `En az ${k.egitim} saat; ${k.tekrar} tekrar`);
    yaz('muayene', k.muayene.replace('her ', '').replace(' bir', ''), '', `Periyodik muayene ${k.muayene}; hekim gerekli görürse daha sık`);
    yaz('risk', String(k.risk), 'yılda bir yenileme', `Risk değerlendirmesi ve acil durum planı ${k.risk} yılda bir yenilenir; tatbikat en geç yılda bir yapılır`);
    hesapla.son = { n, sinif: k.ad };
  };
  calisanInput.addEventListener('input', () => { kaydir.value = Math.min(500, +calisanInput.value || 1); hesapla(); });
  kaydir.addEventListener('input', () => { calisanInput.value = kaydir.value; hesapla(); });
  $$('.calisan [data-adim]').forEach(b => b.addEventListener('click', () => {
    calisanInput.value = Math.max(1, Math.min(5000, (+calisanInput.value || 0) + +b.dataset.adim));
    kaydir.value = Math.min(500, +calisanInput.value);
    hesapla();
  }));
  $$('input[name="sinif"]').forEach(r => r.addEventListener('change', hesapla));
  hesapla();

  /* Sektör şeridi */
  const sektorler = $$('#sektorListe li').map(li => li.textContent);
  const yarim = Math.ceil(sektorler.length / 2);
  const serit = (el, liste) => { el.innerHTML = [...liste, ...liste].map(s => '<span>' + kacir(s) + '</span>').join(''); };
  serit($('#akis1'), sektorler.slice(0, yarim));
  serit($('#akis2'), sektorler.slice(yarim));

  /* Teklif paneli */
  const dlg = $('#teklifDlg');
  const form = $('#teklifForm');
  const dlgAc = (hesaptan) => {
    if (hesaptan && hesapla.son) {
      form.calisan.value = hesapla.son.n;
      const ad = hesapla.son.sinif;
      form.sinif.value = ad.charAt(0).toLocaleUpperCase('tr') + ad.slice(1);
    }
    if (typeof dlg.showModal === 'function') dlg.showModal(); else location.href = '#iletisim';
    setTimeout(() => form.firma.focus(), 50);
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-teklif]');
    if (!t) return;
    e.preventDefault();
    menuKapat();
    dlgAc(t.hasAttribute('data-hesaptan'));
  });
  $('#dlgKapat').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.firma.value.trim()) { form.firma.focus(); bildiri('Lütfen firma adını yazın.'); return; }
    const hizmetler = $$('input[name="h"]:checked', form).map(c => c.value);
    const satirlar = [
      'Merhaba, Arslan Grup\'tan İSG teklifi almak istiyoruz.',
      '',
      'Firma: ' + form.firma.value.trim(),
      form.yetkili.value.trim() && 'Yetkili: ' + form.yetkili.value.trim(),
      form.calisan.value.trim() && 'Çalışan sayısı: ' + form.calisan.value.trim(),
      form.sinif.value && 'Tehlike sınıfı: ' + form.sinif.value,
      hizmetler.length && 'İlgilenilen hizmetler: ' + hizmetler.join(', '),
      form.not.value.trim() && 'Not: ' + form.not.value.trim()
    ].filter(x => x !== false && x !== 0 && x !== null && x !== undefined && x !== '' || x === '');
    const metin = satirlar.join('\n');
    const tur = e.submitter && e.submitter.value;
    if (tur === 'mail') {
      location.href = 'mailto:' + EPOSTA + '?subject=' + encodeURIComponent('Teklif talebi: ' + form.firma.value.trim()) + '&body=' + encodeURIComponent(metin);
    } else {
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(metin), '_blank', 'noopener');
    }
  });

  /* Paylaş */
  $('#paylasBtn').addEventListener('click', async () => {
    const veri = { title: 'Arslan Grup A.Ş.', text: 'İş sağlığı ve güvenliğinde tek çözüm ortağınız: Arslan Grup', url: location.href.split('#')[0] };
    try {
      if (navigator.share) await navigator.share(veri);
      else { await navigator.clipboard.writeText(veri.url); bildiri('Bağlantı kopyalandı.'); }
    } catch (_) { /* kullanıcı vazgeçti */ }
  });

  /* Uygulama olarak yükleme (PWA) */
  let kurOlayi = null;
  const kurBtn = $('#kurBtn');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); kurOlayi = e; kurBtn.hidden = false; });
  kurBtn.addEventListener('click', async () => {
    if (!kurOlayi) return;
    kurOlayi.prompt();
    await kurOlayi.userChoice;
    kurOlayi = null; kurBtn.hidden = true;
  });
  addEventListener('appinstalled', () => { kurBtn.hidden = true; bildiri('Arslan Grup uygulaması yüklendi.'); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  /* Sunum modu: tam ekran, bölüm bölüm ilerleme (ok tuşları, boşluk, PageUp/PageDown) */
  const slaytlar = $$('main > section');
  const sunumSay = $('#sunumSay');
  const aktifSlayt = () => {
    const orta = innerHeight * 0.4;
    let i = 0;
    slaytlar.forEach((s, j) => { if (s.getBoundingClientRect().top <= orta) i = j; });
    return i;
  };
  const sayGuncelle = () => { sunumSay.textContent = (aktifSlayt() + 1) + ' / ' + slaytlar.length; };
  const git = (yon) => {
    const i = Math.max(0, Math.min(slaytlar.length - 1, aktifSlayt() + yon));
    slaytlar[i].scrollIntoView({ behavior: azHareket ? 'auto' : 'smooth' });
  };
  const sunumAc = () => {
    document.body.classList.add('sunum');
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    sayGuncelle();
    bildiri('Sunum modu: ok tuşlarıyla ilerleyin, Esc ile çıkın.');
  };
  const sunumKapat = () => {
    document.body.classList.remove('sunum');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };
  $('#sunumBtn').addEventListener('click', () => document.body.classList.contains('sunum') ? sunumKapat() : sunumAc());
  $('#sunumKapat').addEventListener('click', sunumKapat);
  $('#sunumIleri').addEventListener('click', () => git(1));
  $('#sunumGeri').addEventListener('click', () => git(-1));
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) document.body.classList.remove('sunum'); });
  addEventListener('scroll', () => { if (document.body.classList.contains('sunum')) sayGuncelle(); }, { passive: true });
  addEventListener('keydown', e => {
    if (!document.body.classList.contains('sunum') || dlg.open) return;
    if (e.target.closest('input, textarea, select, [role="tab"]')) return;
    if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); git(1); }
    if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); git(-1); }
    if (e.key === 'Escape') sunumKapat();
  });
  if (new URLSearchParams(location.search).has('sunum')) document.body.classList.add('sunum');
})();
