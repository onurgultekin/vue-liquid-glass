import pkg from '../../package.json' with { type: 'json' }
import type { L } from '../site/i18n'

export const releases: { version: string; changes: L[] }[] = [
  {
    version: pkg.version,
    changes: [
      {
        en: 'Explore 12 new components with 36 live examples. Each example includes the Vue source code.',
        tr: '12 yeni bileşeni 36 canlı örnekle keşfet. Her örneğin Vue kaynak kodunu da inceleyebilirsin.',
      },
      {
        en: 'GlassDynamicIsland expands to show a notification, music controls or progress. GlassMediaPlayer takes its colours from the album cover and keeps playing when you collapse it.',
        tr: 'GlassDynamicIsland genişleyerek bildirimleri, müzik kontrollerini veya ilerlemeyi gösterir. GlassMediaPlayer renklerini albüm kapağından alır ve küçülttüğünde de müziği çalmaya devam eder.',
      },
      {
        en: 'GlassMagnifier zooms in on details under your pointer or finger. GlassFloatingToolbar opens next to the text or object you select.',
        tr: 'GlassMagnifier imlecinin veya parmağının altındaki ayrıntıları büyütür. GlassFloatingToolbar seçtiğin metnin veya nesnenin yanında açılır.',
      },
      {
        en: 'GlassPullToRefresh lets you refresh a list by pulling down or tapping a button. GlassNumberPad supports PINs, whole numbers and decimals.',
        tr: 'GlassPullToRefresh ile listeyi aşağı çekerek veya düğmeye dokunarak yenileyebilirsin. GlassNumberPad ile PIN, tam sayı ve ondalık sayı girebilirsin.',
      },
      {
        en: 'GlassDock lets you drag between destinations. GlassNavbar shrinks as you scroll.',
        tr: 'GlassDock ile simgeler arasında sürükleyerek sayfa seçebilirsin. GlassNavbar sayfayı kaydırdıkça küçülür.',
      },
      {
        en: 'GlassBottomSheet opens a panel from the bottom of the screen. GlassFAB puts a floating action button within reach.',
        tr: 'GlassBottomSheet ekranın altından bir panel açar. GlassFAB sık kullanılan işlemler için yüzen bir düğme sunar.',
      },
      {
        en: 'GlassProgress shows progress as a bar or ring. GlassTooltip shows a hint on hover or keyboard focus.',
        tr: 'GlassProgress ilerlemeyi çubuk veya halka olarak gösterir. GlassTooltip imleci bir öğenin üzerine getirdiğinde veya klavyeyle odaklandığında ipucu gösterir.',
      },
    ],
  },
  {
    version: '0.1.1',
    changes: [
      {
        en: 'Tabs, Slide to Confirm, Badge and other glass surfaces keep their canvas dimensions when Vue updates the view.',
        tr: 'Tabs, Slide to Confirm, Badge ve diğer cam yüzeyler, Vue görünümü güncellediğinde tuval ölçülerini koruyor.',
      },
      {
        en: 'Popovers and dropdown menus stay within the viewport when they switch sides near a screen edge.',
        tr: 'Açılır paneller ve menüler ekran kenarında yön değiştirdiklerinde görünür alanda kalıyor.',
      },
      {
        en: 'Updated the live examples, including the moving backdrop on Card, the alarm slider and the menu controls. Switching to the code tab preserves the state of the example.',
        tr: 'Card arkasındaki hareketli desen, alarmı durduran kaydırıcı ve menü kontrolleri dahil canlı örnekler güncellendi. Kod sekmesini açtığında örnekteki seçimlerin korunuyor.',
      },
      {
        en: 'The documentation opens in English. Choose Türkçe in the footer to switch languages. Navigation now highlights the current section as you scroll.',
        tr: 'Dokümantasyon İngilizce açılıyor. Dil değiştirmek için sayfanın altından Türkçe seçeneğini kullan. Sayfayı kaydırdıkça açık bölüm menüde vurgulanıyor.',
      },
    ],
  },
  {
    version: '0.1.0',
    changes: [{
      en: 'First Vue 3 release with TypeScript declarations, compiled styles and bilingual Nuxt documentation.',
      tr: 'İlk Vue 3 sürümü, TypeScript tip bildirimleri, derlenmiş stiller ve iki dilli Nuxt dokümantasyonuyla çıktı.',
    }],
  },
]
