/* =========================================================
   Our chat — Dedicated Games Store Module (games.js)
   - Appears in "المحادثات" right under "السكرتير الخاص"
   - Opens "المتجر" with 3 games:
     1) إكس أو (X O) — with winning strike-through line!
     2) أونو (UNO) — full playable UNO vs Bot or Friend
     3) السلم والثعبان — 100-square board, 1–6 dice, ladders & snakes
   ========================================================= */
(function(){
  var GAMES_AVATAR = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">'
    + '<rect width="120" height="120" rx="34" fill="#d99a1e"/>'
    + '<rect x="22" y="38" width="76" height="46" rx="22" fill="#ffffff"/>'
    + '<rect x="34" y="57" width="22" height="8" rx="4" fill="#1a5fd0"/>'
    + '<rect x="41" y="50" width="8" height="22" rx="4" fill="#1a5fd0"/>'
    + '<circle cx="76" cy="55" r="5.5" fill="#c9302c"/>'
    + '<circle cx="86" cy="65" r="5.5" fill="#1b8a3d"/>'
    + '</svg>'
  );

  var storeCss = [
    '.store-list{display:grid;grid-template-columns:1fr;gap:10px;margin:10px 0}',
    '.store-app-card{border:1.5px solid var(--line);border-radius:18px;padding:14px;background:var(--surface-2);display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:right;width:100%}',
    '.store-app-card.selected{border-color:var(--accent);background:var(--accent-softer)}',
    '.store-app-title{font-weight:700;font-size:calc(16px*var(--fs))}',
    '.store-app-sub{font-size:calc(13px*var(--fs));color:var(--sub);margin-top:2px}',
    '.xo-board-wrap{position:relative;max-width:270px;margin:14px auto}',
    '.xo-board{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
    '.xo-cell{aspect-ratio:1/1;border:2px solid var(--line);border-radius:16px;background:var(--surface);font-size:calc(34px*var(--fs));font-weight:700;display:flex;align-items:center;justify-content:center;color:var(--ink);transition:background .15s,border-color .15s}',
    '.xo-cell.x{color:var(--accent)}',
    '.xo-cell.o{color:var(--err)}',
    '.xo-cell.win{background:var(--saffron-soft);border-color:var(--saffron)}',
    '.xo-win-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}',
    '.xo-win-line{stroke-width:12;stroke-linecap:round;stroke-dasharray:450;stroke-dashoffset:450;animation:xoStrike .35s ease-out forwards}',
    '@keyframes xoStrike{to{stroke-dashoffset:0}}',
    '.xo-status{font-weight:700;font-size:calc(16px*var(--fs));margin:8px 0;color:var(--ink)}',
    '.ring-timer-pill{display:inline-block;background:var(--saffron-soft);color:var(--saffron-ink);font-weight:700;padding:4px 12px;border-radius:999px;font-size:calc(14px*var(--fs));margin:6px 0}',

    /* Snakes & Ladders */
    '.sl-wrap{position:relative;width:100%;max-width:340px;aspect-ratio:1/1;margin:10px auto;border:2px solid var(--line);border-radius:14px;overflow:hidden;direction:ltr;background:var(--surface-2)}',
    '.sl-grid{display:grid;grid-template-columns:repeat(10,1fr);grid-template-rows:repeat(10,1fr);width:100%;height:100%}',
    '.sl-cell{border:0.5px solid rgba(127,127,127,.2);font-size:9.5px;font-weight:700;color:var(--sub);display:flex;align-items:flex-start;justify-content:flex-start;padding:2px;position:relative}',
    '.sl-cell.alt{background:rgba(26,95,208,.05)}',
    '.sl-cell.goal{background:var(--saffron-soft);color:var(--saffron-ink)}',
    '.sl-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}',
    '.sl-tokens{position:absolute;inset:0;pointer-events:none;z-index:4}',
    '.sl-pawn{position:absolute;width:18px;height:18px;border-radius:50%;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.45);transform:translate(-50%,-50%);transition:left .32s ease,top .32s ease;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;color:#fff}',
    '.sl-pawn.p1{background:#1a5fd0}',
    '.sl-pawn.p2{background:#c9302c}',
    '.sl-dice-row{display:flex;align-items:center;justify-content:center;gap:12px;margin:10px 0}',
    '.sl-dice-face{width:54px;height:54px;border-radius:14px;background:var(--surface-2);border:2px solid var(--accent);display:flex;align-items:center;justify-content:center;font-size:calc(34px*var(--fs));line-height:1}',
    '.sl-legend{display:flex;justify-content:center;gap:14px;font-size:calc(13px*var(--fs));font-weight:600;margin-bottom:4px}',
    '.sl-dot{display:inline-block;width:11px;height:11px;border-radius:50%;margin-left:4px;vertical-align:middle}',

    /* UNO */
    '.uno-top{display:flex;align-items:center;justify-content:space-between;background:var(--surface-2);border-radius:14px;padding:8px 12px;margin-bottom:10px;font-size:calc(14px*var(--fs));font-weight:600}',
    '.uno-table{display:flex;align-items:center;justify-content:center;gap:18px;margin:12px 0}',
    '.uno-card{width:62px;height:90px;border-radius:12px;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.22);display:inline-flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:calc(22px*var(--fs));color:#fff;position:relative;flex:0 0 auto;transition:transform .14s,opacity .14s;user-select:none}',
    '.uno-card.red{background:#d93025}',
    '.uno-card.blue{background:#1a5fd0}',
    '.uno-card.green{background:#1b8a3d}',
    '.uno-card.yellow{background:#e09f1f;color:#16202c}',
    '.uno-card.wild{background:linear-gradient(135deg,#d93025 25%,#1a5fd0 25%,#1a5fd0 50%,#1b8a3d 50%,#1b8a3d 75%,#e09f1f 75%);text-shadow:0 1px 4px rgba(0,0,0,.75)}',
    '.uno-card.back{background:#1b1f25;font-size:calc(13px*var(--fs));border-color:#86b2ff;cursor:pointer}',
    '.uno-card.playable{cursor:pointer;transform:translateY(-6px);box-shadow:0 6px 14px rgba(26,95,208,.4)}',
    '.uno-card.playable:hover{transform:translateY(-11px)}',
    '.uno-card.dim{opacity:.52;cursor:not-allowed}',
    '.uno-hand{display:flex;gap:8px;overflow-x:auto;padding:14px 6px 8px;justify-content:flex-start;min-height:112px;-webkit-overflow-scrolling:touch}',
    '.uno-color-pill{display:inline-block;padding:2px 10px;border-radius:999px;font-size:calc(12.5px*var(--fs));font-weight:700;color:#fff}',
    '.uno-color-pill.red{background:#d93025}',
    '.uno-color-pill.blue{background:#1a5fd0}',
    '.uno-color-pill.green{background:#1b8a3d}',
    '.uno-color-pill.yellow{background:#e09f1f;color:#16202c}',
    '.uno-picker{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}',
    '.store-balance-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:18px;background:var(--saffron-soft);color:var(--saffron-ink);margin-bottom:10px;flex-wrap:wrap}',
    '.store-bal-num{font-size:calc(18px*var(--fs));font-weight:800;display:inline-flex;align-items:center;gap:6px}',
    '.store-quick-nav{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap}',
    '.store-quick-nav button{flex:1;min-width:92px}',
    '.store-sec-hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1.5px solid var(--line);padding-top:14px;margin:16px 0 8px}',
    '.store-sec-hdr h4{margin:0;font-size:calc(16.5px*var(--fs));color:var(--ink)}',
    '.shop-sub-h{font-size:calc(13.5px*var(--fs));font-weight:700;color:var(--sub);margin:10px 2px 8px}',
    '.shop-frames-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}',
    '.shop-frame-card{border:1.5px solid var(--line);border-radius:16px;padding:10px 6px;background:var(--surface-2);display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;color:var(--ink);transition:border-color .15s,background .15s,transform .1s}',
    '.shop-frame-card:active{transform:scale(.97)}',
    '.shop-frame-card.equipped{border-color:var(--accent);background:var(--accent-soft)}',
    '.shop-frame-card .sf-name{font-size:calc(13px*var(--fs));font-weight:700;line-height:1.2}',
    '.shop-price-tag{display:inline-flex;align-items:center;gap:3px;padding:2px 8px;border-radius:999px;font-size:calc(12px*var(--fs));font-weight:700;background:var(--saffron-soft);color:var(--saffron-ink)}',
    '.shop-price-tag.owned{background:var(--ok-soft);color:var(--ok)}',
    '.shop-price-tag.active{background:var(--accent);color:var(--accent-ink)}',
    '.shop-perks-list{display:flex;flex-direction:column;gap:8px;margin-bottom:8px}',
    '.shop-perk-card{border:1.5px solid var(--line);border-radius:18px;padding:12px 14px;background:var(--surface-2);display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:right;width:100%;color:var(--ink)}',
    '.shop-perk-card:hover{border-color:var(--accent-soft)}',
    '.missions-tbl-wrap{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--surface)}',
    '.missions-tbl{width:100%;border-collapse:collapse;font-size:calc(13.5px*var(--fs))}',
    '.missions-tbl th{background:var(--surface-2);color:var(--sub);font-weight:700;padding:9px 8px;text-align:right;border-bottom:1px solid var(--line)}',
    '.missions-tbl td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:middle}',
    '.missions-tbl tr:last-child td{border-bottom:0}',
    '.m-prog{font-size:calc(11.5px*var(--fs));color:var(--sub);margin-top:2px}',
    '.m-star-cell{white-space:nowrap;font-weight:700;color:var(--saffron-ink)}',
    '.m-done-badge{display:inline-block;padding:3px 9px;border-radius:999px;background:var(--ok-soft);color:var(--ok);font-size:calc(12px*var(--fs));font-weight:700;white-space:nowrap}',
    '.m-lock-badge{display:inline-block;padding:3px 9px;border-radius:999px;background:var(--surface-2);color:var(--sub);font-size:calc(12px*var(--fs));font-weight:600;white-space:nowrap}',
    '.shop-friend-pick{display:flex;flex-direction:column;gap:6px;max-height:210px;overflow-y:auto;margin:8px 0 12px}',
    '.shop-friend-item{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface-2);width:100%;text-align:right;color:var(--ink)}',
    '.shop-friend-item.selected{border-color:var(--accent);background:var(--accent-soft)}',
    '.shop-friend-item img{width:38px;height:38px;border-radius:50%;object-fit:cover;flex:0 0 auto}',
    '.shop-emoji-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:8px 0 12px}',
    '.shop-emoji-btn{border:1.5px solid var(--line);border-radius:12px;background:var(--surface-2);font-size:calc(24px*var(--fs));padding:6px 0;line-height:1.2}',
    '.shop-emoji-btn.selected{border-color:var(--accent);background:var(--accent-soft)}',
    '.shop-photo-prev{width:76px;height:76px;border-radius:50%;object-fit:cover;margin:8px auto;display:block;border:2px solid var(--accent)}'
  ].join('\n');

  var styleEl = document.createElement('style');
  styleEl.id = 'ourChatGamesStyle';
  styleEl.textContent = storeCss;
  document.head.appendChild(styleEl);

  var storeModalsHtml = ''
    + '<div id="gamesModal" class="modal-backdrop top" onclick="if(event.target===this)hideModal(\'gamesModal\')">'
    + '  <div class="modal-card" role="dialog" aria-modal="true" aria-label="المتجر">'
    + '    <div class="modal-hdr"><h3>المتجر</h3><button type="button" class="m-icon-btn x-btn" onclick="hideModal(\'gamesModal\')" aria-label="إغلاق"><i data-ic="close"></i></button></div>'
    + '    <div id="gmStepStore">'
    + '      <div class="store-balance-bar">'
    + '        <div><div style="font-size:calc(12.5px*var(--fs));opacity:.85">رصيدك في المتجر</div><div class="store-bal-num"><span>⭐</span><span id="storeStarsCount">0</span><span>نجمة</span></div></div>'
    + '        <button type="button" class="m-btn sm" onclick="scrollStoreTo(\'storeMissionsSection\')">🎯 جمع نجوم</button>'
    + '      </div>'
    + '      <div class="store-quick-nav">'
    + '        <button type="button" class="m-btn tonal sm" onclick="scrollStoreTo(\'storeGamesSection\')">🎮 الألعاب</button>'
    + '        <button type="button" class="m-btn tonal sm" onclick="scrollStoreTo(\'storeShopSection\')">🛍️ المميزات</button>'
    + '        <button type="button" class="m-btn tonal sm" onclick="scrollStoreTo(\'storeMissionsSection\')">📋 جدول المهام</button>'
    + '      </div>'
    + '      <div id="storeGamesSection">'
    + '        <div class="field-hint">البرامج والألعاب المتوفرة في المتجر:</div>'
    + '        <div id="storeGamesList" class="store-list"></div>'
    + '        <button type="button" class="m-btn lg full" id="btnChooseStoreGame" onclick="confirmStoreSelection()">اختيار</button>'
    + '      </div>'
    + '      <div id="storeShopSection">'
    + '        <div class="store-sec-hdr"><h4>🛍️ متجر المميزات بالنجوم</h4></div>'
    + '        <div class="shop-sub-h">إطارات صورتك الشخصية (تظهر للجميع)</div>'
    + '        <div id="storeFramesGrid" class="shop-frames-grid"></div>'
    + '        <div class="shop-sub-h">تخصيص الأصدقاء (يظهر لك أنت فقط)</div>'
    + '        <div id="storePerksList" class="shop-perks-list"></div>'
    + '      </div>'
    + '      <div id="storeMissionsSection">'
    + '        <div class="store-sec-hdr"><h4>📋 جدول المهام</h4><span id="storeClaimableBadge" class="temp-badge hidden"></span></div>'
    + '        <div class="field-hint">أنجز المهام واستلم نجومك لتشتري بها الإطارات ومميزات الأصدقاء:</div>'
    + '        <div id="storeMissionsWrap" class="missions-tbl-wrap"></div>'
    + '      </div>'
    + '    </div>'
    + '    <div id="gmStepShopAction" class="hidden">'
    + '      <div class="store-balance-bar" style="padding:8px 12px;margin-bottom:10px">'
    + '        <span id="shopActTitle" style="font-weight:700"></span>'
    + '        <span class="store-bal-num" style="font-size:calc(15px*var(--fs))"><span>⭐</span><span id="shopActStars">0</span></span>'
    + '      </div>'
    + '      <div class="field-hint">١) اختر الصديق من قائمتك:</div>'
    + '      <div id="shopFriendsPick" class="shop-friend-pick"></div>'
    + '      <div id="shopNickArea" class="hidden">'
    + '        <label for="i-shop-nick" style="margin-top:4px">٢) اكتب اللقب الخاص للصديق (يظهر لك أنت فقط):</label>'
    + '        <input id="i-shop-nick" maxlength="30" placeholder="مثال: أبو فلان…">'
    + '      </div>'
    + '      <div id="shopPhotoArea" class="hidden" style="text-align:center">'
    + '        <div class="field-hint" style="text-align:right">٢) اختر الصورة البديلة لهذا الصديق (تظهر لك أنت فقط):</div>'
    + '        <input type="file" id="i-shop-photo" accept="image/*" class="hidden" onchange="onShopPhotoSelected(this)">'
    + '        <img id="shopPhotoPreview" class="shop-photo-prev hidden" alt="">'
    + '        <button type="button" class="m-btn tonal full" onclick="document.getElementById(\'i-shop-photo\').click()">📷 اختيار صورة من الجهاز</button>'
    + '      </div>'
    + '      <div id="shopEmojiArea" class="hidden">'
    + '        <div class="field-hint">٢) اختر الإيموجي الذي يظهر بجانب اسم الصديق (لك أنت فقط):</div>'
    + '        <div id="shopEmojiGrid" class="shop-emoji-grid"></div>'
    + '      </div>'
    + '      <div class="msg" id="m-shop-act"></div>'
    + '      <button type="button" class="m-btn lg full" id="btnConfirmShopAct" onclick="confirmShopFriendAction(this)">شراء وتطبيق</button>'
    + '      <button type="button" class="m-btn danger-soft sm full hidden" id="btnResetShopAct" onclick="resetShopFriendOverride(this)">استعادة الأصل مجاناً</button>'
    + '      <button type="button" class="m-btn ghost full" onclick="showGamesStep(\'store\')">رجوع إلى المتجر</button>'
    + '    </div>'
    + '    <div id="gmStepModes" class="hidden">'
    + '      <div class="field-hint" id="gmSelectedGameLbl"></div>'
    + '      <button type="button" class="m-btn lg full" onclick="goToBotLevels()">اللعب مع شخص آلي</button>'
    + '      <button type="button" class="m-btn tonal lg full" onclick="openFriendsForGame()">اللعب مع الأصدقاء</button>'
    + '      <button type="button" class="m-btn ghost full" onclick="showGamesStep(\'store\')">رجوع إلى المتجر</button>'
    + '    </div>'
    + '    <div id="gmStepBotLevel" class="hidden">'
    + '      <div class="field-hint">اختر مستوى الصعوبة للروبوت الآلي:</div>'
    + '      <button type="button" class="m-btn success lg full" onclick="startSelectedBotGame(\'easy\')">سهل</button>'
    + '      <button type="button" class="m-btn tonal lg full" onclick="startSelectedBotGame(\'medium\')">متوسط</button>'
    + '      <button type="button" class="m-btn danger lg full" onclick="startSelectedBotGame(\'hard\')">صعب</button>'
    + '      <button type="button" class="m-btn ghost full" onclick="showGamesStep(\'modes\')">رجوع</button>'
    + '    </div>'
    + '    <div id="gmStepFriends" class="hidden">'
    + '      <div class="field-hint">اختر صديقاً لإرسال مشاركة اللعب إليه:</div>'
    + '      <div id="gmFriendsGameList" style="display:flex;flex-direction:column;gap:8px;margin:10px 0"></div>'
    + '      <button type="button" class="m-btn ghost full" onclick="showGamesStep(\'modes\')">رجوع</button>'
    + '    </div>'
    + '    <div id="gmStepRinging" class="hidden center-txt">'
    + '      <div class="modal-ic ring"><i data-ic="bell"></i></div>'
    + '      <h3 id="gmRingTitle" style="margin:6px 0">جارٍ الرنين على الصديق…</h3>'
    + '      <div class="ring-timer-pill" id="gmRingTimer">01:00</div>'
    + '      <p class="dlg-body" id="gmRingSub">لديه دقيقة واحدة للرد على الدعوة.</p>'
    + '      <button type="button" class="m-btn danger-soft full" onclick="cancelGameRing()">إلغاء الرنين</button>'
    + '    </div>'
    + '  </div>'
    + '</div>'

    /* XO Modal */
    + '<div id="xoPlayModal" class="modal-backdrop top">'
    + '  <div class="modal-card center-txt" role="dialog" aria-modal="true" aria-label="لعبة إكس أو">'
    + '    <div class="modal-hdr"><h3 id="xoTitle">إكس أو (X O)</h3><button type="button" class="m-icon-btn x-btn" onclick="exitXoGame()" aria-label="إغلاق"><i data-ic="close"></i></button></div>'
    + '    <div id="xoSubInfo" class="field-hint"></div>'
    + '    <div id="xoStatus" class="xo-status">دورك (X)</div>'
    + '    <div class="xo-board-wrap"><div id="xoBoard" class="xo-board"></div><svg id="xoWinSvg" class="xo-win-svg" viewBox="0 0 300 300"></svg></div>'
    + '    <div class="btn-pair" style="margin-top:12px">'
    + '      <button type="button" class="m-btn tonal" onclick="restartXoGame()">إعادة اللعب</button>'
    + '      <button type="button" class="m-btn ghost" onclick="exitXoGame()">خروج</button>'
    + '    </div>'
    + '  </div>'
    + '</div>'

    /* Snakes & Ladders Modal */
    + '<div id="slPlayModal" class="modal-backdrop top">'
    + '  <div class="modal-card center-txt" role="dialog" aria-modal="true" aria-label="السلم والثعبان">'
    + '    <div class="modal-hdr"><h3 id="slTitle">السلم والثعبان</h3><button type="button" class="m-icon-btn x-btn" onclick="exitSlGame()" aria-label="إغلاق"><i data-ic="close"></i></button></div>'
    + '    <div class="sl-legend"><span><i class="sl-dot" style="background:#1a5fd0"></i><b id="slP1Lbl">أنت: 1</b></span><span><i class="sl-dot" style="background:#c9302c"></i><b id="slP2Lbl">الروبوت: 1</b></span></div>'
    + '    <div id="slStatus" class="xo-status">دورك — ارمِ النرد</div>'
    + '    <div class="sl-wrap"><div id="slGrid" class="sl-grid"></div><svg id="slSvg" class="sl-svg" viewBox="0 0 500 500"></svg><div id="slTokens" class="sl-tokens"></div></div>'
    + '    <div class="sl-dice-row">'
    + '      <div id="slDiceFace" class="sl-dice-face">🎲</div>'
    + '      <button type="button" class="m-btn lg" id="slRollBtn" onclick="onSlRollClick()">ارمِ النرد</button>'
    + '    </div>'
    + '    <div class="btn-pair">'
    + '      <button type="button" class="m-btn tonal sm" onclick="restartSlGame()">إعادة اللعب</button>'
    + '      <button type="button" class="m-btn ghost sm" onclick="exitSlGame()">خروج</button>'
    + '    </div>'
    + '  </div>'
    + '</div>'

    /* UNO Modal */
    + '<div id="unoPlayModal" class="modal-backdrop top">'
    + '  <div class="modal-card center-txt" role="dialog" aria-modal="true" aria-label="لعبة أونو">'
    + '    <div class="modal-hdr"><h3 id="unoTitle">أونو (UNO)</h3><button type="button" class="m-icon-btn x-btn" onclick="exitUnoGame()" aria-label="إغلاق"><i data-ic="close"></i></button></div>'
    + '    <div class="uno-top"><span id="unoOppInfo">الخصم: 7 أوراق</span><span>اللون: <span id="unoColorBadge" class="uno-color-pill red">أحمر</span></span></div>'
    + '    <div id="unoStatus" class="xo-status">دورك</div>'
    + '    <div class="uno-table">'
    + '      <button type="button" class="uno-card back" id="unoDrawBtn" onclick="onUnoDrawClick()"><span>اسحب</span><span>+1</span></button>'
    + '      <div id="unoTopCardWrap"></div>'
    + '    </div>'
    + '    <div id="unoColorPicker" class="hidden">'
    + '      <div class="field-hint">اختر اللون الجديد:</div>'
    + '      <div class="uno-picker">'
    + '        <button type="button" class="m-btn sm" style="background:#d93025" onclick="unoPickWildColor(\'red\')">أحمر</button>'
    + '        <button type="button" class="m-btn sm" style="background:#1a5fd0" onclick="unoPickWildColor(\'blue\')">أزرق</button>'
    + '        <button type="button" class="m-btn sm" style="background:#1b8a3d" onclick="unoPickWildColor(\'green\')">أخضر</button>'
    + '        <button type="button" class="m-btn sm" style="background:#e09f1f;color:#16202c" onclick="unoPickWildColor(\'yellow\')">أصفر</button>'
    + '      </div>'
    + '    </div>'
    + '    <div class="field-hint">أوراقك (اضغط على الورقة المناسبة للعبها):</div>'
    + '    <div id="unoHand" class="uno-hand"></div>'
    + '    <div class="btn-pair" style="margin-top:8px">'
    + '      <button type="button" class="m-btn tonal sm" onclick="restartUnoGame()">إعادة اللعب</button>'
    + '      <button type="button" class="m-btn ghost sm" onclick="exitUnoGame()">خروج</button>'
    + '    </div>'
    + '  </div>'
    + '</div>';

  var wrap = document.createElement('div');
  wrap.id = 'ourChatGamesModalsWrap';
  wrap.innerHTML = storeModalsHtml;
  document.body.appendChild(wrap);
  if (typeof hydrateIcons === 'function') hydrateIcons(wrap);

  /* ---------- Register "الألعاب" in Chat Sidebar right under "السكرتير الخاص" (order: 2) ---------- */
  function registerGamesPlugin(){
    if(typeof registerChatPlugin === 'function'){
      registerChatPlugin({
        id: 'games_store',
        order: 3,
        getItem: function(){
          return {
            id: 'games_store_entry',
            chatId: 'games_store_entry',
            name: 'الألعاب',
            subtitle: 'المتجر: ألعاب • مميزات ⭐ • جدول المهام',
            avatar: GAMES_AVATAR,
            onclick: 'openGamesModal()'
          };
        }
      });
    }
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', registerGamesPlugin);
  }else{
    registerGamesPlugin();
  }
})();

/* =========================================================
   Store Catalog & Shared Invite / Ring Engine
   ========================================================= */
var STORE_GAMES_LIST = [
  { id: 'xo', title: 'إكس أو (X O)', subtitle: 'لعبة X و O مع خط الفوز ضد الروبوت أو الأصدقاء' },
  { id: 'uno', title: 'أونو (UNO)', subtitle: 'لعبة أوراق أونو الكلاسيكية بـ 4 ألوان ضد الروبوت أو الأصدقاء' },
  { id: 'snakes', title: 'السلم والثعبان', subtitle: 'لوحة 100 مربع مع نرد من 1 إلى 6 وسلالم وثعابين' }
];

var selectedGameType = 'xo';
var gmRingInterval = null;
var gmRingLeftSec = 60;
var gmRingingCode = null;
var gmPendingInvite = null;
var activeGameSessionId = null;

function gameTitleById(id){
  var g = STORE_GAMES_LIST.find(function(x){ return x.id === id; });
  return g ? g.title : 'إكس أو (X O)';
}

function renderStoreGamesList(){
  var box = $('storeGamesList');
  if(!box) return;
  if(!STORE_GAMES_LIST.some(function(g){return g.id === selectedGameType}) && STORE_GAMES_LIST.length){
    selectedGameType = STORE_GAMES_LIST[0].id;
  }
  box.innerHTML = STORE_GAMES_LIST.map(function(item){
    var isSel = (item.id === selectedGameType);
    return '<button type="button" class="store-app-card'+(isSel?' selected':'')+'" onclick="selectGameOption('+jsq(item.id)+')">'
      +'<div>'
      +'<div class="store-app-title">'+esc(item.title)+'</div>'
      +'<div class="store-app-sub">'+esc(item.subtitle)+'</div>'
      +'</div>'
      +'<span class="m-btn sm '+(isSel?'':'tonal')+'">'+(isSel?'محدد':'تحديد')+'</span>'
      +'</button>';
  }).join('');
}

function openGamesModal(section){
  if(typeof toggleMyProfile === 'function') toggleMyProfile(false);
  renderStoreGamesList();
  renderStoreShop();
  renderStoreMissions();
  refreshStarsUI();
  showGamesStep('store');
  showModal('gamesModal');
  if(section === 'missions'){
    setTimeout(function(){ scrollStoreTo('storeMissionsSection'); }, 120);
  }else if(section === 'shop'){
    setTimeout(function(){ scrollStoreTo('storeShopSection'); }, 120);
  }
}

function scrollStoreTo(id){
  var el = $(id);
  if(el && el.scrollIntoView){
    try{ el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }catch(e){ el.scrollIntoView(); }
  }
}

function showGamesStep(step){
  $('gmStepStore').classList.toggle('hidden', step !== 'store');
  $('gmStepModes').classList.toggle('hidden', step !== 'modes');
  $('gmStepBotLevel').classList.toggle('hidden', step !== 'bot');
  $('gmStepFriends').classList.toggle('hidden', step !== 'friends');
  $('gmStepRinging').classList.toggle('hidden', step !== 'ringing');
  if($('gmStepShopAction')) $('gmStepShopAction').classList.toggle('hidden', step !== 'shopAction');
}

function selectGameOption(gType){
  selectedGameType = gType || 'xo';
  renderStoreGamesList();
}

function confirmStoreSelection(){
  $('gmSelectedGameLbl').textContent = 'البرنامج المختار: ' + gameTitleById(selectedGameType);
  showGamesStep('modes');
}

function goToBotLevels(){
  showGamesStep('bot');
}

function startSelectedBotGame(level){
  if(selectedGameType === 'snakes') startBotSlGame(level);
  else if(selectedGameType === 'uno') startBotUnoGame(level);
  else startBotXoGame(level);
}

function openFriendsForGame(){
  var box = $('gmFriendsGameList');
  if(!box) return;
  if(!myFriends || !myFriends.length){
    box.innerHTML = '<div class="field-hint">لا يوجد أصدقاء مضافون حالياً.</div>';
    showGamesStep('friends');
    return;
  }
  box.innerHTML = myFriends.map(function(code){
    var nm = namesByCode[code] || code;
    var isOn = !!onlineCodes[code];
    var badge = isOn
      ? '<span class="temp-badge" style="background:var(--ok-soft);color:var(--ok)">متصل الآن</span>'
      : '<span class="temp-badge">غير متصل (سيرن له)</span>';
    return '<div class="member-row add"><img src="'+esc(getAvatar(code))+'" alt=""'+fallbackAvatarAttr(nm,code,false)+'>'
      +'<div style="flex:1;min-width:0"><div class="mr-name">'+esc(nm)+'</div><div>'+badge+'</div></div>'
      +'<button type="button" class="m-btn success sm" onclick="inviteFriendToGame('+jsq(code)+')">مشاركة</button></div>';
  }).join('');
  showGamesStep('friends');
}

function launchFriendGameByType(gameType, friendCode, sessId, isHost){
  if(gameType === 'snakes') startFriendSlGame(friendCode, sessId, isHost);
  else if(gameType === 'uno') startFriendUnoGame(friendCode, sessId, isHost);
  else startFriendXoGame(friendCode, sessId, isHost ? 'X' : 'O');
}

function inviteFriendToGame(friendCode){
  if(!friendCode || !me) return;
  var nm = namesByCode[friendCode] || friendCode;
  var isOn = !!onlineCodes[friendCode];
  var gType = selectedGameType || 'xo';
  var sessId = gType + '_' + Date.now() + '_' + Math.random().toString(36).slice(2,6);
  activeGameSessionId = sessId;
  sendOneOffSig(friendCode, {
    type: 'game_invite',
    game: gType,
    sessionId: sessId,
    fromCode: me.code,
    fromName: me.name || me.user
  });
  triggerPushNotification(friendCode, 'دعوة لعبة ' + gameTitleById(gType) + ' من ' + (me.name || me.user));

  if(isOn){
    toast('تم إرسال مشاركة ' + gameTitleById(gType) + ' إلى ' + nm + ' ✓', 'ok');
    hideModal('gamesModal');
    launchFriendGameByType(gType, friendCode, sessId, true);
  }else{
    startGameRingCountdown(friendCode, nm, sessId, gType);
  }
}

function startGameRingCountdown(friendCode, friendName, sessId, gType){
  stopGameRingInterval();
  gmRingingCode = friendCode;
  gmRingLeftSec = 60;
  activeGameSessionId = sessId;
  window._ringingGameType = gType || 'xo';
  $('gmRingTitle').textContent = 'جارٍ الرنين على ' + friendName + '…';
  $('gmRingSub').textContent = 'لديه دقيقة واحدة للرد على دعوة ' + gameTitleById(gType) + '، وإذا لم يرد عليك المحاولة مرة أخرى.';
  updateGmRingTimerText();
  showGamesStep('ringing');
  if(typeof startRingtone === 'function') startRingtone(false);
  gmRingInterval = setInterval(function(){
    gmRingLeftSec--;
    updateGmRingTimerText();
    if(gmRingLeftSec <= 0){
      stopGameRingInterval();
      sendOneOffSig(friendCode, {type: 'game_ring_timeout', sessionId: sessId});
      hideModal('gamesModal');
      toast('انتهت الدقيقة ولم يرد ' + friendName + '؛ يمكنك إرسال الدعوة مرة أخرى.', 'err');
    }
  }, 1000);
}

function updateGmRingTimerText(){
  var s = Math.max(0, gmRingLeftSec);
  var mm = String(Math.floor(s/60)).padStart(2,'0');
  var ss = String(s%60).padStart(2,'0');
  if($('gmRingTimer')) $('gmRingTimer').textContent = mm + ':' + ss;
}

function stopGameRingInterval(){
  if(gmRingInterval){ clearInterval(gmRingInterval); gmRingInterval = null; }
  if(typeof stopRingtone === 'function') stopRingtone();
  gmRingingCode = null;
}

function cancelGameRing(){
  if(gmRingingCode && activeGameSessionId){
    sendOneOffSig(gmRingingCode, {type: 'game_ring_cancel', sessionId: activeGameSessionId});
  }
  stopGameRingInterval();
  showGamesStep('friends');
}
if(typeof modalHooks !== 'undefined'){
  modalHooks.gamesModal = function(){ stopGameRingInterval(); };
}

/* =========================================================
   Incoming Realtime Signals for All 3 Games
   ========================================================= */
var _origHandleSigGames = typeof handleSig === 'function' ? handleSig : null;
handleSig = async function(data){
  if(data && data.type === 'game_invite'){
    gmPendingInvite = data;
    var gName = gameTitleById(data.game || 'xo');
    if(typeof startRingtone === 'function') startRingtone(true);
    var ok = await uiConfirm(
      'دعوة لعبة ' + gName,
      (data.fromName || data.fromCode || 'صديق') + ' يدعوك للعب ' + gName + '. هل تريد القبول؟',
      'قبول اللعب',
      false,
      'forum'
    );
    if(typeof stopRingtone === 'function') stopRingtone();
    if(ok && gmPendingInvite){
      var inv = gmPendingInvite; gmPendingInvite = null;
      activeGameSessionId = inv.sessionId;
      sendOneOffSig(inv.fromCode, {type: 'game_accept', game: inv.game || 'xo', sessionId: inv.sessionId, fromCode: me ? me.code : ''});
      launchFriendGameByType(inv.game || 'xo', inv.fromCode, inv.sessionId, false);
    }else if(gmPendingInvite){
      var inv2 = gmPendingInvite; gmPendingInvite = null;
      sendOneOffSig(inv2.fromCode, {type: 'game_decline', sessionId: inv2.sessionId});
    }
    return;
  }
  if(data && data.type === 'game_accept'){
    if(activeGameSessionId && data.sessionId === activeGameSessionId){
      stopGameRingInterval();
      hideModal('gamesModal');
      toast('قبل الصديق دعوة اللعب! ابدأ اللعب الآن ✓', 'ok');
      launchFriendGameByType(data.game || window._ringingGameType || 'xo', data.fromCode, data.sessionId, true);
    }
    return;
  }
  if(data && data.type === 'game_decline'){
    if(activeGameSessionId && data.sessionId === activeGameSessionId){
      stopGameRingInterval();
      showGamesStep('friends');
      toast('اعتذر الصديق عن اللعب الآن.', 'err');
    }
    return;
  }
  /* XO signals */
  if(data && data.type === 'game_move'){
    if(xoMode === 'friend' && xoGameSessionId && data.sessionId === xoGameSessionId){
      if(typeof data.index === 'number' && !xoOver && !xoBoardState[data.index]){
        xoBoardState[data.index] = data.symbol;
        xoTurn = (data.symbol === 'X') ? 'O' : 'X';
        checkXoGameEnd();
        renderXoBoard();
      }
    }
    return;
  }
  if(data && data.type === 'game_restart'){
    if(xoMode === 'friend' && xoGameSessionId && data.sessionId === xoGameSessionId){
      resetXoBoardOnly(); renderXoBoard();
    }
    return;
  }
  if(data && data.type === 'game_exit'){
    if(xoMode === 'friend' && xoGameSessionId && data.sessionId === xoGameSessionId){
      xoOver = true; $('xoStatus').textContent = 'غادر الطرف الآخر اللعبة.';
    }
    return;
  }
  /* Snakes & Ladders signals */
  if(data && data.type === 'sl_move'){
    if(slMode === 'friend' && slSessionId && data.sessionId === slSessionId){
      slApplyRemoteMove(data);
    }
    return;
  }
  if(data && data.type === 'sl_restart'){
    if(slMode === 'friend' && slSessionId && data.sessionId === slSessionId){
      slResetStateOnly(); renderSlBoardState();
    }
    return;
  }
  if(data && data.type === 'sl_exit'){
    if(slMode === 'friend' && slSessionId && data.sessionId === slSessionId){
      slOver = true; $('slStatus').textContent = 'غادر الطرف الآخر اللعبة.';
      if($('slRollBtn')) $('slRollBtn').disabled = true;
    }
    return;
  }
  /* UNO signals */
  if(data && data.type === 'uno_sync'){
    if(unoMode === 'friend' && unoSessionId && data.sessionId === unoSessionId){
      unoApplyRemoteState(data.state);
    }
    return;
  }
  if(data && data.type === 'uno_exit'){
    if(unoMode === 'friend' && unoSessionId && data.sessionId === unoSessionId){
      unoOver = true; $('unoStatus').textContent = 'غادر الطرف الآخر اللعبة.';
    }
    return;
  }
  if(_origHandleSigGames) return _origHandleSigGames(data);
};

/* =========================================================
   GAME 1: إكس أو (X O) — with winning strike-through line!
   ========================================================= */
var xoBoardState = ['','','','','','','','',''];
var xoTurn = 'X';
var xoMode = 'bot';
var xoBotLevel = 'easy';
var xoOver = false;
var xoWinLine = null;
var xoWinnerSym = null;
var xoFriendCode = null;
var xoGameSessionId = null;

function startBotXoGame(level){
  xoMode = 'bot';
  xoBotLevel = level || 'easy';
  xoFriendCode = null;
  xoGameSessionId = null;
  var lvlAr = level === 'hard' ? 'صعب' : (level === 'medium' ? 'متوسط' : 'سهل');
  $('xoTitle').textContent = 'إكس أو ضد الروبوت (' + lvlAr + ')';
  $('xoSubInfo').textContent = 'أنت (X) والروبوت (O)';
  hideModal('gamesModal');
  resetXoBoardOnly();
  showModal('xoPlayModal');
  renderXoBoard();
}

function startFriendXoGame(friendCode, sessId, mySymbol){
  xoMode = 'friend';
  xoFriendCode = friendCode;
  xoGameSessionId = sessId;
  window._myXoSymbol = mySymbol || 'X';
  var nm = namesByCode[friendCode] || friendCode;
  $('xoTitle').textContent = 'إكس أو مع ' + nm;
  $('xoSubInfo').textContent = 'رمزك: ' + window._myXoSymbol + ' | الصديق: ' + (window._myXoSymbol === 'X' ? 'O' : 'X');
  resetXoBoardOnly();
  showModal('xoPlayModal');
  renderXoBoard();
}

function resetXoBoardOnly(){
  xoBoardState = ['','','','','','','','',''];
  xoTurn = 'X';
  xoOver = false;
  xoWinLine = null;
  xoWinnerSym = null;
  if($('xoWinSvg')) $('xoWinSvg').innerHTML = '';
  updateXoTurnStatusText();
}

function updateXoTurnStatusText(){
  if(xoOver) return;
  if(xoMode === 'bot'){
    $('xoStatus').textContent = xoTurn === 'X' ? 'دورك (X)' : 'يفكر الروبوت (O)…';
  }else{
    var mySym = window._myXoSymbol || 'X';
    $('xoStatus').textContent = xoTurn === mySym ? ('دورك (' + mySym + ')') : ('بانتظار دور الخصم (' + xoTurn + ')…');
  }
}

function drawXoWinLine(line, winner){
  var svg = $('xoWinSvg');
  if(!svg) return;
  if(!line || line.length !== 3){ svg.innerHTML = ''; return; }
  var centers = [
    [48,48],[150,48],[252,48],
    [48,150],[150,150],[252,150],
    [48,252],[150,252],[252,252]
  ];
  var p1 = centers[line[0]], p2 = centers[line[2]];
  var dx = p2[0] - p1[0], dy = p2[1] - p1[1];
  var len = Math.sqrt(dx*dx + dy*dy) || 1;
  var ext = 24;
  var x1 = p1[0] - (dx/len)*ext, y1 = p1[1] - (dy/len)*ext;
  var x2 = p2[0] + (dx/len)*ext, y2 = p2[1] + (dy/len)*ext;
  var strokeColor = (winner === 'X') ? '#1a5fd0' : '#c9302c';
  svg.innerHTML = '<line class="xo-win-line" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+strokeColor+'"></line>';
}

function renderXoBoard(){
  var el = $('xoBoard');
  if(!el) return;
  el.innerHTML = xoBoardState.map(function(val, idx){
    var isWinCell = !!(xoWinLine && xoWinLine.indexOf(idx) >= 0);
    var cls = 'xo-cell' + (val === 'X' ? ' x' : (val === 'O' ? ' o' : '')) + (isWinCell ? ' win' : '');
    return '<button type="button" class="'+cls+'" onclick="onXoCellClick('+idx+')">'+esc(val)+'</button>';
  }).join('');
  drawXoWinLine(xoWinLine, xoWinnerSym);
  updateXoTurnStatusText();
}

function onXoCellClick(idx){
  if(xoOver || xoBoardState[idx]) return;
  if(xoMode === 'bot'){
    if(xoTurn !== 'X') return;
    xoBoardState[idx] = 'X';
    xoTurn = 'O';
    checkXoGameEnd();
    renderXoBoard();
    if(!xoOver){
      setTimeout(function(){
        if(xoOver) return;
        var botIdx = pickBotMove(xoBotLevel);
        if(botIdx >= 0){
          xoBoardState[botIdx] = 'O';
          xoTurn = 'X';
          checkXoGameEnd();
          renderXoBoard();
        }
      }, 280);
    }
  }else if(xoMode === 'friend'){
    var mySym = window._myXoSymbol || 'X';
    if(xoTurn !== mySym) return;
    xoBoardState[idx] = mySym;
    xoTurn = (mySym === 'X') ? 'O' : 'X';
    checkXoGameEnd();
    renderXoBoard();
    if(xoFriendCode && xoGameSessionId){
      sendOneOffSig(xoFriendCode, {type: 'game_move', sessionId: xoGameSessionId, index: idx, symbol: mySym});
    }
  }
}

function getWinnerXoInfo(b){
  var lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for(var i=0;i<lines.length;i++){
    var a=lines[i][0],c=lines[i][1],d=lines[i][2];
    if(b[a] && b[a]===b[c] && b[a]===b[d]) return {winner: b[a], line: lines[i]};
  }
  if(b.every(function(x){return !!x})) return {winner: 'draw', line: null};
  return null;
}

function getWinnerXo(b){
  var res = getWinnerXoInfo(b);
  return res ? res.winner : null;
}

function checkXoGameEnd(){
  var res = getWinnerXoInfo(xoBoardState);
  if(!res) return;
  xoOver = true;
  xoWinLine = res.line;
  xoWinnerSym = res.winner;
  if(res.winner === 'draw'){
    $('xoStatus').textContent = 'تعادل!';
  }else if(xoMode === 'bot'){
    $('xoStatus').textContent = res.winner === 'X' ? 'مبروك! فزت (X) 🎉' : 'فاز الروبوت (O)';
    if(typeof tone === 'function' && soundOn()) tone(res.winner==='X'?880:330, 0, 0.22, 0.12);
    if(res.winner === 'X') recordStoreGameWin();
  }else{
    var mySym = window._myXoSymbol || 'X';
    $('xoStatus').textContent = res.winner === mySym ? ('مبروك! فزت (' + mySym + ') 🎉') : ('فاز الخصم (' + res.winner + ')');
    if(res.winner === mySym) recordStoreGameWin();
  }
}

function findImmediateWinMove(b, sym){
  for(var i=0;i<9;i++){
    if(!b[i]){
      b[i]=sym;
      var win=(getWinnerXo(b)===sym);
      b[i]='';
      if(win) return i;
    }
  }
  return -1;
}

function minimaxXo(b, isMax){
  var w = getWinnerXo(b);
  if(w === 'O') return 10;
  if(w === 'X') return -10;
  if(w === 'draw') return 0;
  if(isMax){
    var best = -999;
    for(var i=0;i<9;i++){
      if(!b[i]){ b[i]='O'; best = Math.max(best, minimaxXo(b, false)); b[i]=''; }
    }
    return best;
  }else{
    var bestMin = 999;
    for(var j=0;j<9;j++){
      if(!b[j]){ b[j]='X'; bestMin = Math.min(bestMin, minimaxXo(b, true)); b[j]=''; }
    }
    return bestMin;
  }
}

function pickBotMove(level){
  var empty = [];
  for(var i=0;i<9;i++) if(!xoBoardState[i]) empty.push(i);
  if(!empty.length) return -1;
  if(level === 'easy') return empty[Math.floor(Math.random()*empty.length)];
  if(level === 'medium'){
    var winM = findImmediateWinMove(xoBoardState, 'O');
    if(winM >= 0) return winM;
    var blockM = findImmediateWinMove(xoBoardState, 'X');
    if(blockM >= 0 && Math.random() < 0.72) return blockM;
    return empty[Math.floor(Math.random()*empty.length)];
  }
  var bestScore = -999, bestMove = empty[0];
  for(var k=0;k<empty.length;k++){
    var idx = empty[k];
    xoBoardState[idx] = 'O';
    var sc = minimaxXo(xoBoardState, false);
    xoBoardState[idx] = '';
    if(sc > bestScore){ bestScore = sc; bestMove = idx; }
  }
  return bestMove;
}

function restartXoGame(){
  resetXoBoardOnly();
  renderXoBoard();
  if(xoMode === 'friend' && xoFriendCode && xoGameSessionId){
    sendOneOffSig(xoFriendCode, {type: 'game_restart', sessionId: xoGameSessionId});
  }
}

function exitXoGame(){
  if(xoMode === 'friend' && xoFriendCode && xoGameSessionId){
    sendOneOffSig(xoFriendCode, {type: 'game_exit', sessionId: xoGameSessionId});
  }
  xoOver = true;
  hideModal('xoPlayModal');
}

/* =========================================================
   GAME 2: السلم والثعبان (Snakes & Ladders — 100 Squares)
   ========================================================= */
var SL_LADDERS = { 4:25, 13:46, 33:49, 42:63, 50:69, 62:81, 74:92 };
var SL_SNAKES  = { 27:5, 40:3, 43:18, 54:31, 66:45, 76:58, 89:53, 99:41 };
var DICE_FACES = ['','⚀','⚁','⚂','⚃','⚄','⚅'];

var slMode = 'bot', slBotLevel = 'easy', slFriendCode = null, slSessionId = null, slMyPlayer = 1;
var slPos = {1:1, 2:1}, slTurn = 1, slOver = false, slRolling = false, slBoardBuilt = false;

function slCellCoords(num){
  num = Math.max(1, Math.min(100, num));
  var rowFromBottom = Math.floor((num - 1) / 10);
  var colInRow = (num - 1) % 10;
  var col = (rowFromBottom % 2 === 0) ? colInRow : (9 - colInRow);
  var row = 9 - rowFromBottom;
  return { x: col * 50 + 25, y: row * 50 + 25, xPct: col * 10 + 5, yPct: row * 10 + 5 };
}

function buildSlBoardOnce(){
  if(slBoardBuilt) return;
  slBoardBuilt = true;
  var grid = $('slGrid');
  if(!grid) return;
  var html = '';
  for(var row = 0; row < 10; row++){
    var rowFromBottom = 9 - row;
    for(var col = 0; col < 10; col++){
      var num = (rowFromBottom % 2 === 0) ? (rowFromBottom * 10 + col + 1) : (rowFromBottom * 10 + (9 - col) + 1);
      var alt = ((row + col) % 2 === 1) ? ' alt' : '';
      var goal = (num === 100) ? ' goal' : '';
      html += '<div class="sl-cell'+alt+goal+'">' + num + '</div>';
    }
  }
  grid.innerHTML = html;

  var svg = $('slSvg');
  if(!svg) return;
  var shapes = '';
  // Draw Ladders
  Object.keys(SL_LADDERS).forEach(function(k){
    var a = slCellCoords(+k), b = slCellCoords(SL_LADDERS[k]);
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx*dx + dy*dy) || 1;
    var nx = (-dy / len) * 6, ny = (dx / len) * 6;
    shapes += '<line x1="'+(a.x+nx)+'" y1="'+(a.y+ny)+'" x2="'+(b.x+nx)+'" y2="'+(b.y+ny)+'" stroke="#1b8a3d" stroke-width="3.2" stroke-linecap="round"/>';
    shapes += '<line x1="'+(a.x-nx)+'" y1="'+(a.y-ny)+'" x2="'+(b.x-nx)+'" y2="'+(b.y-ny)+'" stroke="#1b8a3d" stroke-width="3.2" stroke-linecap="round"/>';
    var steps = Math.max(3, Math.floor(len / 20));
    for(var s = 1; s < steps; s++){
      var t = s / steps;
      var rx = a.x + dx * t, ry = a.y + dy * t;
      shapes += '<line x1="'+(rx+nx)+'" y1="'+(ry+ny)+'" x2="'+(rx-nx)+'" y2="'+(ry-ny)+'" stroke="#27a84f" stroke-width="2.4"/>';
    }
  });
  // Draw Snakes
  Object.keys(SL_SNAKES).forEach(function(k){
    var a = slCellCoords(+k), b = slCellCoords(SL_SNAKES[k]);
    var mx = (a.x + b.x)/2, my = (a.y + b.y)/2;
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx*dx + dy*dy) || 1;
    var cx1 = a.x + dx*0.25 + (-dy/len)*20, cy1 = a.y + dy*0.25 + (dx/len)*20;
    var cx2 = a.x + dx*0.75 - (-dy/len)*20, cy2 = a.y + dy*0.75 - (dx/len)*20;
    shapes += '<path d="M '+a.x+' '+a.y+' C '+cx1+' '+cy1+', '+cx2+' '+cy2+', '+b.x+' '+b.y+'" fill="none" stroke="#d93025" stroke-width="4.5" stroke-linecap="round" opacity="0.88"/>';
    shapes += '<circle cx="'+a.x+'" cy="'+a.y+'" r="6" fill="#a81c14"/>';
    shapes += '<circle cx="'+(a.x-2)+'" cy="'+(a.y-1)+'" r="1.5" fill="#fff"/><circle cx="'+(a.x+2)+'" cy="'+(a.y-1)+'" r="1.5" fill="#fff"/>';
  });
  svg.innerHTML = shapes;
}

function startBotSlGame(level){
  slMode = 'bot';
  slBotLevel = level || 'easy';
  slFriendCode = null;
  slSessionId = null;
  slMyPlayer = 1;
  var lvlAr = level === 'hard' ? 'صعب' : (level === 'medium' ? 'متوسط' : 'سهل');
  $('slTitle').textContent = 'السلم والثعبان ضد الروبوت (' + lvlAr + ')';
  hideModal('gamesModal');
  buildSlBoardOnce();
  slResetStateOnly();
  showModal('slPlayModal');
  renderSlBoardState();
}

function startFriendSlGame(friendCode, sessId, isHost){
  slMode = 'friend';
  slFriendCode = friendCode;
  slSessionId = sessId;
  slMyPlayer = isHost ? 1 : 2;
  var nm = namesByCode[friendCode] || friendCode;
  $('slTitle').textContent = 'السلم والثعبان مع ' + nm;
  buildSlBoardOnce();
  slResetStateOnly();
  showModal('slPlayModal');
  renderSlBoardState();
}

function slResetStateOnly(){
  slPos = {1:1, 2:1};
  slTurn = 1;
  slOver = false;
  slRolling = false;
  if($('slDiceFace')) $('slDiceFace').textContent = '🎲';
}

function renderSlBoardState(statusOverride){
  var p1Name = (slMode === 'bot') ? 'أنت' : (slMyPlayer === 1 ? 'أنت' : (namesByCode[slFriendCode] || 'الخصم'));
  var p2Name = (slMode === 'bot') ? 'الروبوت' : (slMyPlayer === 2 ? 'أنت' : (namesByCode[slFriendCode] || 'الخصم'));
  $('slP1Lbl').textContent = p1Name + ': ' + slPos[1];
  $('slP2Lbl').textContent = p2Name + ': ' + slPos[2];

  var c1 = slCellCoords(slPos[1]), c2 = slCellCoords(slPos[2]);
  var same = (slPos[1] === slPos[2]);
  var tBox = $('slTokens');
  if(tBox){
    tBox.innerHTML = ''
      + '<div class="sl-pawn p1" style="left:'+(c1.xPct-(same?1.8:0))+'%;top:'+c1.yPct+'%">1</div>'
      + '<div class="sl-pawn p2" style="left:'+(c2.xPct+(same?1.8:0))+'%;top:'+c2.yPct+'%">2</div>';
  }
  if(statusOverride){
    $('slStatus').textContent = statusOverride;
  }else if(!slOver){
    if(slMode === 'bot'){
      $('slStatus').textContent = (slTurn === 1) ? 'دورك — ارمِ النرد 🎲' : 'دور الروبوت…';
    }else{
      $('slStatus').textContent = (slTurn === slMyPlayer) ? 'دورك — ارمِ النرد 🎲' : 'بانتظار رمية الخصم…';
    }
  }
  var btn = $('slRollBtn');
  if(btn){
    btn.disabled = slOver || slRolling || (slMode === 'bot' ? slTurn !== 1 : slTurn !== slMyPlayer);
  }
}

function slRollNumber(forBot){
  if(forBot && slMode === 'bot'){
    if(slBotLevel === 'easy') return Math.random() < 0.35 ? (Math.floor(Math.random()*3)+1) : (Math.floor(Math.random()*6)+1);
    if(slBotLevel === 'hard') return Math.random() < 0.35 ? (Math.floor(Math.random()*3)+4) : (Math.floor(Math.random()*6)+1);
  }
  return Math.floor(Math.random() * 6) + 1;
}

function executeSlTurn(playerNum, forcedRoll){
  if(slOver || slRolling) return;
  slRolling = true;
  renderSlBoardState();
  var ticks = 0;
  var roll = forcedRoll || slRollNumber(playerNum === 2 && slMode === 'bot');
  var anim = setInterval(function(){
    ticks++;
    $('slDiceFace').textContent = DICE_FACES[Math.floor(Math.random()*6)+1];
    if(ticks >= 6){
      clearInterval(anim);
      $('slDiceFace').textContent = DICE_FACES[roll];
      var oldP = slPos[playerNum];
      var nextP = Math.min(100, oldP + roll);
      var msg = (playerNum === slMyPlayer ? 'رميت ' : 'رمى الخصم ') + roll;
      if(SL_LADDERS[nextP]){
        var climbed = SL_LADDERS[nextP];
        msg += ' — سلم! صعود إلى ' + climbed + ' 🪜';
        nextP = climbed;
        if(typeof tone === 'function' && soundOn()) tone(784, 0, 0.16, 0.1);
      }else if(SL_SNAKES[nextP]){
        var slid = SL_SNAKES[nextP];
        msg += ' — ثعبان! نزول إلى ' + slid + ' 🐍';
        nextP = slid;
        if(typeof tone === 'function' && soundOn()) tone(260, 0, 0.2, 0.1);
      }
      slPos[playerNum] = nextP;
      slRolling = false;
      if(nextP >= 100){
        slOver = true;
        var iWon = (playerNum === slMyPlayer);
        renderSlBoardState(iWon ? 'مبروك! وصلت إلى 100 وفزت 🎉' : 'وصل الخصم إلى 100 وفاز!');
        if(iWon) recordStoreGameWin();
      }else{
        var nextTurn = (roll === 6) ? playerNum : (playerNum === 1 ? 2 : 1);
        if(roll === 6) msg += ' (دور إضافي!)';
        slTurn = nextTurn;
        renderSlBoardState(msg);
      }
      if(slMode === 'friend' && forcedRoll == null && slFriendCode && slSessionId){
        sendOneOffSig(slFriendCode, { type: 'sl_move', sessionId: slSessionId, player: playerNum, roll: roll });
      }
      if(!slOver && slMode === 'bot' && slTurn === 2){
        setTimeout(function(){ executeSlTurn(2, null); }, 750);
      }
    }
  }, 65);
}

function onSlRollClick(){
  if(slOver || slRolling) return;
  if(slMode === 'bot' && slTurn !== 1) return;
  if(slMode === 'friend' && slTurn !== slMyPlayer) return;
  executeSlTurn(slMyPlayer, null);
}

function slApplyRemoteMove(data){
  if(!data || typeof data.roll !== 'number') return;
  executeSlTurn(data.player, data.roll);
}

function restartSlGame(){
  slResetStateOnly();
  renderSlBoardState();
  if(slMode === 'friend' && slFriendCode && slSessionId){
    sendOneOffSig(slFriendCode, { type: 'sl_restart', sessionId: slSessionId });
  }
}

function exitSlGame(){
  if(slMode === 'friend' && slFriendCode && slSessionId){
    sendOneOffSig(slFriendCode, { type: 'sl_exit', sessionId: slSessionId });
  }
  slOver = true;
  hideModal('slPlayModal');
}

/* =========================================================
   GAME 3: أونو (UNO) — Full playable card game vs Bot or Friend
   ========================================================= */
var UNO_COLORS = ['red','blue','green','yellow'];
var UNO_COLOR_AR = { red:'أحمر', blue:'أزرق', green:'أخضر', yellow:'أصفر' };
var unoMode = 'bot', unoBotLevel = 'easy', unoFriendCode = null, unoSessionId = null, unoMyIdx = 0;
var unoDeck = [], unoHands = [[], []], unoDiscard = [], unoActiveColor = 'red', unoTurn = 0, unoOver = false;
var unoPendingWildCardIdx = -1;

function buildUnoDeck(){
  var d = [];
  UNO_COLORS.forEach(function(col){
    d.push({ color: col, val: '0' });
    ['1','2','3','4','5','6','7','8','9','⊘','⇄','+2'].forEach(function(v){
      d.push({ color: col, val: v });
      d.push({ color: col, val: v });
    });
  });
  for(var i = 0; i < 4; i++){
    d.push({ color: 'wild', val: '🎨' });
    d.push({ color: 'wild', val: '+4' });
  }
  for(var j = d.length - 1; j > 0; j--){
    var k = Math.floor(Math.random() * (j + 1));
    var tmp = d[j]; d[j] = d[k]; d[k] = tmp;
  }
  return d;
}

function unoDrawFromDeck(){
  if(!unoDeck.length){
    if(unoDiscard.length > 1){
      var top = unoDiscard.pop();
      unoDeck = unoDiscard.slice();
      unoDiscard = [top];
      for(var j = unoDeck.length - 1; j > 0; j--){
        var k = Math.floor(Math.random() * (j + 1));
        var t = unoDeck[j]; unoDeck[j] = unoDeck[k]; unoDeck[k] = t;
      }
    }else{
      unoDeck = buildUnoDeck();
    }
  }
  return unoDeck.pop();
}

function initNewUnoMatch(){
  unoDeck = buildUnoDeck();
  unoHands = [[], []];
  for(var i = 0; i < 7; i++){
    unoHands[0].push(unoDrawFromDeck());
    unoHands[1].push(unoDrawFromDeck());
  }
  var first = unoDrawFromDeck();
  while(first.color === 'wild' || first.val === '+2' || first.val === '⊘' || first.val === '⇄'){
    unoDeck.unshift(first);
    first = unoDrawFromDeck();
  }
  unoDiscard = [first];
  unoActiveColor = first.color;
  unoTurn = 0;
  unoOver = false;
  unoPendingWildCardIdx = -1;
}

function startBotUnoGame(level){
  unoMode = 'bot';
  unoBotLevel = level || 'easy';
  unoFriendCode = null;
  unoSessionId = null;
  unoMyIdx = 0;
  var lvlAr = level === 'hard' ? 'صعب' : (level === 'medium' ? 'متوسط' : 'سهل');
  $('unoTitle').textContent = 'أونو ضد الروبوت (' + lvlAr + ')';
  hideModal('gamesModal');
  initNewUnoMatch();
  showModal('unoPlayModal');
  renderUnoUI();
}

function startFriendUnoGame(friendCode, sessId, isHost){
  unoMode = 'friend';
  unoFriendCode = friendCode;
  unoSessionId = sessId;
  unoMyIdx = isHost ? 0 : 1;
  var nm = namesByCode[friendCode] || friendCode;
  $('unoTitle').textContent = 'أونو مع ' + nm;
  showModal('unoPlayModal');
  if(isHost){
    initNewUnoMatch();
    renderUnoUI();
    unoSendStateToFriend();
  }else{
    unoOver = false;
    $('unoStatus').textContent = 'جارٍ توزيع الأوراق…';
  }
}

function unoSendStateToFriend(){
  if(unoMode !== 'friend' || !unoFriendCode || !unoSessionId) return;
  sendOneOffSig(unoFriendCode, {
    type: 'uno_sync',
    sessionId: unoSessionId,
    state: {
      deck: unoDeck,
      hands: unoHands,
      discard: unoDiscard,
      activeColor: unoActiveColor,
      turn: unoTurn,
      over: unoOver
    }
  });
}

function unoApplyRemoteState(st){
  if(!st) return;
  unoDeck = st.deck || [];
  unoHands = st.hands || [[],[]];
  unoDiscard = st.discard || [];
  unoActiveColor = st.activeColor || 'red';
  unoTurn = st.turn || 0;
  unoOver = !!st.over;
  unoPendingWildCardIdx = -1;
  renderUnoUI();
}

function isUnoCardPlayable(card){
  if(!card || !unoDiscard.length) return false;
  if(card.color === 'wild') return true;
  var top = unoDiscard[unoDiscard.length - 1];
  return card.color === unoActiveColor || card.val === top.val;
}

function renderUnoUI(){
  var oppIdx = (unoMyIdx === 0) ? 1 : 0;
  var myHand = unoHands[unoMyIdx] || [];
  var oppHand = unoHands[oppIdx] || [];
  var oppName = (unoMode === 'bot') ? 'الروبوت' : (namesByCode[unoFriendCode] || 'الخصم');
  $('unoOppInfo').textContent = oppName + ': ' + oppHand.length + ' أوراق' + (oppHand.length === 1 ? ' (أونو!)' : '');
  var cb = $('unoColorBadge');
  cb.className = 'uno-color-pill ' + unoActiveColor;
  cb.textContent = UNO_COLOR_AR[unoActiveColor] || unoActiveColor;

  var top = unoDiscard[unoDiscard.length - 1];
  $('unoTopCardWrap').innerHTML = top
    ? '<div class="uno-card ' + (top.color === 'wild' ? unoActiveColor : top.color) + '">' + esc(top.val) + '</div>'
    : '';

  $('unoColorPicker').classList.toggle('hidden', unoPendingWildCardIdx < 0);

  var isMyTurn = (!unoOver && unoTurn === unoMyIdx && unoPendingWildCardIdx < 0);
  $('unoDrawBtn').disabled = !isMyTurn;

  if(unoOver){
    if(myHand.length === 0) $('unoStatus').textContent = 'مبروك! خلّصت أوراقك وفزت في أونو 🎉';
    else if(oppHand.length === 0) $('unoStatus').textContent = 'فاز ' + oppName + ' في أونو!';
  }else if(unoPendingWildCardIdx >= 0){
    $('unoStatus').textContent = 'اختر اللون الجديد';
  }else{
    $('unoStatus').textContent = isMyTurn ? 'دورك — العب ورقة أو اسحب' : ('دور ' + oppName + '…');
  }

  $('unoHand').innerHTML = myHand.map(function(card, idx){
    var can = isMyTurn && isUnoCardPlayable(card);
    var cls = 'uno-card ' + card.color + (can ? ' playable' : ' dim');
    return '<button type="button" class="'+cls+'" '+(can?'':'disabled')+' onclick="onUnoCardClick('+idx+')">'+esc(card.val)+'</button>';
  }).join('');
}

function onUnoCardClick(idx){
  if(unoOver || unoTurn !== unoMyIdx || unoPendingWildCardIdx >= 0) return;
  var card = unoHands[unoMyIdx][idx];
  if(!card || !isUnoCardPlayable(card)) return;
  if(card.color === 'wild'){
    unoPendingWildCardIdx = idx;
    renderUnoUI();
    return;
  }
  unoCommitPlay(unoMyIdx, idx, card.color);
}

function unoPickWildColor(chosenColor){
  if(unoPendingWildCardIdx < 0) return;
  var idx = unoPendingWildCardIdx;
  unoPendingWildCardIdx = -1;
  unoCommitPlay(unoMyIdx, idx, chosenColor);
}

function unoCommitPlay(playerIdx, cardIdx, chosenColor){
  var hand = unoHands[playerIdx];
  var card = hand.splice(cardIdx, 1)[0];
  unoDiscard.push(card);
  unoActiveColor = (card.color === 'wild') ? (chosenColor || 'red') : card.color;
  var oppIdx = (playerIdx === 0) ? 1 : 0;

  if(hand.length === 1){
    toast((playerIdx === unoMyIdx ? 'أنت' : 'الخصم') + ': أونو! 🃏', 'ok');
  }
  if(hand.length === 0){
    unoOver = true;
    renderUnoUI();
    if(unoMode === 'friend') unoSendStateToFriend();
    if(playerIdx === unoMyIdx) recordStoreGameWin();
    return;
  }

  // Apply special card effects (2-player UNO: Skip & Reverse both skip opponent's turn!)
  if(card.val === '+2'){
    unoHands[oppIdx].push(unoDrawFromDeck(), unoDrawFromDeck());
    unoTurn = playerIdx; // opponent skipped after drawing 2
  }else if(card.val === '+4'){
    for(var k = 0; k < 4; k++) unoHands[oppIdx].push(unoDrawFromDeck());
    unoTurn = playerIdx; // opponent skipped after drawing 4
  }else if(card.val === '⊘' || card.val === '⇄'){
    unoTurn = playerIdx; // plays again
  }else{
    unoTurn = oppIdx;
  }

  renderUnoUI();
  if(unoMode === 'friend') unoSendStateToFriend();
  if(!unoOver && unoMode === 'bot' && unoTurn === 1){
    setTimeout(unoBotPlayStep, 650);
  }
}

function onUnoDrawClick(){
  if(unoOver || unoTurn !== unoMyIdx || unoPendingWildCardIdx >= 0) return;
  unoHands[unoMyIdx].push(unoDrawFromDeck());
  unoTurn = (unoMyIdx === 0) ? 1 : 0;
  renderUnoUI();
  if(unoMode === 'friend') unoSendStateToFriend();
  if(!unoOver && unoMode === 'bot' && unoTurn === 1){
    setTimeout(unoBotPlayStep, 650);
  }
}

function unoPickBestBotColor(hand){
  var counts = { red:0, blue:0, green:0, yellow:0 };
  hand.forEach(function(c){ if(counts[c.color] != null) counts[c.color]++; });
  var best = 'red', max = -1;
  UNO_COLORS.forEach(function(col){ if(counts[col] > max){ max = counts[col]; best = col; } });
  return best;
}

function unoBotPlayStep(){
  if(unoOver || unoMode !== 'bot' || unoTurn !== 1) return;
  var hand = unoHands[1];
  var playable = [];
  for(var i = 0; i < hand.length; i++){
    if(isUnoCardPlayable(hand[i])) playable.push(i);
  }
  if(!playable.length){
    hand.push(unoDrawFromDeck());
    unoTurn = 0;
    renderUnoUI();
    return;
  }
  var pickIdx = playable[0];
  if(unoBotLevel === 'easy'){
    pickIdx = playable[Math.floor(Math.random() * playable.length)];
  }else{
    // Medium/Hard: prefer action cards (+4, +2, skip, reverse) or color matches over wilds
    var scored = playable.map(function(idx){
      var c = hand[idx], sc = 1;
      if(c.val === '+4') sc = (unoBotLevel === 'hard' && unoHands[0].length <= 3) ? 10 : 4;
      else if(c.val === '+2') sc = 8;
      else if(c.val === '⊘' || c.val === '⇄') sc = 7;
      else if(c.color !== 'wild') sc = 5;
      else sc = 2;
      return { idx: idx, sc: sc };
    });
    scored.sort(function(a,b){ return b.sc - a.sc; });
    pickIdx = scored[0].idx;
  }
  var chosenColor = (unoBotLevel === 'easy')
    ? UNO_COLORS[Math.floor(Math.random()*4)]
    : unoPickBestBotColor(hand);
  unoCommitPlay(1, pickIdx, chosenColor);
}

function restartUnoGame(){
  if(unoMode === 'bot'){
    initNewUnoMatch();
    renderUnoUI();
  }else if(unoMode === 'friend'){
    initNewUnoMatch();
    renderUnoUI();
    unoSendStateToFriend();
  }
}

function exitUnoGame(){
  if(unoMode === 'friend' && unoFriendCode && unoSessionId){
    sendOneOffSig(unoFriendCode, { type: 'uno_exit', sessionId: unoSessionId });
  }
  unoOver = true;
  hideModal('unoPlayModal');
}
/* =========================================================
   STARS, SHOP (Frames & Friend Perks) & MISSIONS TABLE
   ========================================================= */
var STORE_FRAME_PRICES = [
  { id: 'none',    label: 'بدون إطار',  price: 0 },
  { id: 'emerald', label: 'زمردي',      price: 25 },
  { id: 'gold',    label: 'دائرة ذهبية', price: 40 },
  { id: 'stars',   label: 'نجوم',       price: 55 },
  { id: 'rainbow', label: 'ملوّن',      price: 70 },
  { id: 'hearts',  label: 'قلوب',       price: 85 }
];

var STORE_FRIEND_PERKS = [
  { id: 'emoji', label: 'إعطاء إيموجي لصديق',     sub: 'تختار صديقاً وتضع إيموجي مميز بجانب اسمه (لك أنت فقط)', price: 20, icon: '👑' },
  { id: 'nick',  label: 'تغيير لقب صديق',         sub: 'تختار صديقاً وتعطيه لقباً خاصاً يظهر لك أنت فقط',      price: 30, icon: '✏️' },
  { id: 'photo', label: 'رفع صورة خاصة لصديق',    sub: 'تختار صديقاً وترفع له صورة بديلة تظهر لك أنت فقط',     price: 50, icon: '📷' }
];

var STORE_FRIEND_EMOJIS = ['👑','🔥','⭐','❤️','💎','😎','🦁','🌹','🏆','💫','⚡','🎯'];

function _stUser(){ return (typeof me !== 'undefined' && me && me.user) ? me.user : ''; }
function _todayKey(){
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}

function getUserStars(){
  var u = _stUser(); if(!u) return 0;
  var n = parseInt(lsGet('ourchat_stars_' + u) || '0', 10);
  return isNaN(n) || n < 0 ? 0 : n;
}
function setUserStars(val){
  var u = _stUser(); if(!u) return;
  val = Math.max(0, Math.floor(val || 0));
  lsSet('ourchat_stars_' + u, String(val));
  refreshStarsUI();
}
function addUserStars(delta){
  setUserStars(getUserStars() + delta);
}

function getGamesWonCount(){
  var u = _stUser(); if(!u) return 0;
  var n = parseInt(lsGet('ourchat_games_won_' + u) || '0', 10);
  return isNaN(n) || n < 0 ? 0 : n;
}
function recordStoreGameWin(){
  var u = _stUser(); if(!u || isGuestMode) return;
  var next = getGamesWonCount() + 1;
  lsSet('ourchat_games_won_' + u, String(next));
  refreshStarsUI();
  var claimable = countClaimableMissions();
  if(claimable > 0 && typeof toast === 'function'){
    toast('لديك مهمة مكتملة في جدول المهام! استلم نجومك ⭐', 'ok', {
      action: 'المهام',
      onAction: function(){ openGamesModal('missions'); }
    });
  }
}

function getUnlockedFramesMap(){
  var u = _stUser(), map = { none: true };
  if(!u) return map;
  try{
    var saved = JSON.parse(lsGet('ourchat_unlocked_frames_' + u) || '{}');
    if(saved && typeof saved === 'object') Object.keys(saved).forEach(function(k){ if(saved[k]) map[k] = true; });
  }catch(e){}
  if(typeof getFrameStyle === 'function' && me && me.code){
    var eq = getFrameStyle(me.code);
    if(eq) map[eq] = true;
  }
  return map;
}
function markFrameUnlocked(frameId){
  var u = _stUser(); if(!u) return;
  var map = getUnlockedFramesMap();
  map[frameId] = true;
  lsSet('ourchat_unlocked_frames_' + u, JSON.stringify(map));
}

function getClaimedMissionsMap(){
  var u = _stUser(); if(!u) return {};
  try{
    var d = JSON.parse(lsGet('ourchat_missions_' + u) || '{}');
    return (d && typeof d === 'object') ? d : {};
  }catch(e){ return {}; }
}
function markMissionClaimed(key){
  var u = _stUser(); if(!u) return;
  var map = getClaimedMissionsMap();
  map[key] = true;
  lsSet('ourchat_missions_' + u, JSON.stringify(map));
}

function getStoreMissionsList(){
  var friendsCnt = (typeof myFriends !== 'undefined' && Array.isArray(myFriends)) ? myFriends.length : 0;
  var groupsCnt = (typeof myGroups !== 'undefined' && Array.isArray(myGroups))
    ? myGroups.filter(function(g){ return typeof isCallCode === 'function' ? !isCallCode(g.code) : true; }).length
    : 0;
  var hasAv = !!(typeof me !== 'undefined' && me && (me.avatar_url || (typeof avatarsByCode !== 'undefined' && avatarsByCode[me.code])));
  var wins = getGamesWonCount();
  var dailyId = 'daily_' + _todayKey();

  return [
    { id: 'add_f1',   title: 'أضف أول صديق',             stars: 5,  cur: Math.min(friendsCnt, 1),  target: 1 },
    { id: 'add_f3',   title: 'أضف 3 أصدقاء',             stars: 15, cur: Math.min(friendsCnt, 3),  target: 3 },
    { id: 'add_f5',   title: 'أضف 5 أصدقاء',             stars: 25, cur: Math.min(friendsCnt, 5),  target: 5 },
    { id: 'add_f10',  title: 'أضف 10 أصدقاء',            stars: 50, cur: Math.min(friendsCnt, 10), target: 10 },
    { id: 'set_av',   title: 'ضع صورة لحسابك الشخصي',    stars: 10, cur: hasAv ? 1 : 0,            target: 1 },
    { id: 'grp_1',    title: 'أنشئ أو انضم لمجموعة',     stars: 15, cur: Math.min(groupsCnt, 1),   target: 1 },
    { id: 'win_1',    title: 'فُز بأول لعبة في المتجر',  stars: 15, cur: Math.min(wins, 1),        target: 1 },
    { id: 'win_3',    title: 'فُز بـ 3 ألعاب في المتجر', stars: 30, cur: Math.min(wins, 3),        target: 3 },
    { id: 'win_5',    title: 'فُز بـ 5 ألعاب في المتجر', stars: 45, cur: Math.min(wins, 5),        target: 5 },
    { id: dailyId,    title: 'مكافأة الدخول اليومي',     stars: 10, cur: 1,                        target: 1 }
  ];
}

function countClaimableMissions(){
  if(!_stUser() || (typeof isGuestMode !== 'undefined' && isGuestMode)) return 0;
  var claimed = getClaimedMissionsMap();
  return getStoreMissionsList().filter(function(m){ return m.cur >= m.target && !claimed[m.id]; }).length;
}

window.refreshStarsUI = function(){
  var stars = getUserStars();
  var claimable = countClaimableMissions();
  if($('topStarsCount')) $('topStarsCount').textContent = arDigits(stars);
  if($('topStarsDot')) $('topStarsDot').classList.toggle('hidden', claimable <= 0);
  if($('storeStarsCount')) $('storeStarsCount').textContent = arDigits(stars);
  if($('shopActStars')) $('shopActStars').textContent = arDigits(stars);
  var badge = $('storeClaimableBadge');
  if(badge){
    if(claimable > 0){
      badge.textContent = arDigits(claimable) + ' جاهزة للاستلام';
      badge.classList.remove('hidden');
    }else{
      badge.classList.add('hidden');
    }
  }
};

window.renderStoreShop = function(){
  var fGrid = $('storeFramesGrid');
  if(fGrid && typeof me !== 'undefined' && me){
    var curFrame = (typeof getFrameStyle === 'function') ? getFrameStyle(me.code) : 'none';
    var unlocked = getUnlockedFramesMap();
    var myAvUrl = (typeof getAvatar === 'function') ? getAvatar(me.code) : '';
    fGrid.innerHTML = STORE_FRAME_PRICES.map(function(fr){
      var isEq = (curFrame === fr.id);
      var isOwned = !!unlocked[fr.id] || fr.price === 0;
      var fc = fr.id !== 'none' ? (' av-framed frame-' + fr.id) : '';
      var tag = isEq
        ? '<span class="shop-price-tag active">مُفعّل ✓</span>'
        : (isOwned
            ? '<span class="shop-price-tag owned">' + (fr.price === 0 ? 'مجاني' : 'تفعيل') + '</span>'
            : '<span class="shop-price-tag">⭐ ' + arDigits(fr.price) + '</span>');
      return '<button type="button" class="shop-frame-card' + (isEq ? ' equipped' : '') + '" onclick="onStoreFrameClick(' + jsq(fr.id) + ')">'
        + '<span class="frame-prev' + fc + '"><img src="' + esc(myAvUrl) + '" alt=""></span>'
        + '<span class="sf-name">' + esc(fr.label) + '</span>'
        + tag + '</button>';
    }).join('');
  }

  var pList = $('storePerksList');
  if(pList){
    pList.innerHTML = STORE_FRIEND_PERKS.map(function(pk){
      return '<button type="button" class="shop-perk-card" onclick="openShopFriendAction(' + jsq(pk.id) + ')">'
        + '<div style="display:flex;align-items:center;gap:10px;min-width:0">'
        + '<span style="font-size:calc(24px*var(--fs));flex:0 0 auto">' + pk.icon + '</span>'
        + '<div style="min-width:0"><div class="store-app-title">' + esc(pk.label) + '</div><div class="store-app-sub">' + esc(pk.sub) + '</div></div>'
        + '</div>'
        + '<span class="shop-price-tag" style="flex:0 0 auto">⭐ ' + arDigits(pk.price) + '</span>'
        + '</button>';
    }).join('');
  }
};

async function onStoreFrameClick(frameId){
  if(!_stUser() || isGuestMode) return;
  var item = STORE_FRAME_PRICES.find(function(x){ return x.id === frameId; });
  if(!item) return;
  var unlocked = getUnlockedFramesMap();
  var isOwned = !!unlocked[frameId] || item.price === 0;

  if(isOwned){
    if(typeof saveMyFrame === 'function') await saveMyFrame(frameId);
    renderStoreShop();
    return;
  }

  var stars = getUserStars();
  if(stars < item.price){
    toast('تحتاج ⭐ ' + arDigits(item.price) + ' نجمة لشراء "' + item.label + '" (رصيدك: ⭐ ' + arDigits(stars) + '). أنجز مهام أكثر!', 'err', { ms: 4500 });
    return;
  }
  var ok = await uiConfirm(
    'شراء إطار "' + item.label + '"؟',
    'سيتم خصم ⭐ ' + arDigits(item.price) + ' نجمة من رصيدك وتفعيل الإطار حول صورتك ليظهر للجميع.',
    'شراء وتفعيل',
    false,
    'sparkle'
  );
  if(!ok) return;
  var saved = (typeof saveMyFrame === 'function') ? await saveMyFrame(frameId, true) : false;
  if(!saved) return;
  markFrameUnlocked(frameId);
  setUserStars(stars - item.price);
  renderStoreShop();
  toast('مبروك! تم شراء وتفعيل إطار "' + item.label + '" ✨', 'ok');
}

function renderStoreMissions(){
  var wrap = $('storeMissionsWrap');
  if(!wrap) return;
  var claimed = getClaimedMissionsMap();
  var list = getStoreMissionsList();
  var rows = list.map(function(m){
    var isClaimed = !!claimed[m.id];
    var isDone = m.cur >= m.target;
    var progTxt = (m.target > 1) ? ('<div class="m-prog">التقدم: ' + arDigits(m.cur) + ' / ' + arDigits(m.target) + '</div>') : '';
    var actionHtml;
    if(isClaimed){
      actionHtml = '<span class="m-done-badge">تم الاستلام ✓</span>';
    }else if(isDone){
      actionHtml = '<button type="button" class="m-btn success sm" onclick="claimStoreMission(' + jsq(m.id) + ',' + m.stars + ')">استلام</button>';
    }else{
      actionHtml = '<span class="m-lock-badge">غير مكتملة</span>';
    }
    return '<tr>'
      + '<td><div style="font-weight:600">' + esc(m.title) + '</div>' + progTxt + '</td>'
      + '<td class="m-star-cell">⭐ ' + arDigits(m.stars) + '</td>'
      + '<td style="text-align:left">' + actionHtml + '</td>'
      + '</tr>';
  }).join('');

  wrap.innerHTML = '<table class="missions-tbl">'
    + '<thead><tr><th>المهمة</th><th>النجوم</th><th style="text-align:left">الحالة</th></tr></thead>'
    + '<tbody>' + rows + '</tbody></table>';
  refreshStarsUI();
}

function claimStoreMission(missionId, rewardStars){
  if(!_stUser() || isGuestMode) return;
  var claimed = getClaimedMissionsMap();
  if(claimed[missionId]) return;
  var m = getStoreMissionsList().find(function(x){ return x.id === missionId; });
  if(!m || m.cur < m.target) return;
  markMissionClaimed(missionId);
  addUserStars(m.stars);
  renderStoreMissions();
  renderStoreShop();
  if(typeof tone === 'function' && soundOn()){
    tone(784, 0, 0.12, 0.12);
    tone(1046.5, 0.1, 0.2, 0.14);
  }
  toast('تم استلام ⭐ ' + arDigits(m.stars) + ' نجمة بنجاح! 🎉', 'ok');
}

/* ---------- Store Friend Perk Purchase Flow (Nickname / Custom Photo / Emoji) ---------- */
var shopActMode = null;
var shopSelectedFriend = null;
var shopSelectedEmoji = '👑';
var shopSelectedFile = null;
var shopPreviewUrl = '';

function openShopFriendAction(mode){
  if(!_stUser() || isGuestMode) return;
  var perk = STORE_FRIEND_PERKS.find(function(p){ return p.id === mode; });
  if(!perk) return;
  if(!myFriends || !myFriends.length){
    toast('أضف صديقاً أولاً من قسم (جهات الاتصال) لتتمكن من استخدام هذه الميزة.', 'err');
    return;
  }
  shopActMode = mode;
  shopSelectedFriend = myFriends[0];
  shopSelectedEmoji = STORE_FRIEND_EMOJIS[0];
  shopSelectedFile = null;
  if(shopPreviewUrl){ try{ URL.revokeObjectURL(shopPreviewUrl); }catch(e){} shopPreviewUrl = ''; }

  $('shopActTitle').textContent = perk.icon + ' ' + perk.label + ' (⭐ ' + arDigits(perk.price) + ')';
  $('shopActStars').textContent = arDigits(getUserStars());
  $('shopNickArea').classList.toggle('hidden', mode !== 'nick');
  $('shopPhotoArea').classList.toggle('hidden', mode !== 'photo');
  $('shopEmojiArea').classList.toggle('hidden', mode !== 'emoji');
  $('m-shop-act').textContent = '';
  if($('i-shop-photo')) $('i-shop-photo').value = '';
  if($('shopPhotoPreview')) $('shopPhotoPreview').classList.add('hidden');
  $('btnConfirmShopAct').textContent = 'شراء وتطبيق (⭐ ' + arDigits(perk.price) + ')';

  renderShopFriendPicker();
  syncShopActionForSelectedFriend();
  showGamesStep('shopAction');
}

function renderShopFriendPicker(){
  var box = $('shopFriendsPick');
  if(!box) return;
  box.innerHTML = myFriends.map(function(code){
    var nm = namesByCode[code] || code;
    var isSel = (code === shopSelectedFriend);
    return '<button type="button" class="shop-friend-item' + (isSel ? ' selected' : '') + '" onclick="selectShopFriend(' + jsq(code) + ')">'
      + '<img src="' + esc(getAvatar(code)) + '" alt=""' + fallbackAvatarAttr(nm, code, false) + '>'
      + '<div style="flex:1;min-width:0"><div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(nm) + '</div>'
      + '<div style="font-size:calc(12px*var(--fs));color:var(--sub)" dir="ltr">' + esc(code) + '</div></div>'
      + '<span style="font-weight:700;color:var(--accent)">' + (isSel ? '✓' : '') + '</span>'
      + '</button>';
  }).join('');
}

function selectShopFriend(code){
  shopSelectedFriend = code;
  renderShopFriendPicker();
  syncShopActionForSelectedFriend();
}

function syncShopActionForSelectedFriend(){
  var code = shopSelectedFriend;
  var ov = (typeof nicknamesByCode !== 'undefined' && code && nicknamesByCode[code]) ? nicknamesByCode[code] : {};
  var curEmo = (typeof getFriendEmoji === 'function' && code) ? getFriendEmoji(code) : '';
  var resetBtn = $('btnResetShopAct');

  if(shopActMode === 'nick'){
    if($('i-shop-nick')) $('i-shop-nick').value = ov.nickname || '';
    if(resetBtn){
      resetBtn.textContent = 'إزالة اللقب الخاص واستعادة الاسم الأصلي (مجاناً)';
      resetBtn.classList.toggle('hidden', !(ov.nickname && ov.nickname.trim()));
    }
  }else if(shopActMode === 'photo'){
    if(resetBtn){
      resetBtn.textContent = 'استعادة الصورة الأصلية للصديق (مجاناً)';
      resetBtn.classList.toggle('hidden', !(ov.custom_avatar_url && ov.custom_avatar_url.trim()));
    }
  }else if(shopActMode === 'emoji'){
    if(curEmo && STORE_FRIEND_EMOJIS.indexOf(curEmo) >= 0) shopSelectedEmoji = curEmo;
    renderShopEmojiGrid();
    if(resetBtn){
      resetBtn.textContent = 'إزالة الإيموجي عن الصديق (مجاناً)';
      resetBtn.classList.toggle('hidden', !curEmo);
    }
  }
}

function renderShopEmojiGrid(){
  var grid = $('shopEmojiGrid');
  if(!grid) return;
  grid.innerHTML = STORE_FRIEND_EMOJIS.map(function(e){
    var on = (e === shopSelectedEmoji);
    return '<button type="button" class="shop-emoji-btn' + (on ? ' selected' : '') + '" onclick="pickShopEmoji(' + jsq(e) + ')">' + e + '</button>';
  }).join('');
}

function pickShopEmoji(e){
  shopSelectedEmoji = e;
  renderShopEmojiGrid();
}

function onShopPhotoSelected(input){
  var m = $('m-shop-act'); m.textContent = '';
  if(!input.files || !input.files[0]) return;
  var file = input.files[0];
  if(!/^image\//.test(file.type)){ m.textContent = 'يرجى اختيار صورة صالحة.'; input.value = ''; return; }
  shopSelectedFile = file;
  if(shopPreviewUrl){ try{ URL.revokeObjectURL(shopPreviewUrl); }catch(e){} }
  shopPreviewUrl = URL.createObjectURL(file);
  var prev = $('shopPhotoPreview');
  if(prev){ prev.src = shopPreviewUrl; prev.classList.remove('hidden'); }
}

async function confirmShopFriendAction(btn){
  var m = $('m-shop-act');
  m.className = 'msg'; m.textContent = '';
  var code = shopSelectedFriend;
  var perk = STORE_FRIEND_PERKS.find(function(p){ return p.id === shopActMode; });
  if(!code || !perk) return;

  var stars = getUserStars();
  if(stars < perk.price){
    m.textContent = 'رصيدك غير كافٍ! تحتاج ⭐ ' + arDigits(perk.price) + ' نجمة (رصيدك: ⭐ ' + arDigits(stars) + '). أنجز مهام من جدول المهام.';
    return;
  }

  if(shopActMode === 'nick'){
    var nick = ($('i-shop-nick').value || '').trim();
    if(!nick){ m.textContent = 'اكتب اللقب الجديد أولاً.'; $('i-shop-nick').focus(); return; }
    var curAv = (nicknamesByCode[code] && nicknamesByCode[code].custom_avatar_url) || '';
    setBusy(btn, true, 'جارٍ الحفظ…');
    try{
      var r1 = await upsertFriendOverride(code, nick, curAv);
      if(r1.error){ m.textContent = 'تعذر حفظ اللقب، تأكد من الاتصال بالإنترنت.'; return; }
      setUserStars(stars - perk.price);
      toast('تم تغيير لقب الصديق إلى "' + nick + '" ✓ (-⭐ ' + arDigits(perk.price) + ')', 'ok');
      renderStoreShop(); renderStoreMissions();
      showGamesStep('store');
    }finally{ setBusy(btn, false); }
  }else if(shopActMode === 'photo'){
    if(!shopSelectedFile){ m.textContent = 'اختر صورة من جهازك أولاً.'; return; }
    setBusy(btn, true, 'جارٍ الرفع…');
    try{
      var r2 = await uploadCustomAvatarFileForFriend(code, shopSelectedFile);
      if(r2.error){ m.textContent = 'تعذر رفع الصورة، تأكد من الاتصال بالإنترنت.'; return; }
      setUserStars(stars - perk.price);
      shopSelectedFile = null;
      toast('تم تعيين الصورة الخاصة للصديق ✓ (-⭐ ' + arDigits(perk.price) + ')', 'ok');
      renderStoreShop(); renderStoreMissions();
      showGamesStep('store');
    }finally{ setBusy(btn, false); }
  }else if(shopActMode === 'emoji'){
    if(!shopSelectedEmoji){ m.textContent = 'اختر إيموجي أولاً.'; return; }
    if(typeof setFriendEmoji === 'function') setFriendEmoji(code, shopSelectedEmoji);
    setUserStars(stars - perk.price);
    toast('تم وضع ' + shopSelectedEmoji + ' بجانب اسم الصديق ✓ (-⭐ ' + arDigits(perk.price) + ')', 'ok');
    renderStoreShop(); renderStoreMissions();
    showGamesStep('store');
  }
}

async function resetShopFriendOverride(btn){
  var code = shopSelectedFriend; if(!code) return;
  var m = $('m-shop-act'); m.className = 'msg'; m.textContent = '';
  setBusy(btn, true, 'لحظة…');
  try{
    if(shopActMode === 'nick'){
      var curAv = (nicknamesByCode[code] && nicknamesByCode[code].custom_avatar_url) || '';
      var r1 = await upsertFriendOverride(code, '', curAv);
      if(r1.error){ m.textContent = 'تعذر استعادة الاسم الأصلي.'; return; }
      toast('تمت استعادة الاسم الأصلي ✓', 'ok');
    }else if(shopActMode === 'photo'){
      var curNick = (nicknamesByCode[code] && nicknamesByCode[code].nickname) || '';
      var r2 = await upsertFriendOverride(code, curNick, '');
      if(r2.error){ m.textContent = 'تعذر استعادة الصورة الأصلية.'; return; }
      toast('تمت استعادة الصورة الأصلية ✓', 'ok');
    }else if(shopActMode === 'emoji'){
      if(typeof setFriendEmoji === 'function') setFriendEmoji(code, '');
      toast('تمت إزالة الإيموجي ✓', 'ok');
    }
    renderShopFriendPicker();
    syncShopActionForSelectedFriend();
  }finally{ setBusy(btn, false); }
}

setTimeout(function(){ if(typeof refreshStarsUI === 'function') refreshStarsUI(); }, 400);
