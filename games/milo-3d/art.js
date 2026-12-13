// Hand-lettered logo. The four letters share a raised biscuit edge.
const letters = `
<path transform="rotate(-9 136 128)" d="M57 179 L65 65 Q66 48 80 48 L104 47 Q116 46 122 60 L140 107 Q142 112 145 105 L164 57 Q168 45 182 45 L205 46 Q221 47 221 62 L229 181 Q230 195 216 195 L190 196 Q179 197 179 186 L176 126 L161 163 Q158 171 150 171 L133 171 Q125 171 122 164 L107 130 L104 187 Q104 198 92 198 L69 197 Q55 197 57 179Z"/>
<path transform="rotate(-3 268 106)" d="M243 50 Q243 34 256 34 L283 34 Q297 34 296 49 L294 173 Q294 184 282 184 L256 185 Q243 185 244 172Z"/>
<path transform="rotate(3 356 106)" d="M313 43 Q313 31 326 31 L354 32 Q368 32 367 47 L364 134 L388 134 Q400 134 400 146 L400 174 Q400 185 387 185 L323 184 Q311 184 311 173Z"/>
<path transform="translate(6 0) rotate(8 472 124)" fill-rule="evenodd" d="M476 43 C525 43 550 78 550 126 C550 174 522 203 476 203 C428 203 402 172 402 124 C402 76 428 43 476 43 Z M476 89 C459 89 455 106 455 125 C455 145 461 158 476 158 C491 158 497 146 497 123 C497 104 491 89 476 89Z"/>
`
const sparkle = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#ffa427" stroke="#653024" stroke-width="4" d="M0 -24 Q3 -4 20 0 Q3 4 0 24 Q-3 4 -20 0 Q-3 -4 0 -24Z"/><path fill="#ffed78" d="M0 -22 Q3 -4 19 0 Q0 1 -19 0 Q-3 -4 0 -22Z"/></g>`
export const logo=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 610 350" role="img" aria-label="Milo on Guard">
<defs>
<linearGradient id="milk" x2="0" y2="1"><stop stop-color="#fffffb"/><stop offset=".65" stop-color="#ffefbf"/><stop offset="1" stop-color="#ffce72"/></linearGradient>
<linearGradient id="ribbon" x2="0" y2="1"><stop stop-color="#ff6952"/><stop offset=".24" stop-color="#f33c35"/><stop offset=".83" stop-color="#d61932"/><stop offset="1" stop-color="#b2132b"/></linearGradient>
<path id="baseline" d="M92 268 Q305 225 518 268"/>
<g id="letters">${letters}</g>
<path id="banner" d="M78 208 Q305 156 532 208 Q544 211 541 224 L529 282 Q527 293 515 290 Q305 240 95 290 Q83 293 81 282 L69 224 Q66 210 78 208Z"/>
<path id="tail" d="M103 227 Q61 228 16 245 L47 275 L29 324 Q87 301 134 302 L125 274Z"/>
<g id="tails"><use href="#tail"/><use href="#tail" transform="translate(610 0) scale(-1 1)"/></g>
</defs>
<g stroke-linejoin="round" stroke-linecap="round">
${sparkle(27,115,.9)}${sparkle(198,23,.7)}${sparkle(581,144,.59)}${sparkle(566,174,.27)}${sparkle(63,49,.44)}
<use href="#letters" stroke="#3e1b29" fill="#3e1b29" stroke-width="23" y="14"/>
<use href="#letters" stroke="#461e2c" fill="#68302a" stroke-width="21"/>
<use href="#letters" stroke="#a8471d" fill="#a8471d" stroke-width="7" y="11"/>
<use href="#letters" stroke="#ef9128" fill="#ffad38" stroke-width="7" y="6"/>
<use href="#letters" stroke="#fff4d3" fill="url(#milk)" stroke-width="4"/>
<path fill="none" stroke="#fff" stroke-width="7" d="M68 89Q67 69 71 66 L88 62 M161 61 L164 53 Q165 50 173 49 M248 66 L248 47 Q248 42 255 42 M322 60 L323 44 Q323 38 331 39 M434 67 Q451 49 478 51"/>
<g transform="translate(508 54) rotate(9)" stroke="#41202a" stroke-width="5">
<path fill="#249664" d="M-2 3Q-18 -16 -8 -41Q3 -29 14 -33Q13 -20 26 -14Q18 0 -2 3Z"/>
<path fill="#0b805d" d="M3 2Q27 -22 59 -11Q45 1 53 13Q36 10 30 23Q12 11 3 2Z"/>
<path fill="none" stroke="#78cf81" stroke-width="4" d="M3 -4L-3 -20 M9 2L36 -3"/>
<g fill="#e82033" stroke-width="4"><circle cx="-9" cy="3" r="13"/><circle cx="13" cy="1" r="12"/><circle cx="4" cy="17" r="12"/></g>
<path stroke="#fff1bc" stroke-width="5" d="M-14 0l2 -2 M11 -4l1 -1 M0 14l2 -1"/></g>
<use href="#tails" fill="#491b2b" stroke="#401b29" stroke-width="13" y="4"/>
<use href="#tails" fill="#b41730" stroke="#471e2c" stroke-width="8"/>
<path stroke="#ff5841" fill="none" stroke-width="4" d="M31 247L69 237 M579 247L541 237"/>
<path fill="#6e1125" stroke="#46192b" stroke-width="7" d="M82 284 L135 303 L132 258 M528 284 L475 303 L478 258"/>
<use href="#banner" stroke="#401927" fill="#5a1d29" y="5" stroke-width="14"/>
<use href="#banner" stroke="#481c2a" fill="url(#ribbon)" stroke-width="10"/>
<path fill="none" stroke="#ff9a64" stroke-width="4" d="M80 220 Q305 166 530 220"/>
<path fill="none" stroke="#ff7162" stroke-dasharray="5 7" stroke-width="2" d="M94 281 Q305 231 516 281"/>
<g font-family="Lilita" font-size="70" letter-spacing="1" text-anchor="middle">
<text fill="#8c1427" stroke="#931527" stroke-width="3" transform="translate(0 5)"><textPath href="#baseline" startOffset="50%">ON GUARD</textPath></text>
<text fill="#fff8dd"><textPath href="#baseline" startOffset="50%">ON GUARD</textPath></text></g>
<path fill="#ffca52" d="M101 235l4 8 9 2-6 6 1 9-8-4-8 4 1-9-6-6 9-2z M509 235l4 8 9 2-6 6 1 9-8-4-8 4 1-9-6-6 9-2z"/>
</g></svg>`

const paths = {
 play:'<path fill="currentColor" stroke-width="2" d="M6 4 Q6 2 8 3 L21 11 Q23 12 21 13 L8 21 Q6 22 6 20Z"/>',
 pause:'<path stroke-width="5" d="M7 5V19M17 5V19"/>',
 help:'<circle cx="12" cy="12" r="10"/><path d="M8.7 9A3.3 3.1 0 1 1 14 11.5Q12 12.7 12 14"/><path stroke-width="3" d="M12 17.3h0"/>',
 sound:'<path fill="currentColor" d="M3 9H6L11 4V20L6 15H3Z"/><path d="M15 8A6 6 0 0 1 15 16 M18.6 4.5A10 10 0 0 1 18.6 19.5"/>',
 mute:'<path fill="currentColor" d="M3 9H6L11 4V20L6 15H3Z"/><path d="M16 9L22 15 M22 9L16 15"/>',
 closet:'<path d="M9.5 6a2.5 2.5 0 1 1 3.5 2.3Q12 9 12 10.4L21 16Q24 19 20 19H4Q0 19 3 16L12 10.4"/>',
 full:'<path d="M3 9V4H9 M15 4H21V9 M3 15V20H9 M15 20H21V15"/>',
 shrink:'<path d="M9 4V9H3M21 9H15V4M3 15H9V20M15 20V15H21"/>',
 heart:'<path stroke="none" fill="currentColor" d="M12 22 C10 20 1 14 1 8Q1 2 7 2Q10 2 12 5Q14 2 17 2Q23 2 23 8C23 14 14 20 12 22"/>',
 dash:'<path stroke-width="1.5" fill="currentColor" d="M13 2 L3 14H10L8 22L21 9H14L17 2Z"/>',
 yarn:'<circle cx="11" cy="11" r="9"/><path stroke-width="1.7" d="M4 6Q13 6 17 17 M7 3Q16 4 19 13 M4 16Q7 10 12 9 M8 19Q11 13 14 12 M2 12L7 8 M14 19Q20 24 22 18"/>',
 paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.7" ry="3.5"/><ellipse cx="9" cy="5.5" rx="2.6" ry="3.5"/><ellipse cx="15.5" cy="5.5" rx="2.6" ry="3.5"/><ellipse cx="20" cy="10" rx="2.7" ry="3.5"/><path d="M5 18Q5 15 10 11Q12 9 14 11Q22 18 17 21Q15 22 12 21Q4 23 5 18"/></g>',
 gift:'<path d="M4 12V21H20V12M2 8H22V12H2ZM12 8V21M12 8Q5 9 5 5C5 1 12 2 12 8Q19 9 19 5C19 1 12 2 12 8"/>',
 moon:'<path fill="currentColor" d="M17 17A10 10 0 0 1 7 4A9 9 0 1 0 20 16Z"/><path stroke-width="1.6" d="M17 3V9 M14 6H20"/>',
 star:'<path stroke-width="1.8" fill="currentColor" d="M12 2L15 8.5L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8.5Z"/>',
 fish:'<path stroke-width="1" fill="currentColor" d="M1 12Q8 0 18 10L23 6V18L18 14Q8 24 1 12Z"/><circle cx="7" cy="11" r="1.35" fill="#482630" stroke="none"/>',
 close:'<path d="M5 5L19 19 M19 5L5 19"/>',
 tick:'<path d="M4 12L10 18L20 6"/>',
 next:'<path d="M9 5L16 12L9 19"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7A4 4 0 1 1 16 7V10"/>',
 camera:'<path d="M3 7H7L9 4H15L17 7H21Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18V9Q2 7 3 7Z"/><circle cx="12" cy="13" r="3.8"/>',
 home:'<path d="M2 11L12 3L22 11M5 10V21H10V15H14V21H19V10"/>',
 time:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6V12L16 14"/>'
}
export const icon=name=>`<svg viewBox="0 0 24 24" class="ico ${name}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[name]}</svg>`
