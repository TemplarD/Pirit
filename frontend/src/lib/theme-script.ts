/**
 * Инлайн-скрипт для <head>: выставляет класс `dark` и `color-scheme`
 * до первой отрисовки, чтобы не было вспышки светлой темы у тех, кто выбрал тёмную.
 * Порядок: cookie → localStorage → системная настройка (prefers-color-scheme).
 */
export const THEME_INIT_SCRIPT = `(function(){try{
var d=document.documentElement,t=null;
var m=document.cookie.match(/(?:^|; )theme=(dark|light)/);
if(m)t=m[1];
if(!t){try{var s=localStorage.getItem('theme');if(s==='dark'||s==='light')t=s;}catch(e){}}
if(!t&&window.matchMedia){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}
if(!t)t='light';
d.classList.toggle('dark',t==='dark');
d.style.colorScheme=t;
}catch(e){}})();`;
