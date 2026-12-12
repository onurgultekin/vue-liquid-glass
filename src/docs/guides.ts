import pkg from '../../package.json' with { type: 'json' }
import type { L } from '../site/i18n'
const t = (en: string, tr: string): L => ({ en, tr })
export const isPreview = pkg.version.includes('-preview.')
export const archiveName = `${pkg.name}-${pkg.version}.tgz`
const installArchive = `npm install ./${archiveName}`
export const install = isPreview ? installArchive : `npm install ${pkg.name}@${pkg.version}`
export const previewInstall = t(
  'This local preview is not on npm. Put the .tgz file in your Vue or Nuxt project root and run the command there.',
  'Bu yerel önizleme npm’de yayımlanmadı. .tgz dosyasını Vue veya Nuxt projenin kök dizinine kopyala ve komutu orada çalıştır.',
)
export const usage = `<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton, GlassTabs } from 'nuxt-vue-liquid-glass'
import 'nuxt-vue-liquid-glass/style.css'

const view = ref('week')
const options = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]
</script>

<template>
  <GlassTabs v-model="view" aria-label="View" :options="options" />
  <GlassButton>Save</GlassButton>
</template>`

export type Section = { title: L; body: L; code?: string; file?: string; href?: string; download?: boolean }
export const sections: Record<string, Section[]> = {
  introduction: [
    {
      title: t('How it works', 'Nasıl çalışır?'),
      body: t('The shared WebGL2 renderer reads the DOM behind a glass surface. Use visible text, lines or opaque shapes so the refraction has something to bend. Sliders, switches and checkboxes use a separate renderer.', 'Ortak WebGL2 çizicisi cam yüzeyin arkasındaki DOM içeriğini okur. Kırılmayı görmek için metin, çizgi veya opak şekiller kullan. Slider, Switch ve Checkbox ayrı bir çizici kullanır.'),
    },
    {
      title: t('Browser support', 'Tarayıcı desteği'),
      body: t('Server-rendered HTML uses CSS first. The renderer starts after mount on supported browsers. Test with reduced motion and with WebGL2 disabled. Canvas rendering cannot reproduce every CSS effect or cross-origin image.', 'Sunucuda oluşturulan HTML, ilk çizimde CSS kullanır. Tarayıcı destekliyorsa çizici bileşen bağlanınca başlar. Azaltılmış hareket ve WebGL2 kapalıyken de test et. Tuval her CSS efektini veya başka bir kaynaktan gelen görseli işleyemez.'),
    },
  ],
  installation: [
    {
      title: isPreview ? t('Install the local preview', 'Yerel önizlemeyi kur') : t('Install with npm', 'npm ile kur'),
      body: t(
        (isPreview ? previewInstall.en : 'Run this command in your app.') + ' The package requires Vue 3.5+ and includes its own utility CSS. Nuxt is optional. The examples also use Tailwind CSS 4 for layout and @lucide/vue for icons.',
        (isPreview ? previewInstall.tr : 'Bu komutu uygulamanda çalıştır.') + ' Paket Vue 3.5+ gerektirir ve kendi stillerini içerir. Nuxt isteğe bağlıdır. Örneklerdeki ek yerleşim ve simgeler için Tailwind CSS 4 ve @lucide/vue kullanılır.',
      ),
      file: 'Terminal', code: install, download: isPreview,
    },
    {
      title: t('First component', 'İlk bileşen'),
      body: t('Use slots for content and v-model for a controlled value. SSR renders the controls immediately. Interaction starts after Vue hydrates.', 'İçeriği slot içine yerleştir. Seçimi yönetmek için v-model kullan. Sunucu HTML içeriğini hazırlar. Vue sayfaya bağlandığında etkileşimler başlar.'),
      file: 'Toolbar.vue', code: usage,
    },
    {
      title: t('Nuxt', 'Nuxt'),
      body: t('Move the style import into nuxt.config.ts and keep the component imports in your Vue files. No Nuxt module or ClientOnly wrapper is required.', 'Stili nuxt.config.ts içine taşı ve bileşenleri Vue dosyalarında içe aktar. Nuxt modülü ya da ClientOnly sarmalayıcısı gerekmez.'),
      file: 'nuxt.config.ts', code: "export default defineNuxtConfig({\n  css: ['nuxt-vue-liquid-glass/style.css'],\n})",
    },
    {
      title: isPreview ? t('Build the archive from source', 'Arşivi kaynaktan oluştur') : t('Local archive option', 'Yerel arşiv seçeneği'),
      body: t('To build the .tgz file yourself, run `npm ci`, `npm run typecheck` and `npm pack` in that order at the repository root. Use Node.js 24.15.0 or later in the 24.x line, or Node.js 26. We tested with Node.js 26.5.0. Copy the archive into your app before installing it.', '.tgz dosyasını kendin oluşturmak için depo kökünde sırasıyla `npm ci`, `npm run typecheck` ve `npm pack` komutlarını çalıştır. Kaynaktan derleme için Node.js 24 serisinde 24.15.0 veya üzerini ya da Node.js 26 kullan. Bu sürümü Node.js 26.5.0 ile test ettik. Kurulumdan önce arşivi uygulamana kopyala.'),
      file: 'Terminal', code: isPreview ? undefined : installArchive, download: !isPreview,
    },
    {
      title: t('Copy the source', 'Kaynağı kopyala'),
      body: t('Alternatively, copy src/components/liquid-glass into your components folder. Keep the MIT license. Import from @/components/liquid-glass and configure Tailwind CSS 4 to scan that folder. Match the data-theme selector below for manual dark mode.', 'Kaynak dosyalarını kullanmak için src/components/liquid-glass klasörünü components altına kopyala. MIT lisansını koru. Bileşenleri @/components/liquid-glass yolundan içe aktar. Tailwind CSS 4 taramasına bu klasörü dahil et. Koyu temayı elle yönetmek için aşağıdaki data-theme seçicisini kullan.'),
      file: 'Terminal', code: 'npm install @ui-sdk/core@0.1.0-beta.13 @ui-sdk/vue@0.1.0-beta.13',
    },
    {
      title: t('Dark mode', 'Koyu tema'),
      body: t('Set data-theme="dark" on the html element. The package stylesheet also accepts a dark class.', 'html öğesine data-theme="dark" ekle. Paket stili dark sınıfını da destekler.'),
      file: 'style.css', code: "@import 'tailwindcss';\n@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));",
    },
  ],
  ai: [
    { title: t('Component index', 'Bileşen dizini'), body: t('A concise list of pages and their Markdown links.', 'Sayfaların kısa listesi ve Markdown bağlantıları.'), href: '/llms.txt' },
    { title: t('Full reference', 'Tam başvuru'), body: t('All examples and API tables in a single text file.', 'Tüm örnekler ve API tabloları tek metin dosyasında.'), href: '/llms-full.txt' },
    { title: t('Source registry', 'Kaynak dizini'), body: t('The registry lists the source files and dependencies for each component. Its JSON files can also be read offline.', 'Dizin her bileşenin kaynak dosyalarını ve bağımlılıklarını listeler. JSON dosyaları çevrimdışı da okunabilir.'), href: '/r/index.json' },
  ],
  layout: [
    { title: t("Glass on the controls, plain panels", "Cam kontrollerde, paneller düz"), body: t("Buttons, a toolbar, tabs, a slider and a menu are glass. The panels that hold them (a sidebar, an inspector, a timeline) are plain elements with your own background and border. `GlassCard` is a small card of content over colour or motion, never a layout box. Keep `GlassActionButton` to one per screen, for the action the screen exists for.", "Butonlar, araç çubuğu, sekmeler, kaydırıcı ve menü camdır. Onları taşıyan paneller (kenar çubuğu, denetçi, zaman çizelgesi) kendi arka planı ve kenarlığı olan düz öğelerdir. `GlassCard` renk ya da hareket üstünde duran küçük bir içerik kartıdır, asla yerleşim kutusu değil. `GlassActionButton` ekranda bir tane olsun: ekranın var olma sebebi olan eylem için.") },
    { title: t("Give clear glass something to bend", "Berrak cama bükecek bir şey ver"), body: t("Clear glass shows what is behind it: colour, an image, text, shapes. Over a flat, empty panel it reads as a grey pill; there, use `material=\"tinted\"` with a `bg-*` class. The backdrop is painted from your DOM: background colours, linear and radial gradients, images, text and inline SVG. A mask that is one gradient (a fade at an edge) is seen too. The glass does not see shadows, `::before`/`::after`, conic gradients, other masks, rotation or CSS filters.", "Berrak cam arkasındakini gösterir: renk, görsel, yazı, şekiller. Düz, boş bir panelin üstünde gri bir hap gibi okunur; orada `material=\"tinted\"` ile bir `bg-*` sınıfı kullan. Zemin senin DOM'undan boyanır: arka plan renkleri, doğrusal ve dairesel gradyanlar, görseller, yazı ve satır içi SVG. Tek bir gradyandan oluşan bir maske de (bir kenardaki sönme) görülür. Cam gölgeleri, `::before`/`::after` öğelerini, konik gradyanları, diğer maskeleri, döndürmeyi ve CSS filtrelerini görmez.") },
    { title: t("One height per row", "Her satıra tek boy"), body: t("A row of controls is 40 or 48 px tall, and everything in it takes the `size` that gives that height. Set density with `size`, never by scaling or by overriding the height.", "Bir kontrol satırı 40 ya da 48 px boyundadır ve içindeki her şey o boyu veren `size`'ı alır. Sıklığı `size` ile kur; ölçekleyerek ya da yüksekliği ezerek değil.") },
    { title: t("Fill the screen", "Ekranı doldur"), body: t("The columns stretch to the bottom and each scrolls inside itself; a panel that ends where its content ends leaves a hole under it. A bar across the top is full: the name at one end, the actions at the other and the screen's main control between them.", "Sütunlar en alta kadar uzar ve her biri kendi içinde kayar; içeriğinin bittiği yerde biten panel altında bir boşluk bırakır. Üstteki çubuk doludur: bir ucunda ad, öbür ucunda eylemler, ikisinin arasında ekranın ana kontrolü.") },
    { title: t("One word in a badge", "Rozete tek kelime"), body: t("`GlassBadge` is 22 by 64 px and its text flows through the glass, over and over. It is made for one short word that fits the glass whole (\"New\", \"Beta\": about six letters). Anything longer is never seen in one piece: a status with more to say (\"Draft · saved\") is a plain element of your own.", "`GlassBadge` 22'ye 64 px'tir ve yazısı camın içinden durmadan akar. Cama bütün olarak sığan tek, kısa bir kelime içindir (\"Yeni\", \"Beta\": altı harf kadar). Daha uzunu hiçbir an tek parça görünmez: söyleyecek daha çok şeyi olan durum (\"Taslak · kaydedildi\") senin kendi düz öğendir.") },
    { title: t("Before you finish", "Bitirmeden önce"), body: t("Look for each of these in what you built. Each is a mistake a first draft of a screen makes, with its fix.", "Kurduğun şeyde bunların her birini ara. Her biri bir ekranın ilk taslağında yapılan bir hata ve düzeltmesi.") },
  ],
}
