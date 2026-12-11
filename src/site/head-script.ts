import { ENTERED_KEY, THEME_KEY } from './i18n'

export const BAR = { light: '#fbfbfc', dark: '#08090a' }

export function headScript(): string {
  return (
    '(function(){try{' +
    `var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});` +
    'if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";' +
    'document.documentElement.setAttribute("data-theme",t);document.documentElement.style.colorScheme=t;' +
    // The browser's bars follow the chosen theme, not only the system's (the metas come after this script).
    `document.addEventListener("DOMContentLoaded",function(){var m=document.querySelectorAll('meta[name="theme-color"]');for(var j=0;j<m.length;j++)m[j].setAttribute("content",t==="dark"?${JSON.stringify(BAR.dark)}:${JSON.stringify(BAR.light)})});` +
    `try{if(sessionStorage.getItem(${JSON.stringify(ENTERED_KEY)}))document.documentElement.setAttribute("data-entered","")}catch(e){}` +
    '}catch(e){}})()'
  )
}
