import pkg from '../../package.json' with { type: 'json' }
import type { L } from '../site/i18n'

export const releases: { version: string; changes: L[] }[] = [
  {
    version: pkg.version,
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
