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
    '.shop-photo-prev{width:76px;height:76px;border-radius:50%;object-fit:cover;margin:8px auto;display:block;border:2px solid var(--accent)}',

    /* UNO Opponent Facedown Cards & Side Draw Deck */
    '.uno-opp-hand{display:flex;align-items:center;justify-content:center;padding:4px 8px 6px;min-height:56px;overflow-x:auto;margin-bottom:4px;-webkit-overflow-scrolling:touch}',
    '.uno-opp-card{width:32px;height:48px;border-radius:7px;background:linear-gradient(145deg,#1f2633,#0e131a);border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.32);position:relative;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;transition:transform .18s}',
    '.uno-opp-card::after{content:"UNO";font-size:7px;font-weight:900;color:#fff;background:#d93025;padding:2px 4px;border-radius:999px;transform:rotate(-24deg);border:1px solid #f0bd52;letter-spacing:.4px}',
    '.uno-opp-hand.tight .uno-opp-card:not(:first-child){margin-inline-start:-11px}',
    '.uno-opp-hand:not(.tight) .uno-opp-card:not(:first-child){margin-inline-start:4px}',
    '.uno-table-wide{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px 4px 12px;padding:10px 12px;border-radius:18px;background:var(--surface-2);border:1px solid var(--line)}',
    '.uno-center-pile{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}',
    '.uno-deck-side{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:5px;padding-inline-start:10px;border-inline-start:1.5px dashed var(--line)}',
    '.uno-deck-btn{width:64px;height:92px;border-radius:12px;border:2.5px solid #fff;background:linear-gradient(145deg,#222b3a,#121720);color:#fff;font-weight:800;font-size:calc(13px*var(--fs));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;position:relative;cursor:pointer;box-shadow:3px 3px 0 #d93025,5px 5px 0 #fff,7px 7px 0 #1a5fd0,0 6px 14px rgba(0,0,0,.28);transition:transform .12s,opacity .15s}',
    '.uno-deck-btn:active{transform:translate(2px,2px) scale(.97)}',
    '.uno-deck-btn:disabled{opacity:.52;cursor:not-allowed;transform:none}',
    '.uno-deck-btn .ud-oval{background:#d93025;color:#fff;border:1.5px solid #f0bd52;border-radius:999px;padding:2px 8px;font-size:calc(12px*var(--fs));font-weight:800}',
    '.uno-deck-btn .ud-sub{font-size:calc(11px*var(--fs));color:#cfe0ff}',

    /* Chess (الشطرنج) */
    '.ch-info-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;background:var(--surface-2);border-radius:14px;padding:8px 12px;margin-bottom:8px;font-size:calc(13.5px*var(--fs));font-weight:600}',
    '.ch-board{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));width:100%;max-width:352px;aspect-ratio:1/1;margin:8px auto;border:3px solid #6b4c30;border-radius:12px;overflow:hidden;direction:ltr;box-shadow:var(--shadow-1)}',
    '.ch-sq{border:0;padding:0;margin:0;width:100%;height:100%;min-width:0;min-height:0;aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;user-select:none;transition:background .12s}',
    '.ch-sq.light{background:#f0d9b5}',
    '.ch-sq.dark{background:#b58863}',
    '.ch-sq.sel{background:#f6e27a!important;box-shadow:inset 0 0 0 2.5px #1a5fd0}',
    '.ch-sq.last{background:rgba(246,210,80,.62)!important}',
    '.ch-sq.chk{background:#ef6258!important}',
    '.ch-sq.mv::after{content:"";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:30%;height:30%;border-radius:50%;background:rgba(22,32,44,.34);pointer-events:none;z-index:2}',
    '.ch-sq.cap::after{content:"";position:absolute;inset:3px;border-radius:50%;border:3.5px solid rgba(201,48,44,.75);pointer-events:none;z-index:2}',
    '.ch-pc-svg{width:84%;height:84%;display:block;pointer-events:none;flex:0 0 auto;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.28))}',
    '.ch-cap-row{min-height:24px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:2px;margin:2px 0 4px}',
    '.ch-cap-svg{width:20px;height:20px;display:inline-block;flex:0 0 auto}',
    '.missions-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;flex-wrap:wrap}'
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
    + '    <div id="unoOppHand" class="uno-opp-hand" aria-label="أوراق الخصم المقلوبة"></div>'
    + '    <div id="unoStatus" class="xo-status">دورك</div>'
    + '    <div class="uno-table-wide">'
    + '      <div class="uno-deck-side">'
    + '        <button type="button" class="uno-deck-btn" id="unoDrawBtn" onclick="onUnoDrawClick()"><span class="ud-oval">اسحب</span><span class="ud-sub">+1 ورقة</span></button>'
    + '      </div>'
    + '      <div class="uno-center-pile">'
    + '        <div id="unoTopCardWrap"></div>'
    + '        <div class="field-hint" style="margin:2px 0 0">الورقة الحالية</div>'
    + '      </div>'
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
    + '</div>'

    /* Chess Modal (الشطرنج) */
    + '<div id="chessPlayModal" class="modal-backdrop top">'
    + '  <div class="modal-card center-txt" role="dialog" aria-modal="true" aria-label="لعبة الشطرنج">'
    + '    <div class="modal-hdr"><h3 id="chTitle">الشطرنج ♞</h3><button type="button" class="m-icon-btn x-btn" onclick="exitChessGame()" aria-label="إغلاق"><i data-ic="close"></i></button></div>'
    + '    <div class="ch-info-bar"><span id="chSideInfo">أنت: الأبيض ⚪</span><span id="chTurnInfo">دور الأبيض</span></div>'
    + '    <div id="chStatus" class="xo-status">دورك — اختر قطعة لتحريكها</div>'
    + '    <div id="chCapTop" class="ch-cap-row"></div>'
    + '    <div id="chBoard" class="ch-board"></div>'
    + '    <div id="chCapBot" class="ch-cap-row"></div>'
    + '    <div class="btn-pair" style="margin-top:8px">'
    + '      <button type="button" class="m-btn tonal sm" onclick="restartChessGame()">إعادة اللعب</button>'
    + '      <button type="button" class="m-btn ghost sm" onclick="exitChessGame()">خروج</button>'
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
  { id: 'snakes', title: 'السلم والثعبان', subtitle: 'لوحة 100 مربع مع نرد من 1 إلى 6 وسلالم وثعابين' },
  { id: 'chess', title: 'الشطرنج (Chess)', subtitle: 'لعبة الشطرنج الكاملة بأصوات الحركة ضد الروبوت أو الأصدقاء' }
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
  else if(selectedGameType === 'chess') startBotChessGame(level);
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
  else if(gameType === 'chess') startFriendChessGame(friendCode, sessId, isHost);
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
  modalHooks.unoPlayModal = function(){ cleanupUnoChannel(); };
  modalHooks.chessPlayModal = function(){ cleanupChessChannel(); };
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
        playXoTapSound(data.symbol);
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
  if(data && data.type === 'uno_ready'){
    if(unoMode === 'friend' && unoSessionId && data.sessionId === unoSessionId && unoMyIdx === 0){
      unoSendStateToFriend();
    }
    return;
  }
  if(data && data.type === 'uno_exit'){
    if(unoMode === 'friend' && unoSessionId && data.sessionId === unoSessionId){
      unoOver = true; $('unoStatus').textContent = 'غادر الطرف الآخر اللعبة.';
    }
    return;
  }
  /* Chess signals */
  if(data && data.type === 'chess_sync'){
    if(chMode === 'friend' && chSessionId && data.sessionId === chSessionId){
      chApplyRemoteState(data.state);
    }
    return;
  }
  if(data && data.type === 'chess_ready'){
    if(chMode === 'friend' && chSessionId && data.sessionId === chSessionId && chMyColor === 'w'){
      chSendStateToFriend();
    }
    return;
  }
  if(data && data.type === 'chess_exit'){
    if(chMode === 'friend' && chSessionId && data.sessionId === chSessionId){
      chOver = true; $('chStatus').textContent = 'غادر الطرف الآخر اللعبة.';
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
    playXoTapSound('X');
    checkXoGameEnd();
    renderXoBoard();
    if(!xoOver){
      setTimeout(function(){
        if(xoOver) return;
        var botIdx = pickBotMove(xoBotLevel);
        if(botIdx >= 0){
          xoBoardState[botIdx] = 'O';
          xoTurn = 'X';
          playXoTapSound('O');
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
    playXoTapSound(mySym);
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
    if(res.winner === 'X') recordStoreGameWin('xo');
  }else{
    var mySym = window._myXoSymbol || 'X';
    $('xoStatus').textContent = res.winner === mySym ? ('مبروك! فزت (' + mySym + ') 🎉') : ('فاز الخصم (' + res.winner + ')');
    if(res.winner === mySym) recordStoreGameWin('xo');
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
        if(iWon) recordStoreGameWin('snakes');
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
   GAME SOUND ENGINE (XO Tap, UNO Card Flick, Chess Wooden/Knight)
   ========================================================= */
function _gameAudioCtx(){
  if(typeof soundOn === 'function' && !soundOn()) return null;
  if(typeof getAudioCtx === 'function') return getAudioCtx();
  try{
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    if(!window._fallbackGameAc) window._fallbackGameAc = new AC();
    if(window._fallbackGameAc.state === 'suspended') window._fallbackGameAc.resume().catch(function(){});
    return window._fallbackGameAc;
  }catch(e){ return null; }
}

function playXoTapSound(sym){
  var c = _gameAudioCtx(); if(!c) return;
  try{
    var t0 = c.currentTime;
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    var fStart = (sym === 'O') ? 520 : 680;
    var fEnd   = (sym === 'O') ? 240 : 320;
    o.frequency.setValueAtTime(fStart, t0);
    o.frequency.exponentialRampToValueAtTime(fEnd, t0 + 0.055);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + 0.08);
  }catch(e){}
}

function playUnoCardSound(count){
  var c = _gameAudioCtx(); if(!c) return;
  count = Math.max(1, Math.min(4, count || 1));
  try{
    var sr = c.sampleRate || 44100;
    var len = Math.floor(sr * 0.075);
    var buf = c.createBuffer(1, len, sr);
    var data = buf.getChannelData(0);
    for(var i = 0; i < len; i++){
      var env = Math.sin(Math.PI * (i / len)) * Math.pow(1 - i / len, 1.3);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    for(var k = 0; k < count; k++){
      var t0 = c.currentTime + k * 0.065;
      var src = c.createBufferSource();
      src.buffer = buf;
      var flt = c.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(2400 + k * 250, t0);
      flt.Q.setValueAtTime(1.4, t0);
      var g = c.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(0.32, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.072);
      src.connect(flt); flt.connect(g); g.connect(c.destination);
      src.start(t0);
    }
  }catch(e){}
}

function _playWoodThud(c, offsetSec, freqStart, freqEnd, vol){
  try{
    var t0 = c.currentTime + (offsetSec || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freqStart, t0);
    o.frequency.exponentialRampToValueAtTime(freqEnd, t0 + 0.045);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + 0.075);

    var sr = c.sampleRate || 44100;
    var nLen = Math.floor(sr * 0.025);
    var nb = c.createBuffer(1, nLen, sr);
    var nd = nb.getChannelData(0);
    for(var i = 0; i < nLen; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / nLen);
    var ns = c.createBufferSource(); ns.buffer = nb;
    var flt = c.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.setValueAtTime(950, t0); flt.Q.setValueAtTime(1.8, t0);
    var ng = c.createGain();
    ng.gain.setValueAtTime(vol * 0.55, t0);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.024);
    ns.connect(flt); flt.connect(ng); ng.connect(c.destination);
    ns.start(t0);
  }catch(e){}
}

function playChessMoveSound(pieceType, isCapture, isCheck){
  var c = _gameAudioCtx(); if(!c) return;
  var pt = String(pieceType || '').toLowerCase();
  if(pt === 'n'){
    /* Knight: distinctive wooden triple-step "طَخ طَخ طَخ" */
    _playWoodThud(c, 0.00, 320, 125, 0.24);
    _playWoodThud(c, 0.085, 370, 145, 0.25);
    _playWoodThud(c, 0.175, isCapture ? 460 : 290, isCapture ? 150 : 105, isCapture ? 0.34 : 0.28);
  }else if(isCapture){
    _playWoodThud(c, 0.00, 440, 140, 0.32);
    _playWoodThud(c, 0.045, 250, 90, 0.24);
  }else{
    _playWoodThud(c, 0.00, 310, 110, 0.28);
  }
  if(isCheck && typeof tone === 'function'){
    tone(740, 0.18, 0.12, 0.12);
  }
}

/* =========================================================
   GAME 3: أونو (UNO) — Facedown Opp Cards, Side Draw Deck,
   Card Sound, Rock-Solid Fast-Play Sync
   ========================================================= */
var UNO_COLORS = ['red','blue','green','yellow'];
var UNO_COLOR_AR = { red:'أحمر', blue:'أزرق', green:'أخضر', yellow:'أصفر' };
var unoMode = 'bot', unoBotLevel = 'easy', unoFriendCode = null, unoSessionId = null, unoMyIdx = 0;
var unoDeck = [], unoHands = [[], []], unoDiscard = [], unoActiveColor = 'red', unoTurn = 0, unoOver = false;
var unoPendingWildCardIdx = -1;
var unoSeq = 0, unoMatchNonce = '', unoCh = null, unoChReady = false, unoSyncRetryTimer = null, unoLastActAt = 0;

function cleanupUnoChannel(){
  if(unoSyncRetryTimer){ clearTimeout(unoSyncRetryTimer); unoSyncRetryTimer = null; }
  unoChReady = false;
  if(unoCh && typeof db !== 'undefined' && db){
    try{ db.removeChannel(unoCh); }catch(e){}
  }
  unoCh = null;
}

function setupUnoRealtimeChannel(sessId, isHost){
  cleanupUnoChannel();
  if(!sessId || typeof db === 'undefined' || !db) return;
  unoCh = db.channel('game_uno_' + sessId, { config: { broadcast: { self: false } } });
  unoCh
    .on('broadcast', { event: 'uno_pkt' }, function(p){
      var d = p && p.payload;
      if(!d || d.sessionId !== unoSessionId) return;
      if(d.type === 'uno_sync'){
        unoApplyRemoteState(d.state);
      }else if(d.type === 'uno_ready' && unoMyIdx === 0){
        unoSendStateToFriend();
      }else if(d.type === 'uno_exit'){
        unoOver = true;
        if($('unoStatus')) $('unoStatus').textContent = 'غادر الطرف الآخر اللعبة.';
        renderUnoUI();
      }
    })
    .subscribe(function(st){
      if(st === 'SUBSCRIBED'){
        unoChReady = true;
        if(isHost){
          unoSendStateToFriend();
        }else{
          try{ unoCh.send({ type: 'broadcast', event: 'uno_pkt', payload: { type: 'uno_ready', sessionId: unoSessionId } }); }catch(e){}
          if(unoFriendCode) sendOneOffSig(unoFriendCode, { type: 'uno_ready', sessionId: unoSessionId });
        }
      }
    });
}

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
  unoSeq = 1;
  unoMatchNonce = 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2,6);
}

function startBotUnoGame(level){
  cleanupUnoChannel();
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
  playUnoCardSound(2);
}

function startFriendUnoGame(friendCode, sessId, isHost){
  unoMode = 'friend';
  unoFriendCode = friendCode;
  unoSessionId = sessId;
  unoMyIdx = isHost ? 0 : 1;
  unoSeq = 0;
  unoMatchNonce = '';
  var nm = namesByCode[friendCode] || friendCode;
  $('unoTitle').textContent = 'أونو مع ' + nm;
  showModal('unoPlayModal');
  if(isHost){
    initNewUnoMatch();
    renderUnoUI();
    playUnoCardSound(2);
  }else{
    unoHands = [[], []];
    unoDiscard = [];
    unoOver = false;
    renderUnoUI();
    $('unoStatus').textContent = 'جارٍ توزيع الأوراق…';
  }
  setupUnoRealtimeChannel(sessId, isHost);
}

function unoBuildStatePayload(soundHint){
  return {
    seq: unoSeq,
    nonce: unoMatchNonce,
    deck: unoDeck,
    hands: unoHands,
    discard: unoDiscard,
    activeColor: unoActiveColor,
    turn: unoTurn,
    over: unoOver,
    soundHint: soundHint || 1
  };
}

function unoSendStateToFriend(soundHint){
  if(unoMode !== 'friend' || !unoSessionId) return;
  var snapSeq = unoSeq;
  var pkt = { type: 'uno_sync', sessionId: unoSessionId, state: unoBuildStatePayload(soundHint) };
  if(unoCh && unoChReady){
    try{ unoCh.send({ type: 'broadcast', event: 'uno_pkt', payload: pkt }); }catch(e){}
  }else if(unoFriendCode){
    sendOneOffSig(unoFriendCode, pkt);
  }
  if(unoSyncRetryTimer) clearTimeout(unoSyncRetryTimer);
  unoSyncRetryTimer = setTimeout(function(){
    if(unoMode === 'friend' && unoSessionId && unoSeq === snapSeq && unoCh && unoChReady){
      try{ unoCh.send({ type: 'broadcast', event: 'uno_pkt', payload: pkt }); }catch(e){}
    }
  }, 380);
}

function unoApplyRemoteState(st){
  if(!st) return;
  var incomingSeq = Number(st.seq || 0);
  var incomingNonce = st.nonce || '';
  /* Accept if it's a brand new match (restart) OR strictly newer sequence */
  if(incomingNonce && unoMatchNonce && incomingNonce === unoMatchNonce){
    if(incomingSeq <= unoSeq) return;
  }else if(!incomingNonce && incomingSeq && incomingSeq <= unoSeq){
    return;
  }
  unoSeq = incomingSeq || (unoSeq + 1);
  if(incomingNonce) unoMatchNonce = incomingNonce;
  unoDeck = st.deck || [];
  unoHands = st.hands || [[],[]];
  unoDiscard = st.discard || [];
  unoActiveColor = st.activeColor || 'red';
  unoTurn = st.turn || 0;
  unoOver = !!st.over;
  unoPendingWildCardIdx = -1;
  playUnoCardSound(st.soundHint || 1);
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
  $('unoOppInfo').textContent = oppName + ': ' + arDigits(oppHand.length) + ' أوراق' + (oppHand.length === 1 ? ' (أونو!)' : '');

  var oppBox = $('unoOppHand');
  if(oppBox){
    var cnt = oppHand.length;
    oppBox.classList.toggle('tight', cnt > 7);
    if(cnt === 0){
      oppBox.innerHTML = '';
    }else{
      var backs = '';
      for(var oi = 0; oi < cnt; oi++) backs += '<span class="uno-opp-card" aria-hidden="true"></span>';
      oppBox.innerHTML = backs;
    }
  }

  var cb = $('unoColorBadge');
  cb.className = 'uno-color-pill ' + unoActiveColor;
  cb.textContent = UNO_COLOR_AR[unoActiveColor] || unoActiveColor;

  var top = unoDiscard[unoDiscard.length - 1];
  $('unoTopCardWrap').innerHTML = top
    ? '<div class="uno-card ' + (top.color === 'wild' ? unoActiveColor : top.color) + '">' + esc(top.val) + '</div>'
    : '';

  $('unoColorPicker').classList.toggle('hidden', unoPendingWildCardIdx < 0);

  var isMyTurn = (!unoOver && unoDiscard.length > 0 && unoTurn === unoMyIdx && unoPendingWildCardIdx < 0);
  $('unoDrawBtn').disabled = !isMyTurn;

  if(unoOver){
    if(myHand.length === 0 && unoDiscard.length > 0) $('unoStatus').textContent = 'مبروك! خلّصت أوراقك وفزت في أونو 🎉';
    else if(oppHand.length === 0 && unoDiscard.length > 0) $('unoStatus').textContent = 'فاز ' + oppName + ' في أونو!';
  }else if(unoPendingWildCardIdx >= 0){
    $('unoStatus').textContent = 'اختر اللون الجديد';
  }else if(unoDiscard.length > 0){
    $('unoStatus').textContent = isMyTurn ? 'دورك — العب ورقة أو اسحب' : ('دور ' + oppName + '…');
  }

  $('unoHand').innerHTML = myHand.map(function(card, idx){
    var can = isMyTurn && isUnoCardPlayable(card);
    var cls = 'uno-card ' + card.color + (can ? ' playable' : ' dim');
    return '<button type="button" class="'+cls+'" '+(can?'':'disabled')+' onclick="onUnoCardClick('+idx+')">'+esc(card.val)+'</button>';
  }).join('');
}

function onUnoCardClick(idx){
  var now = Date.now();
  if(now - unoLastActAt < 180) return;
  if(unoOver || unoTurn !== unoMyIdx || unoPendingWildCardIdx >= 0) return;
  var card = unoHands[unoMyIdx] && unoHands[unoMyIdx][idx];
  if(!card || !isUnoCardPlayable(card)) return;
  unoLastActAt = now;
  if(card.color === 'wild'){
    unoPendingWildCardIdx = idx;
    playUnoCardSound(1);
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
  if(!hand || !hand[cardIdx]) return;
  var card = hand.splice(cardIdx, 1)[0];
  unoDiscard.push(card);
  unoActiveColor = (card.color === 'wild') ? (chosenColor || 'red') : card.color;
  var oppIdx = (playerIdx === 0) ? 1 : 0;
  var sndCount = 1;

  if(hand.length === 1){
    toast((playerIdx === unoMyIdx ? 'أنت' : 'الخصم') + ': أونو! 🃏', 'ok');
  }
  if(hand.length === 0){
    unoOver = true;
    unoSeq++;
    playUnoCardSound(2);
    renderUnoUI();
    if(unoMode === 'friend') unoSendStateToFriend(2);
    if(playerIdx === unoMyIdx) recordStoreGameWin('uno');
    return;
  }

  /* Apply special card effects (2-player UNO: Skip & Reverse both give extra turn!) */
  if(card.val === '+2'){
    unoHands[oppIdx].push(unoDrawFromDeck(), unoDrawFromDeck());
    unoTurn = playerIdx;
    sndCount = 2;
  }else if(card.val === '+4'){
    for(var k = 0; k < 4; k++) unoHands[oppIdx].push(unoDrawFromDeck());
    unoTurn = playerIdx;
    sndCount = 3;
  }else if(card.val === '⊘' || card.val === '⇄'){
    unoTurn = playerIdx;
  }else{
    unoTurn = oppIdx;
  }

  unoSeq++;
  playUnoCardSound(sndCount);
  renderUnoUI();
  if(unoMode === 'friend') unoSendStateToFriend(sndCount);
  if(!unoOver && unoMode === 'bot' && unoTurn === 1){
    setTimeout(unoBotPlayStep, 620);
  }
}

function onUnoDrawClick(){
  var now = Date.now();
  if(now - unoLastActAt < 180) return;
  if(unoOver || unoTurn !== unoMyIdx || unoPendingWildCardIdx >= 0) return;
  unoLastActAt = now;
  unoHands[unoMyIdx].push(unoDrawFromDeck());
  unoTurn = (unoMyIdx === 0) ? 1 : 0;
  unoSeq++;
  playUnoCardSound(1);
  renderUnoUI();
  if(unoMode === 'friend') unoSendStateToFriend(1);
  if(!unoOver && unoMode === 'bot' && unoTurn === 1){
    setTimeout(unoBotPlayStep, 620);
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
    playUnoCardSound(1);
    renderUnoUI();
    return;
  }
  var pickIdx = playable[0];
  if(unoBotLevel === 'easy'){
    pickIdx = playable[Math.floor(Math.random() * playable.length)];
  }else{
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
  initNewUnoMatch();
  playUnoCardSound(2);
  renderUnoUI();
  if(unoMode === 'friend') unoSendStateToFriend(2);
}

function exitUnoGame(){
  if(unoMode === 'friend' && unoSessionId){
    var pkt = { type: 'uno_exit', sessionId: unoSessionId };
    if(unoCh && unoChReady){ try{ unoCh.send({ type: 'broadcast', event: 'uno_pkt', payload: pkt }); }catch(e){} }
    else if(unoFriendCode){ sendOneOffSig(unoFriendCode, pkt); }
  }
  cleanupUnoChannel();
  unoOver = true;
  hideModal('unoPlayModal');
}

/* =========================================================
   GAME 4: الشطرنج (Chess) — Full Rules, 3 Bot Levels,
   Multiplayer Sync & Wooden / Knight Clip-Clop Sounds
   ========================================================= */
/* Clean Staunton-style SVG chess pieces — NO crosses on King or Bishop */
function chPieceSvg(pc, cls){
  if(!pc) return '';
  var isW = (pc === pc.toUpperCase());
  var pt = pc.toLowerCase();
  var fill = isW ? '#ffffff' : '#1b222c';
  var stroke = isW ? '#1b222c' : '#10141b';
  var detail = isW ? '#1b222c' : '#e6ebf2';
  var cAttr = cls || 'ch-pc-svg';
  var inner = '';

  if(pt === 'k'){
    /* King: Royal crown with a smooth round jewel on top (no cross!) */
    inner = ''
      + '<circle cx="22.5" cy="7.5" r="3" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>'
      + '<path d="M12.5 29 C9 23 7.5 16.5 11.5 13.5 C15 11 19 13.5 22.5 17 C26 13.5 30 11 33.5 13.5 C37.5 16.5 36 23 32.5 29 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<path d="M17 15.5 C18.5 11.5 26.5 11.5 28 15.5" fill="none" stroke="' + stroke + '" stroke-width="1.9" stroke-linecap="round"/>'
      + '<path d="M11.5 31.5 C15 29 30 29 33.5 31.5 L34.5 36.5 C29 38.5 16 38.5 10.5 36.5 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<path d="M12.5 33.5 C16.5 31.5 28.5 31.5 32.5 33.5" fill="none" stroke="' + detail + '" stroke-width="1.5" stroke-linecap="round"/>'
      + '<path d="M14 27.5 C18 25.5 27 25.5 31 27.5" fill="none" stroke="' + detail + '" stroke-width="1.5" stroke-linecap="round"/>';
  }else if(pt === 'q'){
    /* Queen: 5-point coronet crown with pearls */
    inner = ''
      + '<circle cx="7" cy="13" r="2.2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/>'
      + '<circle cx="14.5" cy="9.5" r="2.2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/>'
      + '<circle cx="22.5" cy="8" r="2.3" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/>'
      + '<circle cx="30.5" cy="9.5" r="2.2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/>'
      + '<circle cx="38" cy="13" r="2.2" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/>'
      + '<path d="M9 28 L7.5 15.5 L15.5 22 L15 12 L22.5 21 L30 12 L29.5 22 L37.5 15.5 L36 28 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<path d="M10 29.5 C15 27.5 30 27.5 35 29.5 L35.5 36.5 C29.5 38.5 15.5 38.5 9.5 36.5 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<path d="M12 33 C17 31 28 31 33 33" fill="none" stroke="' + detail + '" stroke-width="1.5" stroke-linecap="round"/>';
  }else if(pt === 'r'){
    /* Rook: Classic castle tower */
    inner = ''
      + '<path d="M11 10 H15.5 V14 H20 V10 H25 V14 H29.5 V10 H34 V17.5 L30.5 20.5 V30 L34.5 33.5 V37.5 H10.5 V33.5 L14.5 30 V20.5 L11 17.5 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<line x1="14.5" y1="20.5" x2="30.5" y2="20.5" stroke="' + detail + '" stroke-width="1.5"/>'
      + '<line x1="14.5" y1="30" x2="30.5" y2="30" stroke="' + detail + '" stroke-width="1.5"/>'
      + '<line x1="11.5" y1="34" x2="33.5" y2="34" stroke="' + detail + '" stroke-width="1.4"/>';
  }else if(pt === 'b'){
    /* Bishop: Smooth pointed dome with small orb and diagonal notch (NO cross!) */
    inner = ''
      + '<circle cx="22.5" cy="8" r="2.6" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>'
      + '<path d="M15 29.5 C12.5 23.5 15 14.5 22.5 11 C30 14.5 32.5 23.5 30 29.5 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<path d="M25.5 15.5 L20.5 21.5" fill="none" stroke="' + detail + '" stroke-width="2" stroke-linecap="round"/>'
      + '<path d="M13 31.5 C16.5 29.5 28.5 29.5 32 31.5 L34.5 37.5 C28.5 35.5 16.5 35.5 10.5 37.5 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<path d="M15.5 29.5 H29.5" stroke="' + detail + '" stroke-width="1.5" stroke-linecap="round"/>';
  }else if(pt === 'n'){
    /* Knight: Sculpted horse head */
    inner = ''
      + '<path d="M14 37.5 H33.5 C34.5 28.5 33 17.5 26 12.5 L24 8.5 L20.5 11.5 C16.5 12 13 15.5 10.5 21 C9.8 22.8 11.5 24.8 13.5 24.2 L18.5 22 C18.5 25.5 14.5 28.5 14 37.5 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<circle cx="17.2" cy="16.5" r="1.4" fill="' + detail + '"/>'
      + '<path d="M26 14.5 C29.5 18 30.5 25.5 29.5 34.5" fill="none" stroke="' + detail + '" stroke-width="1.5" stroke-linecap="round"/>';
  }else if(pt === 'p'){
    /* Pawn: Classic clean silhouette */
    inner = ''
      + '<circle cx="22.5" cy="12.5" r="5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9"/>'
      + '<path d="M17.5 19.5 H27.5 C27.5 23 29.5 26.5 31.5 30 H13.5 C15.5 26.5 17.5 23 17.5 19.5 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<path d="M11.5 31.5 H33.5 L34.5 37.5 H10.5 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.9" stroke-linejoin="round"/>'
      + '<line x1="16" y1="19.5" x2="29" y2="19.5" stroke="' + detail + '" stroke-width="1.6" stroke-linecap="round"/>';
  }
  return '<svg class="' + cAttr + '" viewBox="0 0 45 45" aria-hidden="true" focusable="false">' + inner + '</svg>';
}

var CH_VALS = { p:100, n:320, b:330, r:500, q:900, k:20000 };

var chMode = 'bot', chBotLevel = 'easy', chFriendCode = null, chSessionId = null, chMyColor = 'w';
var chBoard = [], chTurn = 'w', chOver = false, chSel = null, chLegalForSel = [];
var chCastle = { wK:true, wQ:true, bK:true, bQ:true }, chEp = null;
var chLastMove = null, chCapByW = [], chCapByB = [];
var chSeq = 0, chMatchNonce = '', chCh = null, chChReady = false, chSyncTimer = null, chBotTimer = null;

function cleanupChessChannel(){
  if(chSyncTimer){ clearTimeout(chSyncTimer); chSyncTimer = null; }
  if(chBotTimer){ clearTimeout(chBotTimer); chBotTimer = null; }
  chChReady = false;
  if(chCh && typeof db !== 'undefined' && db){
    try{ db.removeChannel(chCh); }catch(e){}
  }
  chCh = null;
}

function setupChessRealtimeChannel(sessId, isHost){
  cleanupChessChannel();
  if(!sessId || typeof db === 'undefined' || !db) return;
  chCh = db.channel('game_chess_' + sessId, { config: { broadcast: { self: false } } });
  chCh
    .on('broadcast', { event: 'ch_pkt' }, function(p){
      var d = p && p.payload;
      if(!d || d.sessionId !== chSessionId) return;
      if(d.type === 'chess_sync'){
        chApplyRemoteState(d.state);
      }else if(d.type === 'chess_ready' && chMyColor === 'w'){
        chSendStateToFriend();
      }else if(d.type === 'chess_exit'){
        chOver = true;
        if($('chStatus')) $('chStatus').textContent = 'غادر الطرف الآخر اللعبة.';
      }
    })
    .subscribe(function(st){
      if(st === 'SUBSCRIBED'){
        chChReady = true;
        if(isHost){
          chSendStateToFriend();
        }else{
          try{ chCh.send({ type: 'broadcast', event: 'ch_pkt', payload: { type: 'chess_ready', sessionId: chSessionId } }); }catch(e){}
          if(chFriendCode) sendOneOffSig(chFriendCode, { type: 'chess_ready', sessionId: chSessionId });
        }
      }
    });
}

function chColorOf(pc){
  if(!pc) return '';
  return pc === pc.toUpperCase() ? 'w' : 'b';
}
function chCloneBoard(b){
  return b.map(function(row){ return row.slice(); });
}
function chResetStateOnly(){
  if(chBotTimer){ clearTimeout(chBotTimer); chBotTimer = null; }
  chBoard = [
    ['r','n','b','q','k','b','n','r'],
    ['p','p','p','p','p','p','p','p'],
    ['','','','','','','',''],
    ['','','','','','','',''],
    ['','','','','','','',''],
    ['','','','','','','',''],
    ['P','P','P','P','P','P','P','P'],
    ['R','N','B','Q','K','B','N','R']
  ];
  chTurn = 'w';
  chOver = false;
  chSel = null;
  chLegalForSel = [];
  chCastle = { wK:true, wQ:true, bK:true, bQ:true };
  chEp = null;
  chLastMove = null;
  chCapByW = [];
  chCapByB = [];
  chSeq = 1;
  chMatchNonce = 'ch_' + Date.now() + '_' + Math.random().toString(36).slice(2,6);
}

function chInBounds(r, c){ return r >= 0 && r < 8 && c >= 0 && c < 8; }

function chFindKing(b, col){
  var k = col === 'w' ? 'K' : 'k';
  for(var r = 0; r < 8; r++) for(var c = 0; c < 8; c++) if(b[r][c] === k) return { r:r, c:c };
  return null;
}

function chIsSquareAttacked(b, tr, tc, byColor){
  /* Pawns */
  var pDir = (byColor === 'w') ? 1 : -1;
  var pawnPc = (byColor === 'w') ? 'P' : 'p';
  if(chInBounds(tr + pDir, tc - 1) && b[tr + pDir][tc - 1] === pawnPc) return true;
  if(chInBounds(tr + pDir, tc + 1) && b[tr + pDir][tc + 1] === pawnPc) return true;

  /* Knights */
  var knPc = (byColor === 'w') ? 'N' : 'n';
  var knD = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for(var i = 0; i < 8; i++){
    var nr = tr + knD[i][0], nc = tc + knD[i][1];
    if(chInBounds(nr, nc) && b[nr][nc] === knPc) return true;
  }

  /* King */
  var kgPc = (byColor === 'w') ? 'K' : 'k';
  for(var dr = -1; dr <= 1; dr++) for(var dc = -1; dc <= 1; dc++){
    if(!dr && !dc) continue;
    if(chInBounds(tr + dr, tc + dc) && b[tr + dr][tc + dc] === kgPc) return true;
  }

  /* Rook / Queen (orthogonal) */
  var rPc = (byColor === 'w') ? 'R' : 'r';
  var qPc = (byColor === 'w') ? 'Q' : 'q';
  var ortho = [[-1,0],[1,0],[0,-1],[0,1]];
  for(var o = 0; o < 4; o++){
    var rr = tr + ortho[o][0], cc = tc + ortho[o][1];
    while(chInBounds(rr, cc)){
      var p = b[rr][cc];
      if(p){ if(p === rPc || p === qPc) return true; break; }
      rr += ortho[o][0]; cc += ortho[o][1];
    }
  }

  /* Bishop / Queen (diagonal) */
  var bPc = (byColor === 'w') ? 'B' : 'b';
  var diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
  for(var d = 0; d < 4; d++){
    var drr = tr + diag[d][0], dcc = tc + diag[d][1];
    while(chInBounds(drr, dcc)){
      var p2 = b[drr][dcc];
      if(p2){ if(p2 === bPc || p2 === qPc) return true; break; }
      drr += diag[d][0]; dcc += diag[d][1];
    }
  }
  return false;
}

function chInCheck(b, col){
  var k = chFindKing(b, col);
  if(!k) return false;
  return chIsSquareAttacked(b, k.r, k.c, col === 'w' ? 'b' : 'w');
}

function chApplyMoveOnBoard(b, mv, castleObj){
  var nb = chCloneBoard(b);
  var nc = { wK:castleObj.wK, wQ:castleObj.wQ, bK:castleObj.bK, bQ:castleObj.bQ };
  var pc = nb[mv.fr][mv.fc];
  var col = chColorOf(pc);
  var captured = nb[mv.tr][mv.tc] || '';
  nb[mv.fr][mv.fc] = '';
  var newEp = null;

  if(mv.ep){
    captured = nb[mv.fr][mv.tc] || '';
    nb[mv.fr][mv.tc] = '';
  }
  if(mv.castle === 'K'){
    nb[mv.tr][5] = nb[mv.tr][7]; nb[mv.tr][7] = '';
  }else if(mv.castle === 'Q'){
    nb[mv.tr][3] = nb[mv.tr][0]; nb[mv.tr][0] = '';
  }

  var placed = pc;
  if(pc.toLowerCase() === 'p' && (mv.tr === 0 || mv.tr === 7)){
    placed = (col === 'w') ? 'Q' : 'q';
  }
  nb[mv.tr][mv.tc] = placed;

  if(pc.toLowerCase() === 'p' && Math.abs(mv.tr - mv.fr) === 2){
    newEp = { r: (mv.tr + mv.fr) / 2, c: mv.fc };
  }

  if(pc === 'K'){ nc.wK = false; nc.wQ = false; }
  if(pc === 'k'){ nc.bK = false; nc.bQ = false; }
  if((mv.fr === 7 && mv.fc === 0) || (mv.tr === 7 && mv.tc === 0)) nc.wQ = false;
  if((mv.fr === 7 && mv.fc === 7) || (mv.tr === 7 && mv.tc === 7)) nc.wK = false;
  if((mv.fr === 0 && mv.fc === 0) || (mv.tr === 0 && mv.tc === 0)) nc.bQ = false;
  if((mv.fr === 0 && mv.fc === 7) || (mv.tr === 0 && mv.tc === 7)) nc.bK = false;

  return { board: nb, castle: nc, ep: newEp, captured: captured, piece: pc };
}

function chGenPseudoMoves(b, r, c, castleObj, epObj){
  var pc = b[r][c]; if(!pc) return [];
  var col = chColorOf(pc), opp = col === 'w' ? 'b' : 'w', pt = pc.toLowerCase();
  var out = [];

  if(pt === 'p'){
    var dir = col === 'w' ? -1 : 1, startRow = col === 'w' ? 6 : 1;
    if(chInBounds(r + dir, c) && !b[r + dir][c]){
      out.push({ fr:r, fc:c, tr:r+dir, tc:c });
      if(r === startRow && !b[r + dir*2][c]) out.push({ fr:r, fc:c, tr:r+dir*2, tc:c });
    }
    [-1, 1].forEach(function(dc){
      var nr = r + dir, nc = c + dc;
      if(!chInBounds(nr, nc)) return;
      if(b[nr][nc] && chColorOf(b[nr][nc]) === opp) out.push({ fr:r, fc:c, tr:nr, tc:nc });
      else if(epObj && epObj.r === nr && epObj.c === nc) out.push({ fr:r, fc:c, tr:nr, tc:nc, ep:true });
    });
  }else if(pt === 'n'){
    [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(function(d){
      var nr = r + d[0], nc = c + d[1];
      if(chInBounds(nr, nc) && chColorOf(b[nr][nc]) !== col) out.push({ fr:r, fc:c, tr:nr, tc:nc });
    });
  }else if(pt === 'k'){
    for(var dr = -1; dr <= 1; dr++) for(var dc = -1; dc <= 1; dc++){
      if(!dr && !dc) continue;
      var nr = r + dr, nc = c + dc;
      if(chInBounds(nr, nc) && chColorOf(b[nr][nc]) !== col) out.push({ fr:r, fc:c, tr:nr, tc:nc });
    }
    var homeR = col === 'w' ? 7 : 0;
    if(r === homeR && c === 4 && !chIsSquareAttacked(b, homeR, 4, opp)){
      if((col === 'w' ? castleObj.wK : castleObj.bK) && !b[homeR][5] && !b[homeR][6]
         && !chIsSquareAttacked(b, homeR, 5, opp) && !chIsSquareAttacked(b, homeR, 6, opp)){
        out.push({ fr:homeR, fc:4, tr:homeR, tc:6, castle:'K' });
      }
      if((col === 'w' ? castleObj.wQ : castleObj.bQ) && !b[homeR][1] && !b[homeR][2] && !b[homeR][3]
         && !chIsSquareAttacked(b, homeR, 3, opp) && !chIsSquareAttacked(b, homeR, 2, opp)){
        out.push({ fr:homeR, fc:4, tr:homeR, tc:2, castle:'Q' });
      }
    }
  }else{
    var dirs = [];
    if(pt === 'r' || pt === 'q') dirs = dirs.concat([[-1,0],[1,0],[0,-1],[0,1]]);
    if(pt === 'b' || pt === 'q') dirs = dirs.concat([[-1,-1],[-1,1],[1,-1],[1,1]]);
    dirs.forEach(function(d){
      var nr = r + d[0], nc = c + d[1];
      while(chInBounds(nr, nc)){
        var target = b[nr][nc];
        if(!target){ out.push({ fr:r, fc:c, tr:nr, tc:nc }); }
        else{
          if(chColorOf(target) === opp) out.push({ fr:r, fc:c, tr:nr, tc:nc });
          break;
        }
        nr += d[0]; nc += d[1];
      }
    });
  }
  return out;
}

function chGenAllLegalMoves(b, col, castleObj, epObj){
  var res = [];
  for(var r = 0; r < 8; r++){
    for(var c = 0; c < 8; c++){
      if(chColorOf(b[r][c]) !== col) continue;
      var pseudo = chGenPseudoMoves(b, r, c, castleObj, epObj);
      for(var i = 0; i < pseudo.length; i++){
        var applied = chApplyMoveOnBoard(b, pseudo[i], castleObj);
        if(!chInCheck(applied.board, col)) res.push(pseudo[i]);
      }
    }
  }
  return res;
}

function startBotChessGame(level){
  cleanupChessChannel();
  chMode = 'bot';
  chBotLevel = level || 'easy';
  chFriendCode = null;
  chSessionId = null;
  chMyColor = 'w';
  var lvlAr = level === 'hard' ? 'صعب' : (level === 'medium' ? 'متوسط' : 'سهل');
  $('chTitle').textContent = 'الشطرنج ضد الروبوت (' + lvlAr + ')';
  hideModal('gamesModal');
  chResetStateOnly();
  showModal('chessPlayModal');
  renderChessUI();
}

function startFriendChessGame(friendCode, sessId, isHost){
  chMode = 'friend';
  chFriendCode = friendCode;
  chSessionId = sessId;
  chMyColor = isHost ? 'w' : 'b';
  var nm = namesByCode[friendCode] || friendCode;
  $('chTitle').textContent = 'الشطرنج مع ' + nm;
  chResetStateOnly();
  showModal('chessPlayModal');
  renderChessUI();
  setupChessRealtimeChannel(sessId, isHost);
}

function chSendStateToFriend(lastPiece, wasCapture, wasCheck){
  if(chMode !== 'friend' || !chSessionId) return;
  var snapSeq = chSeq;
  var pkt = {
    type: 'chess_sync',
    sessionId: chSessionId,
    state: {
      seq: chSeq,
      nonce: chMatchNonce,
      board: chBoard,
      turn: chTurn,
      over: chOver,
      castle: chCastle,
      ep: chEp,
      lastMove: chLastMove,
      capByW: chCapByW,
      capByB: chCapByB,
      sound: { piece: lastPiece || 'p', cap: !!wasCapture, chk: !!wasCheck }
    }
  };
  if(chCh && chChReady){
    try{ chCh.send({ type: 'broadcast', event: 'ch_pkt', payload: pkt }); }catch(e){}
  }else if(chFriendCode){
    sendOneOffSig(chFriendCode, pkt);
  }
  if(chSyncTimer) clearTimeout(chSyncTimer);
  chSyncTimer = setTimeout(function(){
    if(chMode === 'friend' && chSessionId && chSeq === snapSeq && chCh && chChReady){
      try{ chCh.send({ type: 'broadcast', event: 'ch_pkt', payload: pkt }); }catch(e){}
    }
  }, 380);
}

function chApplyRemoteState(st){
  if(!st) return;
  var incSeq = Number(st.seq || 0);
  if(st.nonce && chMatchNonce && st.nonce === chMatchNonce && incSeq <= chSeq) return;
  chSeq = incSeq || (chSeq + 1);
  if(st.nonce) chMatchNonce = st.nonce;
  chBoard = st.board || chBoard;
  chTurn = st.turn || 'w';
  chOver = !!st.over;
  chCastle = st.castle || chCastle;
  chEp = st.ep || null;
  chLastMove = st.lastMove || null;
  chCapByW = st.capByW || [];
  chCapByB = st.capByB || [];
  chSel = null;
  chLegalForSel = [];
  if(st.sound) playChessMoveSound(st.sound.piece, st.sound.cap, st.sound.chk);
  renderChessUI();
}

function renderChessUI(){
  var boardEl = $('chBoard');
  if(!boardEl) return;
  var flipped = (chMode === 'friend' && chMyColor === 'b');
  var inChk = chInCheck(chBoard, chTurn);
  var kingPos = inChk ? chFindKing(chBoard, chTurn) : null;
  var html = '';

  for(var vr = 0; vr < 8; vr++){
    for(var vc = 0; vc < 8; vc++){
      var r = flipped ? (7 - vr) : vr;
      var c = flipped ? (7 - vc) : vc;
      var pc = chBoard[r][c];
      var cls = 'ch-sq ' + (((r + c) % 2 === 0) ? 'light' : 'dark');
      if(chLastMove && ((chLastMove.fr === r && chLastMove.fc === c) || (chLastMove.tr === r && chLastMove.tc === c))) cls += ' last';
      if(chSel && chSel.r === r && chSel.c === c) cls += ' sel';
      if(kingPos && kingPos.r === r && kingPos.c === c) cls += ' chk';
      var isTarget = chLegalForSel.some(function(m){ return m.tr === r && m.tc === c; });
      if(isTarget) cls += pc ? ' cap' : ' mv';
      var pcHtml = pc ? chPieceSvg(pc, 'ch-pc-svg') : '';
      html += '<button type="button" class="' + cls + '" onclick="onChessSquareClick(' + r + ',' + c + ')">' + pcHtml + '</button>';
    }
  }
  boardEl.innerHTML = html;

  $('chSideInfo').textContent = chMyColor === 'w' ? 'أنت: الأبيض ⚪' : 'أنت: الأسود ⚫';
  $('chTurnInfo').textContent = chTurn === 'w' ? 'دور الأبيض' : 'دور الأسود';

  var capTop = flipped ? chCapByB : chCapByW;
  var capBot = flipped ? chCapByW : chCapByB;
  $('chCapTop').innerHTML = capTop.map(function(p){ return chPieceSvg(p, 'ch-cap-svg'); }).join('');
  $('chCapBot').innerHTML = capBot.map(function(p){ return chPieceSvg(p, 'ch-cap-svg'); }).join('');

  if(!chOver){
    var isMine = (chTurn === chMyColor);
    var chkTxt = inChk ? ' — كش ملك! ⚠️' : '';
    if(chMode === 'bot'){
      $('chStatus').textContent = (isMine ? 'دورك (الأبيض)' : 'يفكر الروبوت (الأسود)…') + chkTxt;
    }else{
      $('chStatus').textContent = (isMine ? 'دورك' : 'بانتظار حركة الخصم…') + chkTxt;
    }
  }
}

function onChessSquareClick(r, c){
  if(chOver || chTurn !== chMyColor) return;
  if(chSel){
    var found = chLegalForSel.find(function(m){ return m.tr === r && m.tc === c; });
    if(found){
      chCommitMove(found);
      return;
    }
  }
  var pc = chBoard[r][c];
  if(pc && chColorOf(pc) === chMyColor){
    chSel = { r:r, c:c };
    var all = chGenAllLegalMoves(chBoard, chMyColor, chCastle, chEp);
    chLegalForSel = all.filter(function(m){ return m.fr === r && m.fc === c; });
  }else{
    chSel = null;
    chLegalForSel = [];
  }
  renderChessUI();
}

function chCommitMove(mv){
  var moverColor = chTurn;
  var applied = chApplyMoveOnBoard(chBoard, mv, chCastle);
  chBoard = applied.board;
  chCastle = applied.castle;
  chEp = applied.ep;
  chLastMove = { fr:mv.fr, fc:mv.fc, tr:mv.tr, tc:mv.tc };
  if(applied.captured){
    if(moverColor === 'w') chCapByW.push(applied.captured);
    else chCapByB.push(applied.captured);
  }
  chTurn = (moverColor === 'w') ? 'b' : 'w';
  chSel = null;
  chLegalForSel = [];
  chSeq++;

  var oppInChk = chInCheck(chBoard, chTurn);
  var oppMoves = chGenAllLegalMoves(chBoard, chTurn, chCastle, chEp);
  playChessMoveSound(applied.piece, !!applied.captured, oppInChk);

  if(oppMoves.length === 0){
    chOver = true;
    if(oppInChk){
      var iWon = (moverColor === chMyColor);
      $('chStatus').textContent = iWon ? 'كش مات! مبروك فزت 🎉' : (chMode === 'bot' ? 'كش مات! فاز الروبوت' : 'كش مات! فاز الخصم');
      if(iWon) recordStoreGameWin('chess');
    }else{
      $('chStatus').textContent = 'تعادل (لا توجد حركات متاحة)!';
    }
  }

  renderChessUI();
  if(chMode === 'friend'){
    chSendStateToFriend(applied.piece, !!applied.captured, oppInChk);
  }else if(!chOver && chMode === 'bot' && chTurn === 'b'){
    if(chBotTimer) clearTimeout(chBotTimer);
    chBotTimer = setTimeout(function(){ chBotTimer = null; chBotPlayStep(); }, 900);
  }
}

function chEvalBoard(b){
  var score = 0;
  for(var r = 0; r < 8; r++){
    for(var c = 0; c < 8; c++){
      var pc = b[r][c]; if(!pc) continue;
      var col = chColorOf(pc), pt = pc.toLowerCase();
      var v = CH_VALS[pt] || 0;
      /* Center control bonus */
      var centerDist = Math.abs(3.5 - r) + Math.abs(3.5 - c);
      var posBonus = (pt === 'p') ? ((col === 'b' ? r : (7 - r)) * 10) : Math.round((7 - centerDist) * (pt === 'n' || pt === 'b' ? 8 : 3));
      score += (col === 'b' ? 1 : -1) * (v + posBonus);
    }
  }
  return score;
}

function chMinimax(b, depth, alpha, beta, isBotTurn, castleObj, epObj){
  var col = isBotTurn ? 'b' : 'w';
  var moves = chGenAllLegalMoves(b, col, castleObj, epObj);
  if(moves.length === 0){
    if(chInCheck(b, col)) return isBotTurn ? (-19000 - depth) : (19000 + depth);
    return 0;
  }
  if(depth === 0) return chEvalBoard(b);

  /* Sort captures first for faster alpha-beta pruning */
  moves.sort(function(m1, m2){
    var c1 = b[m1.tr][m1.tc] ? (CH_VALS[b[m1.tr][m1.tc].toLowerCase()] || 0) : 0;
    var c2 = b[m2.tr][m2.tc] ? (CH_VALS[b[m2.tr][m2.tc].toLowerCase()] || 0) : 0;
    return c2 - c1;
  });

  if(isBotTurn){
    var best = -999999;
    for(var i = 0; i < moves.length; i++){
      var ap = chApplyMoveOnBoard(b, moves[i], castleObj);
      var val = chMinimax(ap.board, depth - 1, alpha, beta, false, ap.castle, ap.ep);
      if(val > best) best = val;
      if(best > alpha) alpha = best;
      if(beta <= alpha) break;
    }
    return best;
  }else{
    var bestMin = 999999;
    for(var j = 0; j < moves.length; j++){
      var ap2 = chApplyMoveOnBoard(b, moves[j], castleObj);
      var val2 = chMinimax(ap2.board, depth - 1, alpha, beta, true, ap2.castle, ap2.ep);
      if(val2 < bestMin) bestMin = val2;
      if(bestMin < beta) beta = bestMin;
      if(beta <= alpha) break;
    }
    return bestMin;
  }
}

function chBotPlayStep(){
  if(chOver || chMode !== 'bot' || chTurn !== 'b') return;
  var moves = chGenAllLegalMoves(chBoard, 'b', chCastle, chEp);
  if(!moves.length) return;
  var chosen = moves[0];

  if(chBotLevel === 'easy'){
    var caps = moves.filter(function(m){ return !!chBoard[m.tr][m.tc]; });
    if(caps.length && Math.random() < 0.45) chosen = caps[Math.floor(Math.random() * caps.length)];
    else chosen = moves[Math.floor(Math.random() * moves.length)];
  }else{
    var depth = (chBotLevel === 'hard') ? 2 : 1;
    var bestScore = -999999, bestList = [];
    for(var i = 0; i < moves.length; i++){
      var ap = chApplyMoveOnBoard(chBoard, moves[i], chCastle);
      var sc = chMinimax(ap.board, depth - 1, -999999, 999999, false, ap.castle, ap.ep);
      if(sc > bestScore){ bestScore = sc; bestList = [moves[i]]; }
      else if(sc === bestScore){ bestList.push(moves[i]); }
    }
    chosen = bestList[Math.floor(Math.random() * bestList.length)] || moves[0];
  }
  chCommitMove(chosen);
}

function restartChessGame(){
  chResetStateOnly();
  renderChessUI();
  if(chMode === 'friend') chSendStateToFriend('p', false, false);
}

function exitChessGame(){
  if(chMode === 'friend' && chSessionId){
    var pkt = { type: 'chess_exit', sessionId: chSessionId };
    if(chCh && chChReady){ try{ chCh.send({ type: 'broadcast', event: 'ch_pkt', payload: pkt }); }catch(e){} }
    else if(chFriendCode){ sendOneOffSig(chFriendCode, pkt); }
  }
  cleanupChessChannel();
  chOver = true;
  hideModal('chessPlayModal');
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
function getSpecificGameWins(gameId){
  var u = _stUser(); if(!u) return 0;
  var n = parseInt(lsGet('ourchat_wins_' + gameId + '_' + u) || '0', 10);
  return isNaN(n) || n < 0 ? 0 : n;
}
function getShopPurchasesCount(){
  var u = _stUser(); if(!u) return 0;
  var n = parseInt(lsGet('ourchat_purchases_' + u) || '0', 10);
  return isNaN(n) || n < 0 ? 0 : n;
}
function recordStorePurchaseCount(){
  var u = _stUser(); if(!u || isGuestMode) return;
  lsSet('ourchat_purchases_' + u, String(getShopPurchasesCount() + 1));
  refreshStarsUI();
}
function recordStoreGameWin(gameId){
  var u = _stUser(); if(!u || isGuestMode) return;
  var next = getGamesWonCount() + 1;
  lsSet('ourchat_games_won_' + u, String(next));
  if(gameId){
    var gNext = getSpecificGameWins(gameId) + 1;
    lsSet('ourchat_wins_' + gameId + '_' + u, String(gNext));
  }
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

var storeShowCompletedMissions = false;

/* Builds progressive endless chains: once you finish a tier, higher tiers unlock automatically! */
function _buildChainMissions(chainCfg, curVal, claimedMap){
  var all = [];
  var presets = chainCfg.presets;
  for(var i = 0; i < presets.length; i++){
    var p = presets[i];
    all.push({
      id: p.id,
      title: p.title,
      stars: p.stars,
      cur: Math.min(curVal, p.target),
      target: p.target,
      claimed: !!claimedMap[p.id]
    });
  }
  /* Generate endless higher tiers dynamically as the user completes previous ones */
  var lastPreset = presets[presets.length - 1];
  var extraIdx = 1;
  while(true){
    var lastEntry = all[all.length - 1];
    var unclaimedCount = all.filter(function(x){ return !x.claimed; }).length;
    if(unclaimedCount >= 2 && lastEntry.target > curVal) break;
    var nextTarget = lastPreset.target + extraIdx * chainCfg.step;
    var nextStars = lastPreset.stars + extraIdx * chainCfg.starStep;
    var nextId = chainCfg.prefix + nextTarget;
    all.push({
      id: nextId,
      title: chainCfg.fmtTitle(nextTarget),
      stars: nextStars,
      cur: Math.min(curVal, nextTarget),
      target: nextTarget,
      claimed: !!claimedMap[nextId]
    });
    extraIdx++;
    if(extraIdx > 60) break;
  }
  /* Keep all claimed (for optional history) + up to 2 active/upcoming tiers per chain */
  var activeShown = 0;
  return all.filter(function(m){
    if(m.claimed) return true;
    if(m.cur >= m.target) return true; /* Always show claimable! */
    activeShown++;
    return activeShown <= 2;
  });
}

function getStoreMissionsList(){
  var claimed = getClaimedMissionsMap();
  var friendsCnt = (typeof myFriends !== 'undefined' && Array.isArray(myFriends)) ? myFriends.length : 0;
  var groupsCnt = (typeof myGroups !== 'undefined' && Array.isArray(myGroups))
    ? myGroups.filter(function(g){ return typeof isCallCode === 'function' ? !isCallCode(g.code) : true; }).length
    : 0;
  var hasAv = !!(typeof me !== 'undefined' && me && (me.avatar_url || (typeof avatarsByCode !== 'undefined' && avatarsByCode[me.code])));
  var wins = getGamesWonCount();
  var chessWins = getSpecificGameWins('chess');
  var unoWins = getSpecificGameWins('uno');
  var buys = getShopPurchasesCount();
  var dailyId = 'daily_' + _todayKey();

  var list = [];

  /* 1. Endless Friends Chain (1 -> 3 -> 5 -> 10 -> 15 -> 20 -> 30 -> 50 -> +25 forever!) */
  list = list.concat(_buildChainMissions({
    prefix: 'add_f',
    step: 25,
    starStep: 80,
    fmtTitle: function(n){ return 'أضف ' + arDigits(n) + ' صديقاً'; },
    presets: [
      { id:'add_f1',  target:1,  stars:5,   title:'أضف أول صديق' },
      { id:'add_f3',  target:3,  stars:15,  title:'أضف 3 أصدقاء' },
      { id:'add_f5',  target:5,  stars:25,  title:'أضف 5 أصدقاء' },
      { id:'add_f10', target:10, stars:50,  title:'أضف 10 أصدقاء' },
      { id:'add_f15', target:15, stars:65,  title:'أضف 15 صديقاً' },
      { id:'add_f20', target:20, stars:85,  title:'أضف 20 صديقاً' },
      { id:'add_f30', target:30, stars:120, title:'أضف 30 صديقاً' },
      { id:'add_f50', target:50, stars:200, title:'أضف 50 صديقاً' }
    ]
  }, friendsCnt, claimed));

  /* 2. Endless Game Wins Chain (1 -> 3 -> 5 -> 10 -> 15 -> 25 -> 40 -> +20 forever!) */
  list = list.concat(_buildChainMissions({
    prefix: 'win_',
    step: 20,
    starStep: 80,
    fmtTitle: function(n){ return 'فُز بـ ' + arDigits(n) + ' لعبة في المتجر'; },
    presets: [
      { id:'win_1',  target:1,  stars:15,  title:'فُز بأول لعبة في المتجر' },
      { id:'win_3',  target:3,  stars:30,  title:'فُز بـ 3 ألعاب في المتجر' },
      { id:'win_5',  target:5,  stars:45,  title:'فُز بـ 5 ألعاب في المتجر' },
      { id:'win_10', target:10, stars:75,  title:'فُز بـ 10 ألعاب في المتجر' },
      { id:'win_15', target:15, stars:100, title:'فُز بـ 15 لعبة في المتجر' },
      { id:'win_25', target:25, stars:150, title:'فُز بـ 25 لعبة في المتجر' },
      { id:'win_40', target:40, stars:220, title:'فُز بـ 40 لعبة في المتجر' }
    ]
  }, wins, claimed));

  /* 3. Chess Wins Chain */
  list = list.concat(_buildChainMissions({
    prefix: 'ch_win_',
    step: 10,
    starStep: 60,
    fmtTitle: function(n){ return 'فُز بـ ' + arDigits(n) + ' مباراة شطرنج ♞'; },
    presets: [
      { id:'ch_win_1',  target:1,  stars:20,  title:'فُز بأول مباراة شطرنج ♞' },
      { id:'ch_win_3',  target:3,  stars:40,  title:'فُز بـ 3 مباريات شطرنج ♞' },
      { id:'ch_win_5',  target:5,  stars:65,  title:'فُز بـ 5 مباريات شطرنج ♞' },
      { id:'ch_win_10', target:10, stars:110, title:'فُز بـ 10 مباريات شطرنج ♞' }
    ]
  }, chessWins, claimed));

  /* 4. UNO Wins Chain */
  list = list.concat(_buildChainMissions({
    prefix: 'uno_win_',
    step: 10,
    starStep: 55,
    fmtTitle: function(n){ return 'فُز بـ ' + arDigits(n) + ' مباراة أونو 🃏'; },
    presets: [
      { id:'uno_win_1',  target:1,  stars:15,  title:'فُز بأول مباراة أونو 🃏' },
      { id:'uno_win_3',  target:3,  stars:35,  title:'فُز بـ 3 مباريات أونو 🃏' },
      { id:'uno_win_5',  target:5,  stars:55,  title:'فُز بـ 5 مباريات أونو 🃏' },
      { id:'uno_win_10', target:10, stars:100, title:'فُز بـ 10 مباريات أونو 🃏' }
    ]
  }, unoWins, claimed));

  /* 5. Endless Groups Chain */
  list = list.concat(_buildChainMissions({
    prefix: 'grp_',
    step: 5,
    starStep: 40,
    fmtTitle: function(n){ return 'انضم إلى ' + arDigits(n) + ' مجموعات'; },
    presets: [
      { id:'grp_1',  target:1,  stars:15, title:'أنشئ أو انضم لمجموعة' },
      { id:'grp_3',  target:3,  stars:30, title:'انضم إلى 3 مجموعات' },
      { id:'grp_5',  target:5,  stars:50, title:'انضم إلى 5 مجموعات' },
      { id:'grp_10', target:10, stars:90, title:'انضم إلى 10 مجموعات' }
    ]
  }, groupsCnt, claimed));

  /* 6. Endless Shop Purchases Chain */
  list = list.concat(_buildChainMissions({
    prefix: 'buy_',
    step: 5,
    starStep: 45,
    fmtTitle: function(n){ return 'اشترِ ' + arDigits(n) + ' مميزات من المتجر'; },
    presets: [
      { id:'buy_1', target:1, stars:15, title:'اشترِ أول ميزة من المتجر' },
      { id:'buy_3', target:3, stars:35, title:'اشترِ 3 مميزات من المتجر' },
      { id:'buy_5', target:5, stars:60, title:'اشترِ 5 مميزات من المتجر' }
    ]
  }, buys, claimed));

  /* 7. Profile photo & Daily Login */
  list.push({ id:'set_av',  title:'ضع صورة لحسابك الشخصي', stars:10, cur:hasAv ? 1 : 0, target:1, claimed:!!claimed['set_av'] });
  list.push({ id:dailyId,   title:'مكافأة الدخول اليومي',   stars:10, cur:1,             target:1, claimed:!!claimed[dailyId] });

  return list;
}

function countClaimableMissions(){
  if(!_stUser() || (typeof isGuestMode !== 'undefined' && isGuestMode)) return 0;
  return getStoreMissionsList().filter(function(m){ return m.cur >= m.target && !m.claimed; }).length;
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
  recordStorePurchaseCount();
  renderStoreShop();
  toast('مبروك! تم شراء وتفعيل إطار "' + item.label + '" ✨', 'ok');
}

function toggleCompletedMissionsView(){
  storeShowCompletedMissions = !storeShowCompletedMissions;
  renderStoreMissions();
}

function renderStoreMissions(){
  var wrap = $('storeMissionsWrap');
  if(!wrap) return;
  var allList = getStoreMissionsList();
  var claimedCount = allList.filter(function(m){ return m.claimed; }).length;
  var stageNum = Math.floor(claimedCount / 5) + 1;
  var visible = storeShowCompletedMissions ? allList : allList.filter(function(m){ return !m.claimed; });

  /* Put ready-to-claim missions at the very top */
  visible.sort(function(a, b){
    var ra = (!a.claimed && a.cur >= a.target) ? 0 : (a.claimed ? 2 : 1);
    var rb = (!b.claimed && b.cur >= b.target) ? 0 : (b.claimed ? 2 : 1);
    return ra - rb;
  });

  var rows = visible.map(function(m){
    var isClaimed = !!m.claimed;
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

  var foot = '<div class="missions-foot" style="padding:8px 10px;background:var(--surface-2);border-top:1px solid var(--line)">'
    + '<span style="font-size:calc(12.5px*var(--fs));font-weight:700;color:var(--sub)">🏆 المستوى ' + arDigits(stageNum) + ' • أنجزت ' + arDigits(claimedCount) + ' مهمة</span>'
    + (claimedCount > 0 ? '<button type="button" class="m-btn ghost sm" style="min-height:30px;padding:4px 10px" onclick="toggleCompletedMissionsView()">' + (storeShowCompletedMissions ? 'إخفاء المستلمة' : 'عرض المستلمة (' + arDigits(claimedCount) + ')') + '</button>' : '')
    + '</div>';

  wrap.innerHTML = '<table class="missions-tbl">'
    + '<thead><tr><th>المهمة</th><th>النجوم</th><th style="text-align:left">الحالة</th></tr></thead>'
    + '<tbody>' + rows + '</tbody></table>' + foot;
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
      recordStorePurchaseCount();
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
      recordStorePurchaseCount();
      shopSelectedFile = null;
      toast('تم تعيين الصورة الخاصة للصديق ✓ (-⭐ ' + arDigits(perk.price) + ')', 'ok');
      renderStoreShop(); renderStoreMissions();
      showGamesStep('store');
    }finally{ setBusy(btn, false); }
  }else if(shopActMode === 'emoji'){
    if(!shopSelectedEmoji){ m.textContent = 'اختر إيموجي أولاً.'; return; }
    if(typeof setFriendEmoji === 'function') setFriendEmoji(code, shopSelectedEmoji);
    setUserStars(stars - perk.price);
    recordStorePurchaseCount();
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
