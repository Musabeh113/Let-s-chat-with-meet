/* ---------- Multi-Language Support (ar, en, zh, am) ---------- */
var APP_I18N = {
  ar: {
    dir: 'rtl',
    langCode: 'ar',
    chatsTab: 'المحادثات',
    friendsTab: 'جهات الاتصال',
    roomsTab: 'المجموعات',
    chatsTitle: 'المحادثات',
    inviteBtn: 'ادعُ صديق',
    friendsTitle: 'جهات الاتصال',
    roomsTitle: 'المجموعات',
    searchChats: 'ابحث باسم شخص أو مجموعة',
    searchFriends: 'ابحث بالاسم',
    searchRooms: 'ابحث عن مجموعة',
    msgPlaceholder: 'اكتب رسالتك…',
    sendBtn: 'إرسال',
    voiceLbl: 'صوت',
    filesLbl: 'ملفات',
    emojiLbl: 'وجوه',
    myAccount: 'حسابي',
    helpTitle: 'المساعدة',
    fontSize: 'حجم الخط',
    fontNormal: 'عادي',
    fontLarge: 'كبير',
    fontXLarge: 'أكبر',
    msgSound: 'صوت الرسائل',
    enablePush: 'شغّل التنبيهات ورنين المكالمات',
    installApp: 'تحميل وتثبيت التطبيق',
    logout: 'تسجيل الخروج',
    addPerson: 'إضافة شخص',
    permGroup: 'مجموعة عائلية',
    tempGroup: 'مجموعة مؤقتة',
    myGroups: 'مجموعاتك',
    langChanged: 'تم تغيير اللغة إلى العربية ✓'
  },
  en: {
    dir: 'ltr',
    langCode: 'en',
    chatsTab: 'Chats',
    friendsTab: 'Contacts',
    roomsTab: 'Groups',
    chatsTitle: 'Chats',
    inviteBtn: 'Invite',
    friendsTitle: 'Contacts',
    roomsTitle: 'Groups',
    searchChats: 'Search person or group',
    searchFriends: 'Search by name',
    searchRooms: 'Search groups',
    msgPlaceholder: 'Type a message…',
    sendBtn: 'Send',
    voiceLbl: 'Voice',
    filesLbl: 'Files',
    emojiLbl: 'Emoji',
    myAccount: 'My Account',
    helpTitle: 'Help',
    fontSize: 'Font Size',
    fontNormal: 'Normal',
    fontLarge: 'Large',
    fontXLarge: 'Extra Large',
    msgSound: 'Message Sound',
    enablePush: 'Enable Notifications & Ringtone',
    installApp: 'Download & Install App',
    logout: 'Log Out',
    addPerson: 'Add Person',
    permGroup: 'Family Group',
    tempGroup: 'Temporary Group',
    myGroups: 'Your Groups',
    langChanged: 'Language changed to English ✓'
  },
  am: {
    dir: 'ltr',
    langCode: 'am',
    chatsTab: 'ውይይቶች',
    friendsTab: 'እውቂያዎች',
    roomsTab: 'ቡድኖች',
    chatsTitle: 'ውይይቶች',
    inviteBtn: 'ጋብዝ',
    friendsTitle: 'እውቂያዎች',
    roomsTitle: 'ቡድኖች',
    searchChats: 'ሰው ወይም ቡድን ይፈልጉ',
    searchFriends: 'በስም ይፈልጉ',
    searchRooms: 'ቡድን ይፈልጉ',
    msgPlaceholder: 'መልዕክት ይጻፉ…',
    sendBtn: 'ላክ',
    voiceLbl: 'ድምጽ',
    filesLbl: 'ፋይሎች',
    emojiLbl: 'ስሜት ገላጭ',
    myAccount: 'መለያዬ',
    helpTitle: 'እርዳታ',
    fontSize: 'የፊደል መጠን',
    fontNormal: 'መደበኛ',
    fontLarge: 'ትልቅ',
    fontXLarge: 'በጣም ትልቅ',
    msgSound: 'የመልዕክት ድምጽ',
    enablePush: 'ማሳወቂያ እና ጥሪ ድምጽ ያብሩ',
    installApp: 'መተግበሪያውን ያውርዱ እና ይጫኑ',
    logout: 'ውጣ',
    addPerson: 'ሰው ጨምር',
    permGroup: 'የቤተሰብ ቡድን',
    tempGroup: 'ጊዜያዊ ቡድን',
    myGroups: 'ቡድኖችዎ',
    langChanged: 'ቋንቋው ወደ አማርኛ ተቀይሯል ✓'
  }
};

function getAppLang(){
  var l = lsGet('ui_lang') || 'ar';
  return APP_I18N[l] ? l : 'ar';
}

function applyAppLanguage(lang, silent){
  var code = APP_I18N[lang] ? lang : 'ar';
  var t = APP_I18N[code];
  lsSet('ui_lang', code);
  document.documentElement.setAttribute('lang', t.langCode);
  document.documentElement.setAttribute('dir', t.dir);

  var sel = $('langSelect');
  if(sel && sel.value !== code) sel.value = code;

  // Bottom / top nav tabs
  var tc = $('tab-chats'); if(tc && tc.children[1]) tc.children[1].textContent = t.chatsTab;
  var tf = $('tab-friends'); if(tf && tf.children[1]) tf.children[1].textContent = t.friendsTab;
  var tr = $('tab-rooms'); if(tr && tr.children[1]) tr.children[1].textContent = t.roomsTab;

  // Section titles & search inputs
  var sbH1 = document.querySelector('#tgSidebar .tg-sb-hdr h1');
  if(sbH1) sbH1.textContent = t.chatsTitle;
  if($('inviteFriendsLbl') && t.inviteBtn) $('inviteFriendsLbl').textContent = t.inviteBtn;
  var frH1 = document.querySelector('#friendsView .tg-sb-hdr h1');
  if(frH1) frH1.textContent = t.friendsTitle;
  var rmH1 = document.querySelector('#roomsView .tg-sb-hdr h1');
  if(rmH1) rmH1.textContent = t.roomsTitle;

  if($('srchChats')) $('srchChats').placeholder = t.searchChats;
  if($('srchFriends')) $('srchFriends').placeholder = t.searchFriends;
  if($('srchRooms')) $('srchRooms').placeholder = t.searchRooms;
  if($('i-msg')) $('i-msg').placeholder = t.msgPlaceholder;

  var attLbl = document.querySelector('#attachBtn .act-lbl');
  if(attLbl) attLbl.textContent = t.filesLbl;
  var emLbl = document.querySelector('#emojiBtn .act-lbl');
  if(emLbl) emLbl.textContent = t.emojiLbl;
  if($('mainActLbl') && $('mainActBtn') && $('mainActBtn').dataset.mode !== 'send'){
    $('mainActLbl').textContent = t.voiceLbl;
  }

  // Profile modal labels
  var mpH3 = document.querySelector('#myProfileModal .modal-hdr h3');
  if(mpH3) mpH3.textContent = t.myAccount;
  var fsBtns = document.querySelectorAll('#fsSeg button');
  if(fsBtns.length >= 3){
    fsBtns[0].textContent = t.fontNormal;
    fsBtns[1].textContent = t.fontLarge;
    fsBtns[2].textContent = t.fontXLarge;
  }
  var instSpan = document.querySelector('#installBtn span');
  if(instSpan) instSpan.textContent = t.installApp;
  var logSpan = document.querySelector('#myProfileModal .logout-row button span');
  if(logSpan) logSpan.textContent = t.logout;

  var addTileTitle = document.querySelector('#friendsView .action-tile .at-title');
  if(addTileTitle) addTileTitle.textContent = t.addPerson;
  var rmSecTitle = document.querySelector('#roomsView .sec-title');
  if(rmSecTitle) rmSecTitle.textContent = t.myGroups;

  if(!silent && typeof toast === 'function'){
    toast(t.langChanged, 'ok');
  }
}
