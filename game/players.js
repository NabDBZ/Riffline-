// Coordinates in the five illustration sheets. Each rig defines a hip seam,
// a neck socket, a plectrum and fretting hand (incl. glove size), a physical
// phrasing preset, and a separate contour that follows its collar or costume.
window.Players=(()=>{
'use strict'
const rigs=[
 [192,105,75,106,154,15,184,89,10,1,'M25 0H174V90L133 78L113 82L93 72L65 81L26 77Z'],
 [208,365,67,362,154,14,438,91,10,2,'M239 0H418V78L387 58L368 80L340 61L321 78L292 121L236 146Z'],
 [190,612,70,604,146,14,680,82,8,0,'M485 0H669V57L653 73L627 70L605 76L575 75L543 69L485 93Z'],
 [556,109,423,106,513,13,183,451,9,3,'M67 369H155L133 425L125 434L98 426L87 416L55 424Z'],
 [563,361,432,360,519,13,439,450,9,2,'M295 369H413L398 457L375 435L360 438L337 431L301 446Z'],
 [553,622,430,622,514,12,697,460,9,1,'M580 377H666L648 434L628 423L610 435L576 442Z'],
 [244,97,159,86,213,24,197,140,17,1,'M3 0H179L171 104L140 155L114 146L91 162L52 167L27 181L8 178Z'],
 [239,355,139,357,206,23,442,119,17,0,'M254 0H424V101L399 123L378 137L345 137L315 133L311 97L254 94Z'],
 [238,613,147,619,205,23,704,123,17,1,'M507 0H666V115L637 138L615 161L574 139L549 106L507 105Z'],
 [629,103,541,99,601,21,192,522,16,0,'M0 384H176L145 543L117 538L87 526L52 539L1 536Z'],
 [615,329,533,334,594,23,430,525,16,3,'M243 391H408L394 505L373 530L321 536L289 529L267 549L241 531Z'],
 [640,591,528,579,600,22,684,536,17,1,'M483 378H717L669 479L645 494L631 520L612 530L580 526L552 535L492 543Z'],
 [225,94,96,84,185,19,184,95,14,2,'M30 0H170L131 90L109 102L88 96L72 84L49 78L26 90Z'],
 [202,353,69,355,166,15,444,71,10,1,'M252 0H412L386 79L368 72L348 80L327 75L302 80L251 86Z'],
 [217,631,75,607,170,17,695,83,13,0,'M538 0H678L656 74L637 90L611 87L573 60L531 51Z'],
 [588,91,461,97,549,19,182,465,14,0,'M42 379H158L139 457L117 463L91 455L59 448L32 460Z'],
 [573,353,452,342,533,13,438,448,10,1,'M238 376H413L396 449L363 456L340 451L295 480L227 527Z'],
 [592,583,455,602,550,16,694,460,13,2,'M535 386H624L609 452L587 460L566 447L543 445Z'],
 [250,116,153,107,211,16,197,146,12,1,'M7 32H172L165 147L135 155L116 152L89 148L67 132L5 134Z'],
 [244,378,125,370,195,15,456,134,12,3,'M264 4H422L414 109L395 121L382 128L360 123L333 99L300 96L282 77L264 77Z'],
 [245,606,128,596,201,17,691,140,12,2,'M519 35H685L683 119L654 141L620 135L598 125L569 115L526 116Z'],
 [621,119,533,114,587,14,196,516,12,0,'M0 394H205L187 506L161 525L138 540L111 525L68 536L22 548L0 547Z'],
 [616,367,500,338,584,15,447,485,13,2,'M252 398H426L402 490L383 520L355 498L331 492L307 493L265 528L247 521Z'],
 [641,588,566,600,605,18,696,544,14,3,'M490 433H690L679 507L649 513L614 509L573 520L524 537L491 570Z'],
 [203,111,70,100,158,13,179,89,10,2,'M31 4H143L140 64L126 68L110 66L93 63L70 76L43 83Z'],
 [202,349,53,344,151,16,430,92,10,3,'M309 0H399L379 51L358 59L341 55L315 62Z'],
 [220,609,68,592,161,17,695,90,13,2,'M580 0H658L651 58L626 71L602 65L576 48Z'],
 [581,108,464,104,533,14,178,472,10,1,'M0 385H167L145 468L122 457L110 469L88 458L58 482L0 494Z'],
 [598,350,465,342,551,15,434,476,11,2,'M313 377H407L387 467L368 462L344 451L310 452Z'],
 [591,615,455,619,543,12,696,473,10,3,'M493 380H664L642 449L620 457L597 447L566 461L491 514Z']
]
// Hat brim, shoulder span and two sole pivots. Set these independently of
// the image's bounding box: the kneeling poses have asymmetric feet.
const wardrobe=[
 [111,29,87,93,44,351,41,191,348,48],[373,25,87,103,289,353,43,447,351,51],[618,30,79,77,552,347,52,710,349,52],
 [111,399,76,76,45,735,42,174,732,65],[358,393,77,81,283,732,50,449,729,58],[628,399,79,93,565,735,39,700,733,52],
 [110,57,120,118,43,339,78,173,335,83],[354,52,101,88,291,341,62,426,335,73],[608,48,97,96,554,344,72,676,337,78],
 [95,449,101,83,53,746,61,158,719,66],[341,427,104,113,270,746,75,425,740,93],[591,459,117,98,548,748,88,674,744,100],
 [94,33,88,103,30,358,49,196,356,69],[347,30,75,83,278,361,46,451,359,58],[630,31,89,121,536,363,71,705,359,72],
 [101,412,93,101,31,740,56,199,741,67],[356,411,83,87,292,745,45,447,745,55],[580,421,79,105,525,744,55,716,742,59],
 [115,95,94,101,44,349,66,206,348,72],[383,62,90,95,296,347,65,447,347,97],[619,82,96,97,544,347,60,705,347,85],
 [122,466,104,97,43,735,56,190,732,66],[365,446,94,103,293,732,60,454,729,64],[588,487,116,121,543,730,67,698,729,72],
 [111,29,87,88,41,359,52,190,357,67],[354,20,82,95,282,366,41,402,357,63],[618,31,88,128,529,359,54,696,355,75],
 [109,425,81,88,33,745,42,192,744,51],[357,413,84,104,270,747,60,439,744,75],[618,417,80,95,529,747,44,708,742,60]
]
// Cut where the painted trousers meet the shoe, not at a fixed percentage
// of figure height. Ranges are [left edge, right edge, cuff height] for each
// boot. The spare pixels at the sides include laces and cast shadows.
const ankles=[
 [20,72,316,157,224,315],[262,318,324,412,474,325],[520,590,314,677,747,314],
 [27,82,709,134,213,705],[247,307,696,402,490,692],[539,585,714,665,733,710],
 [4,74,307,128,227,305],[254,323,304,383,469,306],[510,578,311,623,720,308],
 null,[229,315,665,363,481,666],[499,602,670,613,729,671],
 [0,56,331,156,236,324],[249,307,338,415,484,337],[492,584,338,643,752,331],
 [0,67,706,161,239,705],[268,312,716,410,481,711],[489,539,721,680,752,708],
 [7,78,316,163,247,316],[259,329,307,391,502,309],[507,581,311,654,752,311],
 [13,80,706,142,233,702],[254,322,702,411,494,698],[499,573,697,653,741,697],
 [11,76,335,147,225,331],[256,306,339,363,442,321],[494,559,317,648,741,315],
 [4,61,722,158,220,714],[232,307,710,395,480,708],[504,567,717,672,751,710]
]
// Shin centres above the cuffs. The foot can point outwards while the
// calf is still vertical (especially the crossed legs and flared trousers).
const shins=[
 [46,185],[301,441],[553,705],[55,160],[289,438],[569,690],
 [52,161],[301,413],[562,661],[72,142],[291,408],[556,646],
 [33,189],[277,452],[543,681],[30,196],[303,430],[520,709],
 [56,188],[301,441],[552,697],[56,187],[299,451],[545,675],
 [41,193],[289,384],[535,685],[35,188],[279,434],[537,700]
]
// A few neighbouring drawings extend across the rectangular atlas cells.
// Only trim the intruding corner, so hair, tails and headstocks stay intact.
const debris={
 9:[[234,718,8,22]],10:[[234,450,9,27]],11:[[484,450,6,15]],
 16:[[485,526,10,25]],19:[[492,257,17,42]],
 21:[[245,633,10,41],[247,588,6,19]],22:[[245,455,8,14]]
}
// Non-uniform leg silhouettes need distinct shoe width and cuff diameter.
// Entries are left/right shoe widths then left/right stocking diameters.
const footwear={
 0:[58,64,24,25],1:[57,61,20,22],2:[57,58,22,22],
 3:[55,68,22,24],4:[62,63,26,27],5:[54,58,18,19],
 9:[66,72,21,24],10:[75,92,21,22],11:[84,91,23,24],
 12:[53,71,21,27],13:[52,59,20,23],14:[75,77,32,34],
 15:[61,71,27,32],16:[59,64,19,23],17:[66,69,22,23],
 24:[58,69,28,32],25:[58,65,24,30],26:[60,70,24,30],
 27:[52,56,19,20],28:[65,75,27,32],29:[54,61,18,23]
}
// Hat height correction for faces looking up. Values are offsets from
// wardrobe, applied prior to computing the upper frame margin.
const forehead={1:2,3:-3,5:-8,12:-4,13:-8,14:-5,15:-8,17:-10,19:-3,22:-9,26:-11,27:-4}
const names=['anime','toon','comic','pixel','manga']
const {sin,cos,PI}=Math,tau=PI*2
// The old pegheads extend past the glove on the upper-right of the frame.
// Each is separated from its sleeve along its own instrument axis.
const sockets=[
 [229,43,12],[489,34,14],[728,34,11],[232,391,15],[484,399,12],[747,405,14],
 [236,82,23],[477,54,22],[740,54,22],[224,457,21],[484,446,20],[740,491,36],
 [237,39,14],[495,22,11],[741,33,16],[235,406,15],[483,409,13],[734,400,20],
 [243,91,19],[499,70,14],[744,76,10],[247,459,13],[483,426,24],[747,476,15],
 [228,39,12],[475,42,13],[739,41,12],[224,421,10],[483,418,10],[743,425,12]
]
// Wide and double headstocks, and the outer tines on the painted V bodies,
// need independent silhouettes. A single cone would also remove forearms.
const tails={
  2:'M684 65L675 37L709 14L751 9L747 98L697 84Z',
  6:'M194 107L190 74L218 65L248 89L245 129L214 134Z',
  7:'M436 96L433 64L455 37L488 57L487 102L461 103Z',
  8:'M703 94L703 60L724 39L752 57L752 100L720 104Z',
  9:'M188 492L183 443L240 436L240 490L203 507Z',
  10:'M430 497L424 451L467 432L487 437L487 488L451 509Z',
  11:'M623 550L677 487L691 444L711 431L751 430L752 531L704 546L708 530L694 511L676 510L662 531L636 567Z',
  12:'M191 75L177 60L199 36L241 34L229 66L207 79Z',
  13:'M441 56L441 30L494 11L496 37L458 69Z',
  18:'M196 129L190 80L225 65L250 87L250 130L218 142Z',
  19:'M454 113L444 90L454 64L495 52L504 67L505 102L471 123Z',
  20:'M689 117L690 85L743 66L752 66L751 113L708 134Z',
  21:'M201 498L201 468L245 443L254 465L241 495L218 505Z',
  22:'M442 468L418 453L439 410L497 423L497 481L461 481Z',
  23:'M687 522L692 483L751 458L752 505L710 546Z',
  24:'M184 74L173 51L191 32L233 28L232 67L196 82Z',
  26:'M698 80L691 34L750 24L746 69L716 81Z'
}
// Replace the part of the old instrument that was painted over the outfit.
// Entry = fabric, hidden area, optional cuts on the *outside* silhouette.
// Cuts only remove a protruding point or a second neck, never a forearm.
const underlay={
  0:['#433e79','M73 181L82 143L114 121L145 108L163 151L127 170L120 205L87 205Z'],
  1:['#461827','M271 249L335 166L371 154L350 198Z'],
  2:['#4385ac','M554 173Q556 146 601 137L635 127L650 147L635 175Q621 207 584 198Q558 193 554 173Z'],
  3:['#bec7ef','M24 542L83 504L132 526L86 589L79 547Z'],
  4:['#361830','M312 539L349 509L419 503L360 561L313 591Z'],
  5:['#342139','M536 537L601 517L655 509L603 599L611 556Z'],
  6:['#844327','M22 210L59 170L91 162L127 139L156 148L153 189L171 212L159 231L110 281L43 264Z','M63 263L154 235L127 274L85 290Z'],
  7:['#2c2021','M310 221L363 165L391 154L433 181L428 213L401 241L388 276L350 273L311 243Z','M361 258L409 245L393 279L366 279Z'],
  8:['#152043','M562 221L622 175L651 155L692 199L642 253L647 274L601 274Z'],
  9:['#4a2c6b','M16 656L89 592L146 557L181 616L127 636L98 705L78 651Z','M12 662L75 649L58 625Z'],
  10:['#b46a20','M286 587L341 560L374 533L405 537L394 574L429 575L382 625L363 671L309 668Z','M327 661L374 650L355 687L320 685Z'],
  11:['#941f23','M536 606L578 559L626 548L646 563L668 550L673 576L642 624L615 666L552 645Z','M693 488L744 467L749 527L702 538L694 526L734 501Z'],
  12:['#193952','M25 275L54 196L105 167L152 161L126 230L86 259Z','M19 287L87 254L36 272Z'],
  13:['#471244','M297 205L341 166L363 129L427 148L390 180L343 242L340 202Z','M286 210L300 172L323 172L299 215ZM339 234L366 204L354 251L339 265Z'],
  14:['#2d4126','M547 226L603 169L643 145L673 155L633 220L593 248Z'],
  15:['#302233','M53 565L96 514L139 491L168 549L116 629L83 629Z'],
  16:['#38202b','M289 531L323 501L386 466L407 502L362 571L331 586Z'],
  17:['#25192d','M533 568L600 534L649 497L680 550L619 631L583 585L523 612Z','M657 530L721 524L730 566L682 558ZM596 603L627 590L629 633L611 634Z'],
  18:['#173078','M57 215L108 165L147 159L165 216L119 264L72 274Z'],
  19:['#3b255b','M302 216L338 178L399 175L437 208L359 272L342 222Z','M348 251L362 234L384 244L359 275Z'],
  20:['#271f3e','M523 232L584 179L656 174L601 287L569 232Z','M499 227L557 206L552 239L507 244Z'],
  21:['#401f5c','M13 638L100 582L137 561L97 699L88 630Z'],
  22:['#481c34','M303 587L337 550L394 567L364 641Z'],
  23:['#814921','M550 604L606 572L628 540L664 524L658 563L682 607L635 656L574 659Z','M563 652L658 641L633 681L575 686Z'],
  24:['#242424','M53 166L111 128L158 163L83 234L87 184L50 206Z','M8 168L59 146L47 184L13 187ZM31 206L62 176L53 207Z'],
  25:['#494949','M306 163L353 130L394 141L384 183L345 215L317 204Z'],
  26:['#292929','M554 175L596 124L648 129L634 185L591 223L555 210Z'],
  27:['#dedede','M43 557L123 494L159 540L92 610L90 565Z'],
  28:['#272727','M272 587L363 521L379 558L315 666L315 590Z','M236 574L296 558L274 591L236 596ZM312 629L341 613L322 664L309 670Z'],
  29:['#dedede','M547 571L613 530L659 511L643 577L599 633L601 577Z','M535 568L580 547L567 576L536 579Z']
}
// Skeleton extension. The sheet is measured in 752 × 752 units throughout.
// Each forearm starts at an elbow (x,y,half-width) and ends at its wrist
// in rigs[]. A note supplies a NEW wrist target, never a detached hand.
// To fit another pose, move the elbow before increasing the wrist travel.
const elbows=[
 [47,145,17,177,127,12],[309,121,15,425,130,11],[570,126,12,686,110,9],
 [56,492,14,173,483,11],[301,497,15,421,489,10],[578,496,12,680,488,10],
 [24,198,10,194,180,10],[293,189,14,433,169,14],[563,199,15,691,176,14],
 [62,581,11,178,555,10],[269,572,10,428,562,10],[525,570,10,675,585,10],
 [32,159,14,162,148,13],[306,136,10,425,130,10],[561,152,18,697,124,14],
 [35,526,18,178,514,15],[284,511,11,414,502,10],[544,521,16,677,506,13],
 [64,194,13,187,176,10],[309,167,16,450,161,12],[544,183,14,685,173,14],
 [72,582,12,191,553,12],[298,561,13,445,536,12],[556,587,12,673,580,11],
 [68,127,9,170,129,11],[306,133,12,417,132,11],[539,134,18,676,132,16],
 [69,510,10,175,510,9],[294,521,15,417,513,14],[567,514,10,682,501,9]
]
// Local mouth centre, half width/height, inclination, response. 'jaw' and
// 'smile' deform the painted mouth itself. Missing entries have a covered
// or nonhuman face: a mask, flower, visor or closed helmet stays intact.
const faces=[
 [110,61,5,2,.4,'lip'],null,[621,60,4,2,.24,'lip'],
 [114,418,4,1.3,.31,'lip'],[357,416,5,1.7,-.25,'lip'],[630,418,4,1.4,.2,'lip'],
 [109,126,23,11,-.04,'smile'],[367,106,19,12,-.2,'smile'],[619,120,19,11,.24,'smile'],
 [117,516,12,14,-.23,'jaw'],[347,504,18,13,-.12,'screen'],[604,513,11,11,.02,'jaw'],
 [108,69,22,15,.47,'jaw'],[361,45,6,4,-.32,'jaw'],null,
 null,null,[593,431,7,6,-.15,'jaw'],
 [132,135,18,10,.07,'jaw'],[380,108,5,5,.24,'jaw'],[628,108,25,17,.2,'jaw'],
 null,[386,479,10,9,0,'jaw'],[594,533,68,33,-.17,'jaw'],
 [108,53,4,4,-.43,'jaw'],[357,40,4,1,.18,'lip'],[629,48,10,10,.29,'jaw'],
 [108,457,3,2,0,'lip'],[365,427,20,20,.17,'speaker'],null
]
// Swap the original hat at its actual brim. Each silhouette is cropped
// inside the head joint. A coloured scalp restores the area hidden by
// the old brim, so the narrower crowns can be worn without a second hat.
// [new x, new y, width, inclination, scalp ink, old hat, optional scalp]
const millinery={
 6:[106,58,124,-.09,'#9d4f20','M0 0H174V42H76L44 53H0Z'],
 7:[350,56,109,-.26,'#a2cb3a','M250 0H424V39L372 42L321 63L299 91L251 104Z','M307 73Q304 18 367 31L382 53Q348 39 307 73Z'],
 8:[606,73,107,-.2,'#338fc6','M488 0H678V62L639 65L603 65L559 84L551 109L489 121Z','M557 90Q540 20 619 45L644 72Q606 55 557 90Z'],
 9:[99,467,122,-.22,'#ffdfb4','M0 382H177V507L145 501L144 479L126 458Q95 455 78 480L56 515L39 521L0 536Z','M53 524Q34 433 103 444Q138 435 145 499L120 505L75 511Q70 527 53 524Z'],
 11:[592,473,112,-.15,'#ffdeb5','M480 375H690L680 475L649 495L630 504L632 488L619 470L583 472L558 503L556 529L480 547Z','M569 529Q535 464 599 456Q643 455 630 507L590 501L583 514Z'],
 12:[98,37,89,.14,'#3582b5','M11 0H173V39L99 34L68 52L16 67Z'],
 16:[351,411,90,-.11,'#ffc978','M228 373H420V431L372 431L363 410L344 410L311 432L277 429L232 455Z','M305 433Q302 387 355 394L366 415L337 431Z'],
 18:[116,101,102,.12,'#8bae1c','M2 0H182V115L152 107L135 112L97 98L81 115L39 130L2 144Z','M74 119Q66 64 126 71Q161 75 157 116L126 112L112 106Z'],
 20:[608,81,99,-.05,'#1aa898','M500 0H680V71L640 72L616 69L574 92L559 117L519 116Z','M565 104Q540 43 617 59L645 76L599 92Z'],
 21:[116,490,115,-.2,'#23103f','M0 389H206L191 507L156 518L151 480L90 506L58 527L19 535H0Z','M63 526Q37 473 106 461Q164 437 171 503L139 531Z']
}
// Masks of instruments that sit in front of open jackets. These are
// also exclusion masks for the dyed garment, along with both hands.
const originalAxe=[
 'M75 177L86 134L117 129L199 67L204 81L149 138L163 154L130 169L114 202L87 197Z',
 'M265 243L334 160L339 136L364 130L452 58L458 78L392 142L411 147L370 172Z',
 'M549 174L572 143L601 132L695 58L700 74L647 133L655 146L634 157L628 188L591 204L563 195Z',
 'M11 544L78 507L114 490L198 422L199 445L142 505L153 510L110 538L78 588L78 543Z',
 'M305 585L339 504L368 499L455 421L460 438L408 502L422 501L389 526L383 566L365 539Z',
 'M538 536L604 508L623 478L646 488L712 436L719 449L664 506L679 516L637 537L614 597L608 548Z',
 'M27 203L54 172L87 164L135 146L211 103L217 123L159 177L167 221L123 275L66 273L30 248Z',
 'M310 209L335 171L376 151L403 162L456 86L469 101L428 175L430 212L388 274L339 262Z',
 'M568 206L590 178L646 159L721 91L734 101L679 163L692 201L657 220L640 270L599 271Z',
 'M17 659L93 591L141 558L206 487L213 499L157 587L176 611L122 627L94 701L76 646Z',
 'M291 608L306 586L359 572L445 500L450 515L394 573L423 582L382 614L362 655L322 664L295 638Z',
 'M531 618L557 578L613 548L696 499L706 541L639 600L650 623L606 663L557 644Z',
 'M25 275L56 194L102 168L112 138L132 145L197 79L207 90L152 146L136 215Z',
 'M293 212L353 133L376 127L453 42L462 58L391 147L423 146L344 251L355 181L326 222L340 178Z',
 'M546 230L572 180L619 148L632 117L645 128L699 62L708 81L652 151L679 159L653 172L626 223L580 253L597 214Z',
 'M57 566L69 535L113 493L137 502L199 436L201 457L149 521L168 536L127 576L100 627L68 616Z',
 'M289 534L326 501L355 481L379 480L454 420L458 441L399 498L397 525L365 541L350 573L307 579Z',
 'M518 622L566 540L609 504L643 506L711 433L717 447L661 521L727 548L659 543L617 636L588 587Z',
 'M61 224L76 194L110 165L146 163L209 122L216 136L166 190L169 212L139 232L113 264L75 272Z',
 'M302 215L360 167L390 183L470 109L477 119L434 182L456 202L393 222L353 270L342 222Z',
 'M508 230L591 179L621 150L653 171L706 120L716 129L655 203L604 291L567 236Z',
 'M17 636L94 580L131 569L209 494L217 499L151 574L165 589L117 614L94 696L87 628Z',
 'M305 585L355 540L373 555L459 466L474 474L399 567L410 593L356 637Z',
 'M555 607L582 567L655 548L709 524L715 537L667 585L688 607L653 652L615 672L566 646Z',
 'M11 176L82 144L119 125L137 132L187 68L196 82L143 145L164 159L119 168L86 230L83 182L40 204L62 173Z',
 'M307 154L330 128L363 97L381 112L453 61L456 77L392 129L395 150L352 211L324 205Z',
 'M546 181L570 133L617 114L649 125L705 72L714 84L652 139L673 150L626 171L606 215L569 212Z',
 'M39 558L107 512L130 485L145 501L184 456L197 464L155 521L162 547L128 555L89 613L84 568Z',
 'M240 586L324 540L372 498L390 511L447 450L454 465L400 528L417 550L357 561L315 660L309 586Z',
 'M536 570L607 520L652 506L705 451L715 466L660 525L669 558L621 576L597 630L596 574Z'
]
// Folds that extend beyond the replacement jacket. Only the original
// fabric is dyed. Wings, capes, tails, tentacles and collars stay separate.
// Keep only anatomical panels and trouser legs when changing jackets.
// Coordinates are in the same 752-unit pattern as the face and glove rigs.
// Closed coats hide the original trousers: fit a new pair to the two shins.
const panels=[
 'M86 178L167 160L210 247L221 297V368H20V278L62 243Z',
 '',
 'M645 167L668 162L691 235L742 316V359H684L682 256Z M598 176L619 184L604 236L577 277L588 365H517L537 294Z M489 60L563 20L574 46L517 207L487 225Z M625 26L655 49L655 57L726 135L753 197L732 240L714 157L643 62Z',
 'M15 748L39 677L58 652L78 656L67 705L80 748Z M137 655L165 651L178 689L211 727L213 751H131Z',
 'M328 546L392 525L427 553L494 684V751H247V654Z',
 'M490 370H581L584 425L567 490L552 568L505 632L489 672Z M660 370H749L691 440L722 490L749 404V652L702 545L669 487L657 450Z',
 'M58 257L133 243L182 238L234 375H0V287Z',
 'M263 94L311 92L314 150L260 173Z M244 375L275 301L321 296L325 364Z M391 375L390 287L437 301L474 354L471 375Z',
 'M489 98L547 78L582 145L555 171L577 219L632 241L692 186L725 167L751 158V371H496Z M638 129L663 73L700 74L660 144Z',
 'M0 687L62 664L98 673L139 626L154 632L202 676L189 751H0Z',
 'M243 751V680L308 663L343 687L405 651L446 680L487 718V751Z',
 'M491 751L499 691L553 662L582 677L609 711L653 661L706 677L749 729V751Z',
 'M16 258L80 218L128 189L181 197L246 333V373H0Z',
 'M337 169L392 157L496 341V374H236V318Z M246 0H330L352 34L315 102L280 199L241 180Z',
 'M497 206L567 172L615 215L654 182L750 258V378H491Z M493 0H619V63L563 121L494 151Z',
 'M31 625L70 578L125 575L168 570L243 710V752H0V653Z',
 'M264 751L292 711L298 691L327 680L301 745Z M416 672L452 676L460 719L492 746H412Z',
 'M492 751V656L565 597L628 584L648 574L752 702V751Z',
 'M5 318L48 287L67 291L72 316L68 358L1 366Z M163 299L189 299L232 342L248 371H151L169 314Z',
 'M248 369L272 254L326 226L343 241L399 224L443 232L497 289V371Z M249 0H349L343 81L297 90L292 175L248 220Z',
 'M490 241L565 226L669 227L731 265L750 367H490Z',
 'M0 751L22 708L56 701L80 704L74 751Z M150 702L179 693L242 727V751Z',
 'M249 752V636L280 616L302 610L313 621L288 650L291 666L326 673L327 685L397 690L441 684L495 714V751Z',
 'M490 385H702L678 516L632 558L600 565L573 570L506 584Z M503 751L516 675L542 659L577 664L582 690L576 748Z M663 658L699 659L750 701V751H655Z',
 'M15 268L73 176L123 160L182 185L234 344V375H0Z',
 'M261 375L282 317L306 318L304 353L289 375Z M368 317L403 320L442 354L437 375H373Z',
 'M486 132L528 155L557 178L608 207L663 195L725 218L750 369H488Z',
 'M1 751L20 678L53 680L40 728L57 751Z M164 681L189 680L222 749H161Z',
 'M235 750L250 626L301 592L368 560L427 579L485 748Z',
 'M493 749L512 709L538 703L555 715L553 751Z M679 704L702 691L751 731V751H668Z',
]
const hiddenLegs=new Set([1,3,5,7,10,11,16,17,18,19,21,22,23,25,27,29])
// Keep the original tuner silhouette when no shop guitar has been selected.
const tuners=[
 'M177 76L199 38L234 33L234 60L193 93Z','M426 79L462 35L495 25L493 57L443 98Z',tails[2],
 'M179 433L207 398L243 386L225 431L189 457Z','M430 441L468 396L493 394L482 424L445 462Z','M689 451L695 420L750 392L751 418L704 466Z',
 tails[6],tails[7],tails[8],tails[9],tails[10],'M663 503L689 459L735 436L751 464L706 501L695 516Z',
 'M175 88L194 61L225 33L245 39L225 64L199 72L190 95Z',tails[13],'M684 72L707 31L746 22L748 63L707 91Z','M179 450L194 410L230 397L239 415L192 464Z',
 'M426 438L461 401L491 401L489 431L444 459Z','M680 451L705 396L743 389L731 434L701 474Z',
 tails[18],tails[19],tails[20],tails[21],tails[22],tails[23],tails[24],
 'M422 78L442 26L478 24L486 49L440 97Z',tails[26],'M170 463L195 422L231 415L212 451L187 479Z',
 'M421 472L453 420L482 411L482 436L441 482Z','M689 461L708 425L750 417L750 441L703 481Z'
]

const dyes=['','#ffc233','#19dfca','#242338','#b45a2b','#72b6ff','#b51c39','#52525c','#15151a','#704de0','#bc1c26']
const braid=['','#a91541','#6326d0','#faf3df','#ffcb74','#e8fcff','#c2d8f3','#f4f3ed','#fffef9','#7dfaff','#171522']
const nodWeight=[.87,.68,.62,.94,.92,.88,.16,.86,.93,.93,.09,.87,.96,.60,.52,.97,.76,.97,.96,.88,.93,.95,.98,.11,.98,.91,.79,.91,.97,.77]
const paintedCuffs=[.90,.83,.91,.85,.87,.89,.8,.87,.92,.94,.90,.95,.89,.91,.81,.87,.82,.8,.88,.91,.97,.87,.92,.93,.82,.86,.99,.91,.87,.89]
// Larger inked gloves have individually traced silhouettes. An ellipse
// would carry a piece of the *old* instrument through every strum.
const cartoonGloves=[
 ['M54 211Q56 191 73 196L96 190Q103 188 104 199Q118 207 111 216L102 229Q95 242 79 230L65 227Q52 228 54 211Z','M182 125Q182 114 195 115Q220 117 214 149Q220 165 204 168Q184 170 188 151L193 143Q175 142 182 125Z'],
 ['M327 201Q330 186 346 191L365 185L374 187L375 192Q392 197 376 219Q371 233 351 222L337 218Q324 218 327 201Z','M426 104Q442 85 456 105Q464 115 458 137Q462 151 446 151Q433 151 434 139L437 132L423 127Q417 117 426 104Z'],
 ['M590 206Q591 188 605 190L630 185L634 190Q649 196 641 213L635 224Q632 234 615 224L598 220Q587 219 590 206Z','M689 105Q703 90 717 109Q727 124 719 145Q727 161 709 162Q692 162 695 148L698 137Q680 134 684 123Z'],
 ['M65 597Q68 577 84 583L111 576L116 581Q131 587 121 606Q115 627 100 620L82 614Q61 616 65 597Z','M176 501Q191 490 203 504Q212 515 206 537Q210 551 196 553Q178 553 182 533L173 522Q169 513 176 501Z'],
 ['M297 586Q303 574 315 576L340 571L347 575Q368 583 353 605Q347 620 333 613L313 607Q292 610 297 586Z','M412 508Q431 490 443 508Q450 516 446 531Q455 548 436 549Q422 548 424 534L414 529Q406 522 412 508Z'],
 ['M541 589Q544 568 562 574L571 581L594 575L597 579Q610 586 603 595Q611 608 598 614Q587 630 575 612L555 604Q540 605 541 589Z','M665 515Q679 502 695 514L702 535Q711 554 699 560Q680 565 680 549L675 538Q655 536 665 515Z']
]
// Continue motifs that used to disappear behind opaque instrument bodies.
// On a cut-away guitar the spaces between the points reveal these details.
const repairs={
 0:[['#1e3175','M64 138H165V206H68Z'],['#6973bd','M64 195L111 155L90 212H71L86 181ZM138 141L157 183L141 160Z']],
 2:[['#73c6cc','M536 126H655V212H548Z'],['#c8ffed','M555 170L635 135L571 174L605 185L582 185Z'],['#45829b','M592 201L635 159L624 192L650 196L580 210Z']],
 6:[['#9a542c','M10 139H169V241H10Z'],['#3f211c','M25 186L154 174L161 234L25 251Z'],['#d28a43','M19 229L174 212V222L20 243Z']],
 7:[['#241d27','M290 155H451V278H293Z'],['#b83340','M300 226L393 211L387 226L328 242Z']],
 8:[['#14274b','M560 138H697V283H554Z'],['#ebba59','M563 245L676 206L665 217L575 248Z']],
 9:[['#442266','M23 546H183V685H22Z'],['#f8ba4a','M23 651L122 633L99 678L102 640Z']],
 10:[['#f5b53c','M280 502H433V676H280Z'],['#ba6026','M306 549H419L427 557H312Z'],['#251420','M304 571L405 559L388 629L319 638Z'],['#e25635','M288 649L381 629L371 639L301 658Z']],
 11:[['#a51c2f','M518 570L664 535L657 633L594 667L524 630Z'],['#eb5235','M545 591L575 554L555 623L608 654L553 638Z']],
 15:[['#baa891','M46 516H162V631H45Z'],['#f9e6c2','M67 535L129 610L66 568L100 615L57 596Z']],
 17:[['#261726','M500 488H706V625H500Z'],['#c32971','M548 568L581 536L560 581L601 579L554 616ZM627 566L688 516L644 590Z']],
 18:[['#183b9f','M48 158H185V274H50Z'],['#f7af26','M68 239L135 257L154 218L141 266L70 246Z']],
 19:[['#683e85','M300 149L435 151L389 238L335 236Z'],['#190e32','M299 196L392 211L378 227L312 212Z']],
 20:[['#eb6c1a','M545 130H677V230H544Z'],['#211a39','M512 217L660 208L617 289L543 264Z'],['#694979','M562 217L595 281L570 260Z']],
 21:[['#4b257d','M20 584H159V684H11Z'],['#f7b839','M35 660L118 602L82 673L87 640Z']],
 23:[['#380d23','M550 507H670V575H560Z'],['#e89029','M545 572L683 553L684 568L545 588Z'],['#743b19','M546 589L673 562L687 659L559 658Z'],['#f4a135','M549 633L686 615L687 629L567 649Z']]
}
const sheets=[]
let source=null,frame=0,stamp=-999,note={},expected=2,hand=2
const palette=['#ffd470','#70faff','#d6afff','#ff7867','#5effbb','#f8f6e8']
const hue=[23,358,185,218,332,355,30,75,208,266,37,7,204,305,84,325,1,328,42,320,26,273,4,34]
function look(i,custom){
 const color=custom.tint??0,line=custom.body??0
 const ink=['','drop-shadow(2px 0 #fdf8e6) drop-shadow(-2px 0 #fdf8e6) drop-shadow(0 2px #fdf8e6) drop-shadow(0 -2px #fdf8e6)','drop-shadow(4px 1px #ff2764) drop-shadow(-4px -1px #25cdff)','sepia(.77) contrast(1.14) saturate(1.55)','contrast(1.15) drop-shadow(0 0 7px #5ab7ff)'][line]
 if(i>=24&&i<30){
  const paper=['',' sepia(.75) hue-rotate(168deg)',' sepia(.68) hue-rotate(234deg)',' sepia(.66)',' sepia(.64) hue-rotate(78deg)',' invert(1)'][color]
  return 'grayscale(1) contrast(1.1)'+paper+' '+ink
 }
 const tone=color===5?'grayscale(1) contrast(1.14)':color?'hue-rotate('+([0,188,275,2,150][color]-(hue[i]??(i===32?170:10)))+'deg) saturate(1.21)':''
 return (tone+' '+ink).trim()||'none'
}
function compose(v,style,art,rect){
 const mode=v.three
 const attr=' data-player="'+v.i+'" data-pose="'+style.pose+'" data-fx="'+style.fx+'" data-tint="'+style.tint+'" data-body="'+style.body+'" data-axe="'+style.axe+'" data-hat="'+style.hat+'" data-shoes="'+style.shoes+'" data-jacket="'+style.jacket+'"'
 return '<div class="player41" '+attr+'><canvas class="detail41 back41"></canvas>'+
 (mode?art.replace('data-model41',attr+' data-model41'):'<div class="fallback41">'+art+'</div><canvas class="person41" data-box="'+rect.join(',')+'" style="filter:'+look(v.i-12,style)+'"></canvas>')+
 '<canvas class="detail41 front41"></canvas></div>'
}
function rigPlayer(view,idx,pixel){
 const r=rigs[idx],box=view.dataset.box.split(',').map(Number)
 const [left,top,w,h]=box.map(n=>n*752/1254)
 const [hip,nx,ny,rx,ry,rw,lx,ly,lw,signature,head]=r
 const joint=new Path2D(head),q=Math.floor(idx/6)
 if(!sheets[q]){const img=new Image();img.src='atlas/'+names[q]+'.png';sheets[q]=img}
 const torso=new Path2D();torso.rect(left-18,top-28,w+36,h+52);torso.addPath(joint)
 const src=sheets[q],c=view.getContext('2d')
 const width=view.width,height=view.height
 const gear=view.closest('.player41,.static421').dataset
 const cap=+gear.hat&&millinery[idx],jacket=+gear.jacket
 const dyeData=jacket>10?window.Jackets42?.items[jacket-11]:null
 const cloth=q===4?'#505057':dyes[jacket]||dyeData?.base||'#251e30'
 const trim=q===4?'#fff':braid[jacket]||dyeData?.trim||'#f3d05a'
 const [,,,jw,sx,sy,sw,tx,ty,tw]=wardrobe[idx]
 const [hx,brim,hw]=cap||wardrobe[idx]
 const hy=brim+(forehead[idx]||0)+(+gear.hat===23?4:0)
 // Each hand-painted silhouette supplies its own shoulder span, head
 // position, heel contacts and waistline. Keep length independent of width.
 const proportions=[
  [1.08,.95,.04,.84], [.98,1.04,.16,.91], [.98,.98,.03,.89], [1.02,.96,.09,.93], [.96,.99,-.11,.86], [.93,1.04,.12,.91],
  [1.01,.93,-.11,.76],[.95,.97,-.09,.77],[1,.91,.15,.85],[1.01,.88,-.19,.92],[1.12,1,.10,.91],[.98,.90,-.11,.72],
  [1.04,.95,.15,.96],[1,1,-.19,.9],[.97,1,.06,.94],[1,.9,.12,.94],[1.03,.93,-.1,.89],[.97,.91,.13,.98],
  [1,1,.09,.85],[.99,1.02,.05,.95],[1.04,.93,.09,.85],[1.02,.97,-.17,.93],[1,.95,.15,.93],[1.05,.95,-.09,.83],
  [1.03,.94,-.07,.86],[.96,.97,.05,.88],[1.04,.94,.18,.96],[1.02,.97,.10,.87],[1.04,.97,.13,.96],[1,.94,.10,.93]
 ][idx]
 const [hatWidth,hatHeight,brimAngle,bootHeight]=proportions
 const extra=+gear.hat?Math.max(0,top+hw*.90-hy):0
 // The widest stage poses put the tuners beyond the old sticker frame.
 const room=+gear.axe&&!+gear.hat?(idx===6?.95:idx===22?.915:1):1
 const k=Math.min(width*.90/w,height*.92/(h+extra))*room
 const shaft=tails[idx]?new Path2D(tails[idx]):null
 const inlay=customUnderlay(idx)
 function customUnderlay(i){
  const row=underlay[i]
  if(!+gear.axe||!row)return null
  const span=Math.hypot(lx-rx,ly-ry)*.5
  return [row[0],new Path2D(row[1]),row[2]?new Path2D(row[2]):null,span,
   repairs[i]?.map(([color,path])=>[color,new Path2D(path)])]
 }
 const cuffs=+gear.shoes?ankles[idx]:null
 function fittedBoot(x,y,size,d,s){
  if(!+gear.shoes)return
  const fitting=footwear[idx],side=d<0?0:1
  if(fitting){
   size=fitting[side]
   x+=(shins[idx][side]+d*size*.175-x)*.56
  }
  if(cuffs){
   const i=d<0?0:3,edge=cuffs[i+2],ankle=x-d*size*.175
   const heel=y-Math.max(27,size*bootHeight)*.25
   const middle=shins[idx][i===0?0:1]
   c.save()
   c.globalCompositeOperation='destination-out'
   c.fillRect(cuffs[i],edge,cuffs[i+1]-cuffs[i],top+h-edge+2)
   c.restore()
   // A stocking under the original leg avoids a hole when a short sneaker
   // replaces a tall boot. Its top hinge follows the painted shin.
   c.save();c.globalCompositeOperation='destination-over'
   c.lineCap='round'
   const start=Math.min(edge-size*.23,heel-size*.20)
   const weight=fitting?fitting[2+side]:Math.max(12,size*.32)
   c.beginPath();c.moveTo(middle,start);c.lineTo(ankle,heel+1)
   c.lineWidth=weight-3;c.strokeStyle=['#43435a','#221b25','#312636','#342b54','#393939'][q];c.stroke()
   c.lineWidth=weight+1;c.strokeStyle='#110e18';c.stroke();c.restore()
  }else if(idx===9){
   // Bémol is a ghost. His two curls form the equivalent of ankles.
   // Retain the painted contours, extending them into the cuffs.
   c.save()
   c.globalCompositeOperation='destination-over'
   const foot=x-d*size*.175
   c.beginPath();c.moveTo(foot-d*13,y-57)
   c.bezierCurveTo(foot-d*11,y-36,foot+d*10,y-41,foot,y-20)
   c.lineCap='round';c.strokeStyle='#ffe4bd';c.lineWidth=21;c.stroke()
   c.strokeStyle='#221522';c.lineWidth=25;c.stroke();c.restore()
  }
  suit('shoes',x,y,size,d,s)
 }
 const kind=names[q]
 function suit(type,x,y,w,d=1,s=0){
  let ax=w,ay=w,tilt=0
  if(type==='hat'){
   ax=w*hatWidth;ay=w*hatHeight
   tilt=(cap?cap[3]:brimAngle)+Math.sin(s.beat*tau-.72)*.022+s.hit*.022
  }else if(type==='jacket'){
   const span=hip-ny
   ax=w;ay=Math.max(.66*w,Math.min(1.45*w,span*.88))
   tilt=.013*Math.sin(s.beat*PI+.55)
  }else{
   // Roll the shoe around its heel. The contact remains fixed even
   // when the artist has one ankle lifted or the legs are asymmetric.
   ay=Math.max(27,w*bootHeight)
   tilt=d*Math.pow(Math.max(0,Math.sin(s.beat*PI+d*PI*.5)),2)*(-.092-.048*s.hit)
  }
  if(!+gear[type])return
  c.save();c.translate(x,y)
  const pivot=type==='shoes'?-.32*ax*d:0
  c.translate(pivot,0);c.rotate(tilt);c.translate(-pivot,0)
  c.scale(d*ax/100,ay/100)
  Costumes.draw(c,type,+gear[type],kind);c.restore()
 }
 const cx=left+w/2,cy=top+h/2
 let layer
 const customGuitar=+gear.axe
 let lacquer
 if(customGuitar){
  lacquer=document.createElement('canvas')
  const unit=pixel?110:210
  lacquer.width=Math.round(unit*2.8);lacquer.height=Math.round(unit*1.4)
  const p=lacquer.getContext('2d')
  p.setTransform(unit,0,0,unit,unit*.68,unit*.7);Axes.draw(p,customGuitar-1)
  if(q!==0){
   const frame=p.getImageData(0,0,lacquer.width,lacquer.height),bytes=frame.data
   for(let j=0;j<bytes.length;j+=4){
    if(bytes[j+3]===0)continue
    if(pixel)bytes[j+3]=bytes[j+3]>=116?255:0
    if(q===4){
     const x=(j>>2)%lacquer.width,y=Math.floor((j>>2)/lacquer.width)
     const a=(x+y)%7-3,b=(x-y+2800)%7-3,light=bytes[j]*.25+bytes[j+1]*.6+bytes[j+2]*.15
     bytes[j]=bytes[j+1]=bytes[j+2]=light<45?8:light>208?249:a*a+b*b<light*.072?243:19
    }else{
     const levels=q===1?5:q===2?7:8
     for(let m=0;m<3;m++)bytes[j+m]=Math.round(bytes[j+m]*levels/255)*255/levels
    }
   }
   p.putImageData(frame,0,0)
  }
 }
 // Keep both hands on the same fretboard. The guitar, the neck socket,
 // the plectrum and the fretting glove are independent rigid parts.
 const axis=Math.atan2(ly-ry,lx-rx)
 const glove=(x,y,s,frets)=>{
  const path=new Path2D()
  path.ellipse(x,y,s*(frets?1.03:1.2),s*(frets?1.33:.91),frets?.36:.27,0,tau)
  return path
 }
 const traced=q===1?cartoonGloves[idx-6]:null
 const grip=traced?new Path2D(traced[1]):glove(lx,ly,lw,true)
 const pick=traced?new Path2D(traced[0]):glove(rx,ry,rw,false)
 const cutGuitar=jacket&&!customGuitar?new Path2D(originalAxe[idx]):null
 const tuner=cutGuitar?new Path2D(tuners[idx]):null
 const singer=faces[idx]
 let costume
 // Bake the new cut ONCE at native resolution. Drawing to a private layer
 // avoids both reading cross-origin pixels and changing another saved pose.
 // The unmodified sheet is still used for the hands and original guitar.
 function prepare(){
  if(!cap&&!jacket&&!debris[idx])return
  costume=document.createElement('canvas')
  costume.width=box[2];costume.height=box[3]
  const p=costume.getContext('2d')
  p.scale(box[2]/w,box[3]/h);p.translate(-left,-top)
  p.drawImage(src,...box,left,top,w,h)
  if(debris[idx])for(const region of debris[idx])p.clearRect(...region)
  if(cap){
   p.save();p.globalCompositeOperation='destination-out';p.fill(new Path2D(cap[5]));p.restore()
   if(cap[6]){
    p.save();p.globalCompositeOperation='destination-over';p.fillStyle=cap[4]
    p.fill(new Path2D(cap[6]));p.strokeStyle='#14121e';p.lineWidth=2.8;p.stroke(new Path2D(cap[6]));p.restore()
   }
  }
  if(!jacket)return
  cutOutfit(p)
 }
 // Every custom jacket uses a clean anatomical backing, cut once at atlas
 // resolution. Never tint the source coat or copy its cuff back into motion.
 function cutOutfit(p){
  const opaque=q===4?'#111':pixel?'#16102b':'#171228'
  const lower=new Path2D(panels[idx]||'M0 0Z')
  // A single union avoids an even-odd hole where long hair meets the face.
  p.save();p.globalCompositeOperation='destination-in'
  const mask=document.createElement('canvas')
  mask.width=costume.width;mask.height=costume.height
  const m=mask.getContext('2d')
  m.scale(box[2]/w,box[3]/h);m.translate(-left,-top)
  m.fill(joint);m.fill(lower)
  if(idx===1){m.fillRect(269,325,37,37);m.fillRect(427,325,48,37)}
  if(idx===5){m.fillRect(543,709,42,35);m.fillRect(672,709,58,36)}
  if(idx===2){m.clearRect(517,139,34,86);m.clearRect(665,79,24,85)}
  m.save();m.clip(torso,'evenodd');m.globalCompositeOperation='destination-out'
  m.fill(new Path2D(originalAxe[idx]));m.fill(new Path2D(tuners[idx]))
  m.restore()
  p.drawImage(mask,left,top,w,h)
  p.restore()
  if(hiddenLegs.has(idx)){
   const knees={1:[316,243,419,242],3:[73,623,149,628],5:[592,603,670,615],7:[314,270,433,257],10:[308,639,394,644],11:[565,657,636,651],16:[333,618,427,625],17:[550,622,675,617],18:[67,279,180,280],19:[317,247,422,248],21:[76,655,168,656],22:[323,657,406,662],23:[562,653,663,651],25:[312,251,385,246],27:[66,603,163,608],29:[569,648,676,636]}[idx]
   p.save();p.globalCompositeOperation='destination-over'
   p.lineJoin='round';p.lineCap='round'
   for(let i=0;i<2;i++){
    const d=i?1:-1,ax=shins[idx][i],ay=ankles[idx][i*3+2]+4
    const bx=nx+d*jw*.19,by=hip-jw*.196,ux=knees[i*2],uy=knees[i*2+1]
    const bw=jw*(q===1?.169:idx===27?.262:idx===25?.46:idx===17?.24:.355)
    const leg=(dx,width,color)=>{
     p.beginPath();p.moveTo(bx+dx,by);p.lineTo(ux+dx,uy);p.lineTo(ax+dx,ay)
     p.lineWidth=width;p.strokeStyle=color;p.stroke()
    }
    p.beginPath();p.moveTo(ux-bw*.29,uy-2);p.lineTo(ux+bw*.16,uy+2);p.lineWidth=2;p.strokeStyle=trim;p.stroke()
    leg(d*bw*.32,bw*.062,trim)
    leg(-bw*.19,bw*.145,q===4?'#adadad':'#515472')
    leg(-bw*.09,bw*.58,q===4?'#4c4c4c':'#2e304e')
    leg(0,bw,opaque)
   }
   p.restore()
  }
  p.save();p.clip(torso,'evenodd')
  const y=ny-4,span=Math.max(hip-ny+14,jw*.84)
  if(idx===13){
   // Flared trousers disappear behind the lightning-shaped guitar on the sheet.
   p.save();p.globalCompositeOperation='destination-over';p.lineCap='round'
   p.beginPath();p.moveTo(329,205);p.lineTo(354,156);p.lineTo(391,179);p.lineTo(418,207)
   p.lineWidth=35;p.strokeStyle=opaque;p.stroke();p.lineWidth=29;p.strokeStyle='#69175f';p.stroke()
   p.lineWidth=4;p.strokeStyle='#c9479b';p.stroke();p.restore()
  }
  if(idx===2){
   p.save();p.globalCompositeOperation='destination-over'
   p.lineWidth=22;p.strokeStyle=opaque;p.lineCap='round'
   p.beginPath();p.moveTo(627,158);p.lineTo(654,182);p.lineTo(662,198);p.stroke()
   p.lineWidth=14;p.strokeStyle=trim;p.stroke();p.restore()
  }
  if(idx===6){
   p.lineCap='round';p.strokeStyle='#231c23';p.lineWidth=29;p.beginPath()
   p.moveTo(99,222);p.lineTo(66,286);p.moveTo(118,221);p.lineTo(161,259);p.stroke()
  }
  if(idx===9){
   const mist=new Path2D('M79 605Q102 596 143 615L147 650L109 684L76 677L119 650Z')
   p.fillStyle='#ffe4bd';p.strokeStyle=opaque;p.lineWidth=4;p.stroke(mist);p.fill(mist)
  }
  if(idx===19){
   // Link the folded wing to its shoulder, behind the jacket.
   p.strokeStyle=opaque;p.lineWidth=16;p.beginPath();p.moveTo(271,123);p.lineTo(310,105);p.lineTo(353,139);p.stroke()
   p.strokeStyle='#a96cdb';p.lineWidth=7;p.stroke()
  }
  // New inner shirt, collar and belt fill the open edges of split jackets.
  p.save();p.translate(nx,y);p.scale(jw/100,span/100)
  const shape=new Path2D('M-11 -10L-20 4L-37 18L-29 68L-34 98Q0 107 34 98L29 67L37 18L20 4L11 -10Z')
  p.fillStyle=opaque;p.fill(shape);p.strokeStyle=opaque;p.lineWidth=4;p.stroke(shape)
  p.clip(shape)
  p.fillStyle=q===4?'#373737':'#333049'
  p.fill(new Path2D('M-13 8L-26 13L-18 85L8 83L-6 48L11 20Z'))
  p.fillStyle=trim;p.fill(new Path2D('M-18 1L0 18L18 1L1 22Z M-40 85H40V89H-40Z'))
  p.restore()
  for(let i of [0,3]){
   const [x,y,t]=elbows[idx].slice(i,i+3)
   sleeve(p,nx+(i?1:-1)*jw*.301,ny+.154*jw,x,y,t*1.13,t,false)
  }
  p.restore()
 }
 function sleeve(p,x,y,u,v,w,r,cuff){
  const length=Math.max(2,Math.hypot(u-x,v-y)),ink=q===4?'#101010':'#141223'
  p.save();p.translate(x,y);p.rotate(Math.atan2(v-y,u-x))
  const path=new Path2D()
  path.moveTo(0,-w);path.quadraticCurveTo(length*.61,-w*.98,length,-r)
  path.arc(length,0,r,-PI/2,PI/2);path.lineTo(0,w);path.arc(0,0,w,PI/2,3*PI/2);path.closePath()
  p.lineJoin='round';p.lineWidth=pixel?4:q===1?3.4:2.4;p.strokeStyle=ink;p.stroke(path)
  p.fillStyle=cloth;p.fill(path);p.clip(path)
  p.fillStyle='#0e102663';p.beginPath();p.moveTo(-w,w*.49);p.lineTo(length*.46,w*.21)
  p.lineTo(length*.33,w*.6);p.lineTo(length+r,0);p.lineTo(length+r,w*1.3);p.lineTo(-w,w*1.3);p.fill()
  p.fillStyle='#ffffff48';p.fillRect(-w,-w*.72,length+w,w*.16)
  p.strokeStyle=trim;p.lineWidth=Math.max(1.6,r*.17)
  p.beginPath();p.moveTo(0,-w*.43);p.lineTo(length*.67,-r*.43);p.stroke()
  // Seams, compressed folds, a piping highlight and a double cuff.
  p.beginPath();p.moveTo(length*.5,-w);p.lineTo(length*.36,0);p.lineTo(length*.55,-w*.49)
  p.lineTo(length*.46,w*.15);p.lineTo(length*.63,-w*.07);p.lineTo(length*.58,-w);p.fillStyle='#08051a54';p.fill()
  p.beginPath();p.moveTo(length*.17,-w);p.quadraticCurveTo(length*.29,0,length*.14,w)
  p.strokeStyle=ink;p.lineWidth=Math.max(1,w*.118);p.stroke()
  p.translate(w*.15,0);p.strokeStyle=trim;p.lineWidth=w*.102;p.stroke();p.translate(-w*.15,0)
  if(cuff){
   p.fillStyle=ink;p.fillRect(length-r*.94,-w*1.35,r*1.5,w*2.7)
   p.fillStyle=trim;p.fillRect(length-r*.72,-w*1.35,r*.36,w*2.7)
  }
  p.restore()
 }

 function photo(original=false){
  if(costume&&!original)c.drawImage(costume,left,top,w,h)
  else c.drawImage(src,...box,left,top,w,h)
 }
 function piece(path,original=false){c.save();c.clip(path);photo(original);c.restore()}
 function rotate(x,y,a){c.translate(x,y);c.rotate(a);c.translate(-x,-y)}
 // Local three-point sleeve. Map its long axis to elbow → solved wrist,
 // retaining the transverse width. The final hand rotates at the wrist,
 // so the fingertips and the plectrum stay on the moving strings.
 function arm(i,x,y,r){
  const [ex,ey,thick]=elbows[idx].slice(i,i+3)
  const len=Math.hypot(x-ex,y-ey),theta=Math.atan2(y-ey,x-ex)
  const wrist=len-.77*r,dirX=cos(theta),dirY=sin(theta)
  const half=Math.min(r*.73,thick*paintedCuffs[idx])
  const patch=new Path2D()
  const pt=(a,b)=>[ex+a*dirX-b*dirY,ey+a*dirY+b*dirX]
  patch.moveTo(...pt(0,-thick*.84))
  patch.quadraticCurveTo(...pt(wrist*.6,-thick*.86),...pt(wrist,-half))
  patch.lineTo(...pt(wrist,half))
  patch.quadraticCurveTo(...pt(wrist*.6,thick*.86),...pt(0,thick*.84))
  patch.quadraticCurveTo(...pt(-thick*.91,0),...pt(0,-thick*.84))
  patch.closePath()
  return function pose(dx,dy,turn,hand){
   // The visible wrist is inset from the centre of the glove.
   const ax=x+dx-r*.77*cos(theta+turn),ay=y+dy-r*.77*sin(theta+turn)
   const angle=Math.atan2(ay-ey,ax-ex)
   if(jacket)sleeve(c,ex,ey,ax,ay,thick,Math.min(thick*.9,r*.75),true)
   else{
    c.save();c.translate(ex,ey);c.rotate(angle)
    c.scale(Math.hypot(ax-ex,ay-ey)/wrist,1);c.rotate(-theta);c.translate(-ex,-ey)
    piece(patch,true);c.restore()
   }
   c.save();c.translate(dx,dy);rotate(x,y,turn)
   piece(hand,true);c.restore()
  }
 }
 const strum=arm(0,rx,ry,rw),fret=arm(3,lx,ly,lw)
 function sing(s,power){
  if(!singer||power<.02)return
  const [x,y,u,v,angle,mode]=singer
  c.save()
  // The mimic's tongue crosses the painted instrument. Animate only the
  // mouth, never a moving slice of the old lime-green guitar beneath it.
  if(idx===23&&customGuitar){
   c.beginPath();c.moveTo(492,457);c.lineTo(687,457);c.lineTo(687,541)
   c.lineTo(644,540);c.quadraticCurveTo(627,539,620,553)
   c.quadraticCurveTo(610,562,596,563);c.lineTo(492,572);c.closePath();c.clip()
  }
  c.translate(x,y);c.rotate(angle)
  if(mode==='lip'){
   c.fillStyle=q===4?'#101010':'#541626'
   c.beginPath();c.ellipse(0,.3,u*(.63+.2*power),(.24+.91*power)*v,0,0,tau);c.fill()
   if(power>.5){c.fillStyle='#ffdfcb';c.fillRect(-u*.47,-.72*v*power,u*.94,.62)}
  }else if(mode==='speaker'){
   // A speaker cone pulses in concentric rings instead of growing lips.
   c.strokeStyle='rgba(255,255,255,'+power*.82+')';c.lineWidth=1.65
   c.beginPath();c.arc(0,0,u*(.48+power*.41),0,tau);c.stroke()
  }else if(mode==='screen'){
   c.fillStyle='#42f2aa'
   for(let i=-3;i<=3;i++){
    let h=(6+8*power)*(.75+.26*sin(i*1.72+s.time*15))
    c.fillRect(i*4-1.5,-h/2,2.8,h)
   }
  }else{
   // The jaw opens along its own normal, keeping the top lip fixed.
   // A small inward deformation closes the original scream between notes.
   c.beginPath();c.ellipse(0,0,u*1.12,v*1.19,0,0,tau);c.clip()
   c.translate(0,-v*.62);c.scale(1,(mode==='smile'?.89:.78)+power*(mode==='smile'?.28:.45))
   c.translate(0,v*.62);c.rotate(-angle);c.translate(-x,-y);photo(true)
  }
  c.restore()
 }
 function strings(x,y,size,frets){
  c.save()
  // The source was painted with the hand already on the strings. Cover
  // that pose with a flush pickup before moving the actual glove above it.
  if(!frets){
   c.fillStyle='#21192c';c.fill(pick);c.lineWidth=1.6;c.strokeStyle='#2b1f28';c.stroke(pick)
  }
  c.translate(x,y);c.rotate(axis)
  const n=size*(frets?1.1:1.27),h=size*(frets?.61:.66)
  c.fillStyle=frets?'#291b25':'#21192c'
  c.fillRect(-n,-h,2*n,2*h)
  if(!frets){
   c.fillStyle='#5d4951'
   for(let d of [-1,1])c.fillRect(d*size*.56-size*.12,-h,size*.24,2*h)
  }
  c.fillStyle=q===4?'#f3f3f3':'#f5ca7b'
  for(let i=-2;i<=2;i++)c.fillRect(-n,i*size*.18,n*2,.67)
  if(frets){c.fillStyle='#f1f3eb';c.fillRect(-n*.37,-h,1,2*h)}
  c.restore()
 }
 return function render(s,pose){
  if(!src.complete||!src.naturalWidth)return
  if(!layer){prepare();view.previousElementSibling.hidden=true;layer=true}
  const b=s.beat,t=s.time,a=pose||signature
  const phr=b*tau,rock=a===2,flow=a===1
  const hit=s.punch??s.hit,force=hit*(s.accent?1:.77),breath=.5+.5*sin(phr*.25-.75)
  const event=s.event52
  const bend=(rock?.065:flow?.051:.035)*sin(phr*.5+idx*.7)+.013*sin(phr)+force*.015+
   (event?.salute||0)*.059-(event?.miss||0)*.068+(event?.finish||0)*.074-(event?.cast||0)*.061
  const flick=(s.tap?.09:s.hold?.29:1)*(s.swing*(rock?.61:.51)+.079*cos(phr))+(s.hold?.055*sin(t*26):0)
  const nod=sin(phr-.51)*(rock?.144:.072)+sin(phr*.5)*.038+force*.069+
   (event?.shake||0)*.139+(event?.answer||0)*.09-(event?.finish||0)*.041
  const singPower=Math.min(1,.035+.13*breath+.65*force+.23*Math.max(0,cos(phr-.42))+(s.hold?.3:0))
  const bow=idx===27?sin(phr*.25)*4:idx===9?sin(phr*.31)*8:idx===13?sin(phr*.34)*5:idx===21?sin(phr*.43)*6:0
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,width,height)
  c.imageSmoothingEnabled=!pixel
  c.translate(width/2,height/2+(bow+extra*.5)*k)
  c.scale(k,k);c.translate(-cx,-cy)
  // Plant the boots before rotating the upper body about the hips.
  const hipOverlap=4+Math.abs(bend)*w*.39
  c.save();c.beginPath();c.rect(left,hip-hipOverlap,w,h);c.clip();photo();c.restore()
  fittedBoot(sx,sy,sw,-1,s);fittedBoot(tx,ty,tw,1,s)
  rotate(cx,hip,bend)
  c.save();c.beginPath();c.rect(left,top,w,hip-top+4);c.clip()
  // Crop out the moving head, leaving an overlap at the neck seam.
  // Underlap the two moving seams by just enough source pixels to cover
  // rotation. No rectangular patch is ever drawn on top of the face.
  const headAngle=nod*nodWeight[idx]
  const longHair=[2,13,14,19,27,29].includes(idx)
  const lap=1.5+Math.abs(headAngle)*hw*(longHair?1.31:.62)
  // Limit the underlap to the central neck. A full-width extension would
  // leave a second hat brim behind the moving character at extreme poses.
  c.save();c.beginPath()
  if(longHair)c.rect(left,ny-hw*.69,w,hw*1.15)
  else c.rect(nx-hw*.45,ny-hw*.3,hw*.9,hw*.47)
  c.clip()
  c.translate(0,-lap);c.clip(torso,'evenodd');c.translate(0,lap);photo()
  c.restore()
  c.clip(torso,'evenodd');photo()
  c.restore()
  if(+gear.axe&&!jacket){
   const [mx,my,radius]=sockets[idx]
   if(inlay){
    c.save()
    c.globalCompositeOperation='source-atop'
    const span=inlay[3],base=inlay[0],shade=q===4?'#191919':'#111122'
    const weave=c.createLinearGradient(rx-span,ry,rx+span*.91,ry+span*.23)
    for(const [stop,color] of [[0,shade],[.24,base],[.35,shade],[.7,base],[1,shade]])weave.addColorStop(stop,color)
    c.fillStyle=c.strokeStyle=weave;c.lineJoin='round';c.lineWidth=4
    c.fill(inlay[1]);c.stroke(inlay[1])
    if(inlay[4]){
     c.save();c.clip(inlay[1])
     for(const [color,shape] of inlay[4]){c.fillStyle=color;c.fill(shape)}
     c.restore()
    }
    if(inlay[2]){c.globalCompositeOperation='destination-out';c.fill(inlay[2])}
    c.restore()
   }
   c.save()
   c.globalCompositeOperation='destination-out'
   // Remove the original grip before moving the traced glove. A second
   // fingertip would otherwise remain visible behind the narrow neck.
   if(traced){c.fill(grip);c.lineWidth=1.7;c.stroke(grip)}
   if(shaft)c.fill(shaft)
   c.translate(lx,ly);c.rotate(Math.atan2(my-ly,mx-lx))
   const gap=lw*.81,flare=radius+5
   c.beginPath();c.moveTo(gap,-lw);c.lineTo(gap+12,-flare)
   c.lineTo(105,-flare);c.lineTo(105,flare);c.lineTo(gap+13,flare);c.lineTo(gap,lw);c.closePath();c.fill()
   c.restore()
  }
  if(idx!==6&&idx!==7)suit('jacket',nx,ny-1,jw,1,s)
  c.save();rotate(nx,ny,headAngle)
  c.translate(.9*sin(phr*.5)*nodWeight[idx],(.52+breath+force*(rock?2.35:1.5))*nodWeight[idx])
  piece(joint);sing(s,singPower);suit('hat',hx,hy,hw,1,s);c.restore()
  // The radio cabinet and cactus have no distinct neck. Put the lapels
  // just below their smile, over the curved bottom of the head socket.
  if(idx===6)suit('jacket',106,153,147,1,s)
  if(idx===7)suit('jacket',355,139,117,1,s)
  // Keep the hand silhouettes from the character sheet, with strings
  // beneath the stroke so the fingers move across a fixed instrument.
  if(customGuitar){
   c.save();c.translate(rx,ry);c.rotate(axis)
   const scale=Math.hypot(lx-rx,ly-ry)/1.33
   c.scale(scale,scale);c.translate(-.132,0);c.scale(1.13,1.13)
   // The narrow rim follows the exact instrument contour, including
   // concave cuts on the ninja star, flowers and lightning silhouettes.
   const body=Axes.list[gear.axe-1].points
   c.fillStyle=c.strokeStyle='#14121e';c.lineWidth=.028;c.lineJoin='round'
   c.beginPath();c.moveTo(body[0][0],-body[0][1]+.013)
   for(let i=1;i<body.length;i++)c.lineTo(body[i][0],-body[i][1]+.013)
   c.closePath();c.fill();c.stroke()
   c.drawImage(lacquer,-.68,-.70,2.8,1.4)
   c.restore()
  }else if(cutGuitar){piece(cutGuitar,true);piece(tuner,true)}
  if(!+gear.axe){strings(rx,ry,rw,false);strings(lx,ly,lw,true)}
  const travel=rw*(flick*(traced?1.08:1)-.8*(event?.cast||0))
  strum(-travel*sin(axis),travel*cos(axis),flick*.72,pick)
  const slide=(s.fret-2)*lw*(a===3?.28:.21)+lw*.047*sin(phr)+(s.hold?.9*sin(t*28):0)
  const hammer=s.tap?force*lw*.29:0
  fret(slide*cos(axis)-hammer*sin(axis),slide*sin(axis)+hammer*cos(axis),.07*sin(phr*.5)+.175*hit*(s.tap?1:.3),grip)
 }
}
function stop(){
 cancelAnimationFrame(frame);frame=0;source=null
}
function strike(n={}){
 if(!source){
  if(typeof hud==='undefined'||page!=='game'||!session?.fx||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  // The custom Loge figure has vector wrist and neck joints of its own.
  const arm=hud.querySelector('[id$="wrist"]'),hand=hud.querySelector('[id$="fingers41"]')
  if(!n.tap)arm?.animate([{transform:'rotate(-13deg)'},{transform:'rotate(16deg)',offset:.38},{transform:'rotate(-3deg)'}],{duration:173,easing:'ease-out'})
  const dx=(n.l-2)*15
  hand?.animate([{transform:'translate(0px)'},{transform:'translate('+dx+'px,'+(-dx*.54)+'px)',offset:.18},{transform:'translate(0px)'}],{duration:n.hold?Math.min(2500,n.hold*1000):224})
  return
 }
 stamp=performance.now();note=n;expected=n.lanes?.length?n.lanes.reduce((sum,l)=>sum+l,0)/n.lanes.length:n.l??2
}
function castFX(g,id,s){
 const {time:t,beat,hit,level,hold}=s
 const front=s.side==='front',a=beat*Math.PI*.5,pi2=Math.PI*2
 const tone=['#87ffea','#ffdc79','#ff76a2','#ffca64','#81eeff','#ff90ba','#b5ff71'][id]
 const disc=(x,y,r,col)=>{g.beginPath();g.arc(x,y,r,0,pi2);g.fillStyle=col;g.fill()}
 const path=(x,y,j,c)=>{g.strokeStyle=c;g.lineWidth=j;g.beginPath();g.moveTo(x,y)}
 if(front){
  if(hit<.07)return
  g.globalAlpha=(level>1?.79:.51)*hit
  for(const sign of [-1,1])for(let j=0;j<4;j++){
   const x=160+sign*(121+17*Math.sin(j*8+id)),y=300-17*j-(1-hit)*43
   path(x,y,2.5,tone);g.lineTo(x+sign*(3+j),y-7);g.stroke()
  }
  return
 }
 const amp=level>1?1:.76
 g.globalAlpha=amp
 g.lineCap='round'
 for(const sign of [-1,1]){
  const x=160+sign*112,y=136+31*Math.sin(a+sign*1.43)
  if(id===0){
   // Two rotating microgroove records and their printed labels.
   g.save();g.translate(x,y);g.rotate(t*2*sign)
   disc(0,0,18+hit*4,'#201637');disc(0,0,9,sign<0?tone:'#ff4994');disc(0,0,2,'#160e26')
   for(let r=12;r<19;r+=3){g.beginPath();g.strokeStyle='#fff7cf';g.lineWidth=1.2;g.arc(0,0,r,.68,1.55);g.stroke()}
   g.restore()
   for(let j=0;j<5;j++)disc(x+sign*8*Math.sin(a+.26*j),y+31+j*9,2.2-j*.27,tone)
  }else if(id===1){
   for(let j=-1;j<=1;j++){
    path(x-29,y+11+j*8,1.4,'#ffd673a6');g.quadraticCurveTo(x,y-15+j*9,x+31,y+8+j*9);g.stroke()
   }
   path(x-8,y,3,tone);g.lineTo(x-8,y-26);g.lineTo(x+11,y-33);g.lineTo(x+11,y-7);g.stroke()
   disc(x-12,y,5,tone);disc(x+7,y-7,5,tone)
  }else if(id===2){
   for(let j=-3;j<=3;j++){
    const u=x+6*j,w=8+(11+12*hit+7*hold)*(.5+.5*Math.cos(a*3+j*1.3))
    path(u,154-w,4.1,j%2?tone:'#6ffff6');g.lineTo(u,154+w);g.stroke()
   }
  }else if(id===3){
   for(let j=0;j<3;j++){
    const u=160+sign*(26+j*17),p=(t*.41+j*.29)%1
    path(u,73-38*p,2.4,'#fff1d599');g.bezierCurveTo(u+sign*21,49-28*p,u-15,43-35*p,u+9,18-20*p);g.stroke()
   }
  }else if(id===4){
   const b=a*.53+Math.PI*(sign<0?1:0),u=160+130*Math.cos(b),v=121+59*Math.sin(b)
   for(let j=1;j<14;j++)disc(160+130*Math.cos(b-.04*j),121+59*Math.sin(b-.04*j),3.6-.22*j,'#8fffec99')
   g.beginPath()
   for(let j=0;j<8;j++){let r=j%2?4:12+hit*6;g.lineTo(u+r*Math.cos(j*pi2/8),v+r*Math.sin(j*pi2/8))}
   g.fillStyle='#fff89c';g.fill()
  }else if(id===5){
   g.fillStyle=tone;g.beginPath();g.moveTo(x,y+10);g.bezierCurveTo(x-30,y-11,x-8,y-20,x,y-8);g.bezierCurveTo(x+8,y-20,x+30,y-11,x,y+10);g.fill()
   for(let j=1;j<4;j++)disc(x+sign*j*3,y+14+j*7,3-j*.65,'#ffcaff')
  }else{
   for(let j=0;j<5;j++){
    const u=x+16*Math.sin(sign+j*5),v=61+(t*111+51*j)%233
    path(u,v,2,'#c3ffffc5');g.lineTo(u-4,v+13);g.stroke()
   }
   g.beginPath();g.ellipse(160+sign*84,326,24+8*Math.sin(a),4,0,0,pi2);g.strokeStyle=tone;g.stroke()
  }
 }
}

function attach(){
 stop()
 const el=document.querySelector('#ui .player41,#hud:not([hidden]) .player41')
 if(!el)return
 source=el;const idx=+el.dataset.player,live=!!el.closest('#battle')
 const pose=+el.dataset.pose,level=+el.dataset.fx
 const tempo=[96,127,84,142,135,128,117,110,91,106,120,114][idx]
 const size=live?392:el.closest('.heroFig')?560:480
 const ctx=[...el.querySelectorAll('canvas.detail41')].map(canvas=>{
  canvas.width=size;canvas.height=size*1.25
  const c=canvas.getContext('2d');c.scale(size/320,size/320);return c
 })
 let render=null
 const view=el.querySelector('canvas.person41')
 if(view){
  view.width=size;view.height=size*1.25
  render=idx>=44?s=>Duo.draw(view,idx,el.dataset,s):rigPlayer(view,idx-12,idx>=30&&idx<36)
 }
 let last=-1,prev=-1
 expected=hand=2;stamp=-999;note={}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 function loop(ms){
  if(!el.isConnected){stop();return}
  frame=requestAnimationFrame(loop)
  if(last>=0&&(page==='pause'||ms-last<(reduce?80:live?19:15)))return
  const dt=last<0?.016:Math.min(.095,(ms-last)*.001)
  last=ms
  const game=live&&page==='game'?session:null
  const t=game?songNow(game):ms*.001
  const b=game?(t-(game.pulse?.(t)?.[0]||0))*(game.song.bpm||120)/60:t*(tempo?tempo/60:1.47+(idx%6)*.102)
  if(!game&&Math.floor(b)!==prev){
   prev=Math.floor(b);expected=[1,2,4,3,1,3,2,0][(prev+idx)%8]
   note={l:expected,tap:prev%8===5};stamp=ms
  }
  const age=Math.max(0,(ms-stamp)/1000),impact=Math.exp(-age*8)
  hand+=(expected-hand)*(1-Math.exp(-dt*19))
  const state={time:t,beat:b,hit:impact,hold:game?!!game.sustain:b%8>6.4,combo:game?game.combo:32,
    level:reduce||game&&game.fx===0?0:level,side:'back',fret:hand,tap:note.tap,swing:Math.sin(age*22)*Math.exp(-age*5)}
  if(reduce){state.swing*=.25;state.beat*=.28}
  // Preserve the light flash on the exact strike. Mechanical motion has
  // a short attack before the follow-through, so a hard hit never teleports
  // the performer's head. At 120 BPM, peak compression is ~53 ms in.
  state.punch=1.58*(1-Math.exp(-age*33))*Math.exp(-age*7)*(reduce?.23:1)
  state.accent=!!note.accent
  state.event52=game?Cast52.moment(game,t,reduce):null
  if(render)render(state,pose)
  if(window.Signatures&&state.level){
   for(let i=0;i<2;i++){
    const g=ctx[i];g.clearRect(0,0,320,400);state.side=i?'front':'back'
    g.save();const h=Encore.table[idx]?.head??-1;if(Encore.table[idx]?.cast!=null)Cast52.fx(g,Encore.table[idx].cast,state);else if(Encore.table[idx]?.cart!=null)Cart.fx(g,idx,state);else if(h>=0)castFX(g,h,state);else Signatures.draw(g,Encore.model(idx),state);g.restore()
    if(i===1&&state.event52&&!window.Stage?.stageGL?.())Cast52.throwPick(g,state.event52)
   }
  }
 }
 loop(performance.now())
}
// A saved look uses the same fitted rig as the live preview, painted once.
// Only the figure on the right is driven by the animation clock.
function still(el){
 const i=+el.dataset.player-12,view=el.querySelector('canvas.person41')
 if(!view||view.dataset.drawn)return
 view.dataset.drawn='1';view.width=260;view.height=325
 if(i>=32)return Duo.draw(view,i+12,el.dataset,{time:0,beat:.1,hit:0,swing:0,fret:2})
 const render=rigPlayer(view,i,i>=18&&i<24),source=sheets[Math.floor(i/6)]
 const paint=()=>{if(view.isConnected)render({time:0,beat:.1,hit:0,swing:0,fret:2},+el.dataset.pose)}
 if(source.complete)paint();else source.addEventListener('load',paint,{once:true})
}
return {attach,stop,compose,strike,still}
})()
