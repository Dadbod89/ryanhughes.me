// Cut lettering, ink flecks, and a little current in the O.
function lettering() {
  const letters=[
    'M31 31L84 25L79 99L74 88L79 109L80 146L111 142L106 191L42 186L41 123L36 138Z',
    'M112 38L164 28L161 74L154 86L160 84L153 175L117 180L124 122L118 137Z',
    'M276 72L229 85Q231 60 219 64Q203 71 206 114Q207 144 223 141L232 116L218 117L221 95L274 91L267 172L242 179L237 165Q220 186 196 173Q166 160 167 111Q166 87 180 63L163 79Q181 15 225 18Q271 16 276 72Z',
    'M278 37L322 29L318 87L342 81L342 23L386 27L378 93L368 108L376 103L370 181L330 177L337 119L314 124L317 175L274 180L282 121L275 128Z',
    'M375 33L482 23L473 74L443 72L451 177L404 184L408 74L377 78L384 62L376 66Z',
    'M574 62L531 76Q535 49 521 55Q503 65 547 90Q587 117 567 155L570 140Q560 193 502 186Q464 181 462 138L505 121Q505 154 521 145Q533 132 500 113Q462 91 477 55L468 61Q480 23 524 18Q570 13 574 62Z',
    'M82 272Q81 182 160 181Q221 174 230 245L217 226Q238 275 211 327Q193 364 144 362Q86 354 84 294L93 308Z M124 264Q118 321 155 322Q186 322 190 265Q193 217 159 218Q128 216 124 264Z',
    'M226 184L286 190Q273 322 302 306Q320 309 319 254L313 196L371 189L363 237L354 250L361 249Q370 358 297 356Q229 363 233 277L227 296Z',
    'M356 185L516 189L511 245L465 236L465 319L459 311L462 366L400 355L410 237L368 244Z'
  ];
  let seed=776;
  function rand(){return (seed=seed*16807%2147483647)/2147483647}
  const glyphs=letters.map((d,i)=>`<path transform="translate(${[-2,-2,3,3,10,16,-6,0,14][i]} ${i<6?-5:6}) translate(${[75,140,221,334,423,520,150,299,431][i]} 0) scale(${i==1?.94:i===4?.85:.91} 1) translate(-${[75,140,221,334,423,520,150,299,431][i]} 0)" d="${d}" fill-rule="evenodd" fill="${i<6?'#faf3dc':'#ffdf27'}"/>`).join('');
  const mark=Array.from({length:620},()=>{let x=rand()*575,y=rand()*352+20,s=rand()**4*2.4+.27;return `<path opacity="${rand()*.55+.08}" d="M${x|0} ${y|0}l${s.toFixed(1)} -${(s*1.7).toFixed(2)}l-${(s*.1).toFixed(1)} ${(s*2).toFixed(1)}Z"/>`}).join('');
  return `<svg viewBox="-8 0 616 400" class="lettering" aria-label="Lights Out" role="img" stroke-linejoin="round" overflow="visible">
    <defs><g id="letter">${glyphs}</g><clipPath id="cutout">${glyphs.replaceAll('fill-rule','clip-rule')}</clipPath></defs>
    <g stroke="#090713" stroke-width="17"><use href="#letter" transform="translate(5 15)"/><use href="#letter"/></g>
    <use href="#letter" transform="translate(2 7)" style="filter:brightness(.65)"/>
    <use href="#letter"/><g fill="#181320" clip-path="url(#cutout)">${mark}</g>
    <g stroke="#0d0a15" stroke-width="6" fill="#ffdf27" stroke-linejoin="miter">
      <path d="M-5 210L56 227L39 241L76 273L8 247L26 234Z"/>
      <path d="M84 300L27 292L26 311Z M82 318L45 350L70 342Z M573 212L531 265L554 261L509 312L588 250L566 249L599 211Z M547 312L592 322L584 299Z"/>
    </g>
    <path fill="#0c0a16" d="M148 236L176 240L171 274L150 308L125 303L130 252Z"/>
    <path fill="#ffe530" d="M157 224L177 221L148 265L167 262L128 321L143 279L123 282Z"/>
    <path fill="none" d="M65 204Q47 203 29 193M498 315L531 294M496 336L517 339M87 352L78 369M549 217L538 237M269 371L332 366" stroke="#ffe25b" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

function backdrop() {
  const ridge = (x, y, w, h, n, c) => Array.from({length:n},(_,i)=>`<path d="M${x} ${y+h*i}h${w}l-3 8h-${w}Z" fill="${c}" stroke-width="3"/>`).join('');
  const cable = (d,w=10,shine='#282338')=>`<path d="${d}" stroke-width="${w+6}"/><path d="${d}" stroke="${shine}" stroke-width="${w*.23}" transform="translate(0 -${w*.26})"/>`;
  const insulator = (x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke-width="6"><path d="M-20 120L-14 10L14 8L23 120Z" fill="#211d33"/><path d="M-12 -4H12V21H-12Z" fill="#635578"/>${[15,38,61,84].map((y,i)=>`<path transform="translate(0 ${y}) scale(${1+i*.15} 1)" d="M-14 0L-29 12Q-23 23 29 14L14 0Z" fill="#39344f"/>`).join('')}</g>`;
  let lamp = (x,y,c='#ef4956')=>`<circle cx="${x}" cy="${y}" r="8" fill="${c}"/><circle fill="${c}" cx="${x}" cy="${y}" r="28" stroke="none" filter="url(#fog)" opacity=".58"/>`;
  return `<svg class="scenery" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#0c0a16" stroke-linejoin="round">
  <defs>
    <radialGradient id="wall" cx=".69" cy=".47" r=".69"><stop stop-color="#76699b"/><stop offset=".35" stop-color="#494368"/><stop offset=".73" stop-color="#242137"/><stop offset="1" stop-color="#151322"/></radialGradient>
    <radialGradient id="vignette" cx=".56" cy=".46" r=".68"><stop offset=".38" stop-color="#0a0813" stop-opacity="0"/><stop offset=".79" stop-color="#080711" stop-opacity=".36"/><stop offset="1" stop-color="#070610" stop-opacity=".94"/></radialGradient>
    <linearGradient id="shade"><stop stop-color="#080712" stop-opacity=".47"/><stop offset=".31" stop-color="#0f0c1b" stop-opacity=".81"/><stop offset=".63" stop-color="#1a1129" stop-opacity="0"/></linearGradient>
    <linearGradient id="deck" x2="0" y2="1"><stop stop-color="#3e3859"/><stop offset="1" stop-color="#141222"/></linearGradient>
    <filter id="fog" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="18"/></filter>
    <pattern id="scratch" width="73" height="45" patternUnits="userSpaceOnUse" patternTransform="rotate(-37)"><rect width="32" height="48" fill="#181328" stroke="none"/></pattern>
  </defs>
  <path stroke="none" fill="url(#wall)" d="M0 0H1600V1000H0Z"/>
  <g stroke-width="5" opacity=".42">
    <path d="M657 870L686 92L1346 80L1372 870M671 185L1361 159M705 758L728 181M1307 150L1333 770M703 752L1322 754M805 767L812 172M1226 174L1241 743"/>
    <path d="M688 100L1356 76L1361 130L688 159Z" fill="url(#scratch)" opacity=".58"/>
    <path fill="#151428" d="M545 0L1600 0V113L1370 121L1362 73L667 99L643 200L527 240ZM1327 162L1374 170V780L1363 672L1350 688L1336 504Z"/>
    <path d="M906 162L902 209L888 218L906 235L890 310M1232 357L1276 329L1268 294L1318 257M719 547L770 575L754 606L805 633L830 693"/>
    <path stroke-width="11" d="M1381 24V507Q1381 570 1347 570H1269V773M1357 0L1357 516Q1357 544 1331 544H1245V763M790 0V407Q790 455 742 455L715 456L715 745"/>
  </g>
  <path d="M0 771L1600 757V1000H0Z" stroke-width="8" fill="url(#deck)"/>
  <path stroke="#1b172e" stroke-width="4" d="M0 794L1600 778M0 836L1600 823M0 905L1600 893M1043 773L1054 1002M951 764L696 1000M1166 762L1381 995M862 771L390 988M1266 758L1600 913"/>
  <g stroke-width="6">
    <path d="M113 0L127 381Q121 444 188 444L491 447V826M67 0L81 391Q85 490 159 490L433 492V811" stroke-width="32" stroke="#17142a"/>
    <path d="M0 201L201 262L236 851L0 894Z" fill="#312c4c"/>
    <path d="M0 305L161 336L177 716L9 741" fill="#151429"/>
    ${ridge(-25,349,153,21,6,'#4b4562')}
    ${lamp(85,548)}${lamp(49,548,'#ffd963')}
    ${insulator(518,365,1.3)}${insulator(628,370,1)}
    <path d="M382 442L700 468L704 787L367 802Z" fill="#272239"/>
    ${ridge(584,559,85,20,8,'#494161')}
    <path fill="#1b192e" d="M1609 69L1475 99L1476 769L1612 831Z"/>
    <path d="M1541 74L1541 786M1519 83V769M1587 56V778" stroke-width="13"/>
    ${insulator(1397,355,1.01)}${insulator(1511,310,1.3)}${insulator(1621,265,1.5)}
    <path d="M1368 459L1611 395L1620 875L1357 809Z" fill="#201d31" stroke-width="10"/>
    <path d="M1404 480L1594 434L1596 830L1398 788Z" fill="#393452"/>
    <path d="M1422 512L1560 480V647L1422 653Z" fill="#1e1a30"/>
    ${ridge(1443,527,95,19,5,'#514969')}
    <path d="M1426 670L1578 678V789L1422 771Z" fill="#1d192c"/>
    ${lamp(1455,710)}${lamp(1501,714,'#ffcf53')}${lamp(1544,716)}
    <path d="M1447 749L1483 752M1502 755L1551 759" stroke="#5f5176" stroke-width="5"/>
    <path d="M750 758L843 757L807 793L689 797Z" fill="#27223e"/>
    <path d="M721 786H792L824 767H752Z" fill="#0e0d1c"/>
    <path d="M742 783L762 765M764 785L784 767M785 782L803 767" stroke="#46405d"/>
  </g>
  <g opacity=".63">
    ${cable('M1011 -32Q1146 275 1435 -69M1205 -56Q1390 406 1706 -16',11)}
    ${cable('M560 -40Q721 363 910 -23M622 -19Q685 217 849 8',9)}
    ${cable('M1047 -58C889 113 592 -16 577 236S591 328 593 419',8)}
    ${cable('M1674 194C1515 375 1532 -30 1398 358',10)}
    ${cable('M1505 308C1544 182 1483 191 1470 -20',14)}
  </g>
  <path fill="url(#shade)" d="M0 0H1600V1000H0Z"/>
  <g>
    ${cable('M-28 56C312 317 394 -39 580 -66M280 -39C499 302 565 -180 767 -54',21)}
    ${cable('M-43 134Q227 220 249 -48M-22 243C250 160 200 -56 323 -65',11)}
    ${cable('M-53 480C158 409 11 299 111 191Q154 133 131 -12',17)}
    ${cable('M-61 161C30 126 69 386 130 334Q156 313 160 246Q162 212 185 187',8)}
    ${cable('M25 -77Q587 228 721 -91M577 -34Q832 118 1085 -21',23)}
    ${cable('M1284 -79C1328 258 1541 198 1520 111Q1502 63 1418 141Q1326 290 1664 374',21)}
    ${cable('M1399 -25Q1466 120 1650 128M1223 -20Q1359 160 1602 11',13)}
    ${cable('M1663 303Q1443 394 1574 675Q1595 767 1512 817',32)}
    ${cable('M718 779C913 718 841 882 965 854Q1065 826 936 822C799 824 825 910 801 965',11)}
    ${cable('M-72 901C38 823 293 861 218 782S-22 775 32 863S464 874 450 1035',23)}
    ${cable('M-50 773C228 955 256 898 287 939S124 988 43 954',43)}
    ${cable('M1690 690C1416 644 1599 893 1264 869S1115 941 1296 934S1532 901 1634 961',22)}
    ${cable('M1661 842C1460 922 1508 777 1402 804Q1329 819 1374 889Q1517 1003 1214 1027',41)}
    ${cable('M-66 968C286 873 387 1062 648 970Q741 932 824 1004M1652 841C1490 909 1624 991 1246 978S826 932 790 1054',24)}
  </g>
  <path d="M-6 -6H1610V1010H-6Z" fill="url(#vignette)" stroke="none"/>
  </svg>`;
}
function sparks(){
  return `<svg class="arcs" viewBox="0 0 600 700" fill="#ffe62e" overflow="visible" stroke="#150e18" stroke-width="4" stroke-linejoin="round">
    <g class="sizzle">
      <path d="M-28 192L-66 154L-43 164L-73 118L-23 149L-44 147Z M428 56L453 6L453 26L484 -6L453 55L450 37Z M572 259L598 212L604 232L637 207L598 264L592 242Z"/>
      <path d="M84 466L105 501L82 499L103 549L59 493L80 494Z M483 549L464 596L492 585L472 634L519 562L487 573Z"/>
    </g>
    <g stroke="#ffec68" stroke-linecap="round" fill="none">
      <path d="M-26 213L-53 205M-36 236L-63 244M14 98L3 76M90 48L84 22M63 59L41 43M515 41L544 17M535 64L565 60M568 283L602 278M582 301L599 310M362 511L377 525L384 506L407 528M140 573L113 582M427 623L443 636"/>
    </g>
    <path d="M127 472L134 486L126 504L118 485Z M561 139L573 152L558 181L548 157Z M410 546L416 557L408 572L402 559Z M182 24L192 10L197 30L188 42Z"/>
  </svg>`;
}
