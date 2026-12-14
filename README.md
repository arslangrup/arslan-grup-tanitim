# Arslan Grup A.Ş. · İSG tanıtım uygulaması

İncir OSGB (OSGB-5069), Arslan Akademi İlk Yardım Eğitim Merkezi (Yetki Belgesi No: 02) ve Arslan Akademi Mesleki Eğitim Merkezi için kurumsal tanıtım sitesi. Telefona ve bilgisayara uygulama olarak yüklenebilir (PWA), internet yokken de açılır.

Yayın adresi (GitHub Pages): https://arslangrup.github.io/arslan-grup-tanitim/

Firmaya özel bağlantı: adresin sonuna `?f=Firma%20Adı` eklenirse sayfanın üstünde "Bu tanıtım Firma Adı için hazırlanmıştır" yazar ve teklif formunda firma adı hazır gelir.

## Neler var
- Grup şirketleri, bakanlık yetkileri, OSGB hizmetleri
- Aranabilir, filtrelenebilir eğitim kataloğu
- Yükümlülük hesaplayıcı (çalışan sayısı + tehlike sınıfı → uzman/hekim süresi, ilk yardımcı sayısı, eğitim ve muayene sıklığı)
- Teklif talebi paneli (WhatsApp ya da e-posta taslağı hazırlar; site hiçbir veri saklamaz veya göndermez)
- Sunum modu (toplantıda tam ekran, ok tuşlarıyla bölüm bölüm) · `?sunum` ile açılır
- Rehbere ekle (vCard), paylaş, İSG Kataloğu 2027 PDF indirme

## İçerik kuralları
- Fiyat yazılmaz; fiyat teklifte verilir.
- Rakam, referans, yetki yalnızca Emre Arslan'ın verdiği ya da onayladığı bilgiyle yazılır. Kaynak: İSG Eğitim ve Hizmet Kataloğu 2027.
- Renkler: Arslan Grup logosundaki lacivert, sıcak fildişi zemin, altın vurgu. Logolar özgün renkleriyle beyaz zemin üzerinde.

## Yapı
Derleme adımı yok: düz HTML, CSS ve JavaScript.
- `index.html` tüm metinler
- `assets/css/site.css`, `assets/js/app.js`
- `assets/fonts` Cormorant Garamond ve Manrope (OFL, kendi sunucumuzda)
- `sw.js` çevrimdışı önbellek. **Herhangi bir dosya değişince `SURUM` değerini artırın** (ör. `arslan-grup-v2`), yeni dosya eklerseniz `DOSYALAR` listesine yazın.

Yerelde denemek için: `python3 -m http.server 8000` ve http://localhost:8000

## Yayın
GitHub > Settings > Pages > Source: "Deploy from a branch", Branch: `main`, klasör `/ (root)`.
