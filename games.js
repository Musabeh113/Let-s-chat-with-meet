/* =========================================================
   Our chat — Dedicated Games Store Module (games.js)
   Add more games/programs inside STORE_GAMES_LIST.
   ========================================================= */
(function(){
  var styleEl = document.createElement('style');
  styleEl.id = 'ourChatGamesStyle';
  styleEl.textContent = '\n.store-list{display:grid;grid-template-columns:1fr;gap:10px;margin:10px 0}\n.store-app-card{border:1.5px solid var(--line);border-radius:18px;padding:14px;background:var(--surface-2);display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:right;width:100%}\n.store-app-card.selected{border-color:var(--accent);background:var(--accent-softer)}\n.store-app-title{font-weight:700;font-size:16px}\n.store-app-sub{font-size:13px;color:var(--sub);margin-top:2px}\n.xo-board{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:270px;margin:14px auto}\n.xo-cell{aspect-ratio:1/1;border:2px solid var(--line);border-radius:16px;background:var(--surface);font-size:32px;font-weight:700;display:flex;align-items:center;justify-content:center;color:var(--ink)}\n.xo-cell.x{color:var(--accent)}\n.xo-cell.o{color:var(--err)}\n.xo-status{font-weight:700;font-size:16px;margin:8px 0;color:var(--ink)}\n.ring-timer-pill{display:inline-block;background:var(--saffron-soft);color:var(--saffron-ink);font-weight:700;padding:4px 12px;border-radius:999px;font-size:14px;margin:6px 0}\n';
  document.head.appendChild(styleEl);

  var wrap = document.createElement('div');
  wrap.id = 'ourChatGamesModalsWrap';
  wrap.innerHTML = '\n<div id="gamesModal" class="modal-backdrop top" onclick="if(event.target===this)hideModal(\'gamesModal\')">\n  <div class="modal-card" role="dialog" aria-modal="true" aria-label="المتجر">\n    <div class="modal-hdr"><h3>المتجر</h3><button type="button" class="m-icon-btn x-btn" onclick="hideModal(\'gamesModal\')" aria-label="إغلاق"><i data-ic="close"></i></button></div>\n\n    <div id="gmStepStore">\n      <div class="field-hint">البرامج والألعاب المتوفرة في المتجر:</div>\n      <div id="storeGamesList" class="store-list"></div>\n      <button type="button" class="m-btn lg full" id="btnChooseStoreGame" onclick="confirmStoreSelection()">اختيار</button>\n    </div>\n\n    <div id="gmStepModes" class="hidden">\n      <div class="field-hint" id="gmSelectedGameLbl">البرنامج المختار: إكس أو (X O)</div>\n      <button type="button" class="m-btn lg full" onclick="goToBotLevels()">اللعب مع شخص آلي</button>\n      <button type="button" class="m-btn tonal lg full" onclick="openFriendsForGame()">اللعب مع الأصدقاء</button>\n      <button type="button" class="m-btn ghost full" onclick="showGamesStep(\'store\')">رجوع إلى المتجر</button>\n    </div>\n\n    <div id="gmStepBotLevel" class="hidden">\n      <div class="field-hint">اختر مستوى الصعوبة للروبوت الآلي:</div>\n      <button type="button" class="m-btn success lg full" onclick="startBotGame(\'easy\')">سهل</button>\n      <button type="button" class="m-btn tonal lg full" onclick="startBotGame(\'medium\')">متوسط</button>\n      <button type="button" class="m-btn danger lg full" onclick="startBotGame(\'hard\')">صعب</button>\n      <button type="button" class="m-btn ghost full" onclick="showGamesStep(\'modes\')">رجوع</button>\n    </div>\n\n    <div id="gmStepFriends" class="hidden">\n      <div class="field-hint">اختر صديقاً لإرسال مشاركة اللعب إليه:</div>\n      <div id="gmFriendsGameList" style="display:flex;flex-direction:column;gap:8px;margin:10px 0"></div>\n      <button type="button" class="m-btn ghost full" onclick="showGamesStep(\'modes\')">رجوع</button>\n    </div>\n\n    <div id="gmStepRinging" class="hidden center-txt">\n      <div class="modal-ic ring"><i data-ic="bell"></i></div>\n      <h3 id="gmRingTitle" style="margin:6px 0">جارٍ الرنين على الصديق…</h3>\n      <div class="ring-timer-pill" id="gmRingTimer">01:00</div>\n      <p class="dlg-body" id="gmRingSub">لديه دقيقة واحدة للرد على الدعوة.</p>\n      <button type="button" class="m-btn danger-soft full" onclick="cancelGameRing()">إلغاء الرنين</button>\n    </div>\n  </div>\n</div>\n\n<div id="xoPlayModal" class="modal-backdrop top">\n  <div class="modal-card center-txt" role="dialog" aria-modal="true" aria-label="لعبة إكس أو">\n    <div class="modal-hdr">\n      <h3 id="xoTitle">إكس أو (X O)</h3>\n      <button type="button" class="m-icon-btn x-btn" onclick="exitXoGame()" aria-label="إغلاق"><i data-ic="close"></i></button>\n    </div>\n    <div id="xoSubInfo" class="field-hint"></div>\n    <div id="xoStatus" class="xo-status">دورك (X)</div>\n    <div id="xoBoard" class="xo-board"></div>\n    <div class="btn-pair" style="margin-top:12px">\n      <button type="button" class="m-btn tonal" onclick="restartXoGame()">إعادة اللعب</button>\n      <button type="button" class="m-btn ghost" onclick="exitXoGame()">خروج</button>\n    </div>\n  </div>\n</div>\n';
  document.body.appendChild(wrap);
  if (typeof hydrateIcons === 'function') hydrateIcons(wrap);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureGamesButtonInProfile);
  } else {
    ensureGamesButtonInProfile();
  }
  var obs = new MutationObserver(function(){ ensureGamesButtonInProfile(); });
  obs.observe(document.documentElement, { childList: true, subtree: true });
})();

// أضف البرامج والألعاب الجديدة هنا مستقبلاً
var STORE_GAMES_LIST = [
  {
    id: 'xo',
    title: 'إكس أو (X O)',
    subtitle: 'برنامج لعبة X و O ضد الروبوت أو ضد الأصدقاء'
  }
];

var selectedGameType = 'xo';
var xoBoardState = ['','','','','','','','',''];
var xoTurn = 'X';
var xoMode = 'bot';
var xoBotLevel = 'easy';
var xoOver = false;
var xoFriendCode = null;
var xoGameSessionId = null;
var gmRingInterval = null;
var gmRingLeftSec = 60;
var gmRingingCode = null;
var gmPendingInvite = null;

function ensureGamesButtonInProfile(){
  var profModal = $('myProfileModal');
  if(!profModal) return;
  if(!$('openStoreGamesBtn')){
    var helpBtn = profModal.querySelector('button[onclick*="openHelp"]');
    if(helpBtn && helpBtn.parentNode){
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'openStoreGamesBtn';
      b.className = 'm-btn tonal full';
      b.style.marginTop = '14px';
      b.onclick = openGamesModal;
      b.innerHTML = (typeof ic === 'function' ? ic('forum','svg-ic-sm') : '') + '<span>الألعاب</span>';
      helpBtn.parentNode.insertBefore(b, helpBtn);
    }
  }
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

function openGamesModal(){
  toggleMyProfile(false);
  renderStoreGamesList();
  showGamesStep('store');
  showModal('gamesModal');
}

function showGamesStep(step){
  $('gmStepStore').classList.toggle('hidden', step !== 'store');
  $('gmStepModes').classList.toggle('hidden', step !== 'modes');
  $('gmStepBotLevel').classList.toggle('hidden', step !== 'bot');
  $('gmStepFriends').classList.toggle('hidden', step !== 'friends');
  $('gmStepRinging').classList.toggle('hidden', step !== 'ringing');
}

function selectGameOption(gType){
  selectedGameType = gType || 'xo';
  renderStoreGamesList();
}

function confirmStoreSelection(){
  var found = STORE_GAMES_LIST.find(function(g){return g.id === selectedGameType}) || STORE_GAMES_LIST[0];
  if(found) selectedGameType = found.id;
  $('gmSelectedGameLbl').textContent = 'البرنامج المختار: ' + (found ? found.title : 'إكس أو (X O)');
  showGamesStep('modes');
}

function goToBotLevels(){
  showGamesStep('bot');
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

function inviteFriendToGame(friendCode){
  if(!friendCode || !me) return;
  var nm = namesByCode[friendCode] || friendCode;
  var isOn = !!onlineCodes[friendCode];
  var sessId = 'xo_' + Date.now() + '_' + Math.random().toString(36).slice(2,6);
  sendOneOffSig(friendCode, {
    type: 'game_invite',
    game: selectedGameType,
    sessionId: sessId,
    fromCode: me.code,
    fromName: me.name || me.user
  });
  triggerPushNotification(friendCode, 'دعوة لعبة من ' + (me.name || me.user));

  if(isOn){
    toast('تم إرسال مشاركة البرنامج إلى ' + nm + ' (متصل الآن) ✓', 'ok');
    startFriendXoGame(friendCode, sessId, 'X');
    hideModal('gamesModal');
  }else{
    startGameRingCountdown(friendCode, nm, sessId);
  }
}

function startGameRingCountdown(friendCode, friendName, sessId){
  stopGameRingInterval();
  gmRingingCode = friendCode;
  gmRingLeftSec = 60;
  xoGameSessionId = sessId;
  $('gmRingTitle').textContent = 'جارٍ الرنين على ' + friendName + '…';
  $('gmRingSub').textContent = 'إذا لم يرد خلال دقيقة واحدة فستنتهي المحاولة وعليك إرسال الدعوة مرة أخرى.';
  updateGmRingTimerText();
  showGamesStep('ringing');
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
  if(gmRingInterval){clearInterval(gmRingInterval);gmRingInterval=null}
  gmRingingCode = null;
}

function cancelGameRing(){
  if(gmRingingCode && xoGameSessionId){
    sendOneOffSig(gmRingingCode, {type: 'game_ring_cancel', sessionId: xoGameSessionId});
  }
  stopGameRingInterval();
  showGamesStep('friends');
}

var _origHandleSig = typeof handleSig === 'function' ? handleSig : null;
handleSig = async function(data){
  if(data && data.type === 'game_invite'){
    gmPendingInvite = data;
    var ok = await uiConfirm(
      'دعوة لعبة من المتجر',
      (data.fromName || data.fromCode || 'صديق') + ' يدعوك للعب إكس أو (X O). هل تريد القبول؟',
      'قبول اللعب',
      false,
      'forum'
    );
    if(ok && gmPendingInvite){
      var inv = gmPendingInvite; gmPendingInvite = null;
      sendOneOffSig(inv.fromCode, {type: 'game_accept', sessionId: inv.sessionId, fromCode: me ? me.code : ''});
      startFriendXoGame(inv.fromCode, inv.sessionId, 'O');
    }else if(gmPendingInvite){
      var inv2 = gmPendingInvite; gmPendingInvite = null;
      sendOneOffSig(inv2.fromCode, {type: 'game_decline', sessionId: inv2.sessionId});
    }
    return;
  }
  if(data && data.type === 'game_accept'){
    if(xoGameSessionId && data.sessionId === xoGameSessionId){
      stopGameRingInterval();
      hideModal('gamesModal');
      toast('قبل الصديق دعوة اللعب! ابدأ اللعب الآن ✓', 'ok');
      startFriendXoGame(data.fromCode, data.sessionId, 'X');
    }
    return;
  }
  if(data && data.type === 'game_decline'){
    if(xoGameSessionId && data.sessionId === xoGameSessionId){
      stopGameRingInterval();
      showGamesStep('friends');
      toast('اعتذر الصديق عن اللعب الآن.', 'err');
    }
    return;
  }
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
      resetXoBoardOnly();
      renderXoBoard();
    }
    return;
  }
  if(data && data.type === 'game_exit'){
    if(xoMode === 'friend' && xoGameSessionId && data.sessionId === xoGameSessionId){
      xoOver = true;
      $('xoStatus').textContent = 'غادر الطرف الآخر اللعبة.';
    }
    return;
  }
  if(_origHandleSig) return _origHandleSig(data);
};

function startBotGame(level){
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

function renderXoBoard(){
  var el = $('xoBoard');
  if(!el) return;
  el.innerHTML = xoBoardState.map(function(val, idx){
    var cls = 'xo-cell' + (val === 'X' ? ' x' : (val === 'O' ? ' o' : ''));
    return '<button type="button" class="'+cls+'" onclick="onXoCellClick('+idx+')">'+esc(val)+'</button>';
  }).join('');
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

function getWinnerXo(b){
  var lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for(var i=0;i<lines.length;i++){
    var a=lines[i][0],c=lines[i][1],d=lines[i][2];
    if(b[a] && b[a]===b[c] && b[a]===b[d]) return b[a];
  }
  if(b.every(function(x){return !!x})) return 'draw';
  return null;
}

function checkXoGameEnd(){
  var w = getWinnerXo(xoBoardState);
  if(!w) return;
  xoOver = true;
  if(w === 'draw'){
    $('xoStatus').textContent = 'تعادل!';
  }else if(xoMode === 'bot'){
    $('xoStatus').textContent = w === 'X' ? 'مبروك! فزت (X)' : 'فاز الروبوت (O)';
  }else{
    var mySym = window._myXoSymbol || 'X';
    $('xoStatus').textContent = w === mySym ? ('مبروك! فزت (' + mySym + ')') : ('فاز الخصم (' + w + ')');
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
      if(!b[i]){
        b[i]='O';
        best = Math.max(best, minimaxXo(b, false));
        b[i]='';
      }
    }
    return best;
  }else{
    var bestMin = 999;
    for(var j=0;j<9;j++){
      if(!b[j]){
        b[j]='X';
        bestMin = Math.min(bestMin, minimaxXo(b, true));
        b[j]='';
      }
    }
    return bestMin;
  }
}

function pickBotMove(level){
  var empty = [];
  for(var i=0;i<9;i++) if(!xoBoardState[i]) empty.push(i);
  if(!empty.length) return -1;
  if(level === 'easy'){
    return empty[Math.floor(Math.random()*empty.length)];
  }
  if(level === 'medium'){
    var winM = findImmediateWinMove(xoBoardState, 'O');
    if(winM >= 0) return winM;
    var blockM = findImmediateWinMove(xoBoardState, 'X');
    if(blockM >= 0 && Math.random() < 0.7) return blockM;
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
