const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let medicines = [];
const HISTORY_KEY = 'medyquery-reports-v1';

async function api(url, options={}) {
  const response = await fetch(url, {
    ...options,
    headers: {'Content-Type':'application/json', ...(options.headers||{})}
  });
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

// Simple page navigation
function showPage(page) {
  const valid=['home','search','review','nearby','history','learn','emergency'];
  if (!valid.includes(page)) page='home';
  document.querySelectorAll('main > section').forEach(section => {
    const visible = section.id === page ||
      (page === 'home' && (section.classList.contains('hero') || section.classList.contains('quickbar')));
    section.classList.toggle('page-hidden', !visible);
  });
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#'+page));
  $('#nav')?.classList.remove('open');
  window.scrollTo({top:0,behavior:'instant'});
}
function navigate(page){ location.hash='#'+page; showPage(page); }
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();navigate(a.getAttribute('href').slice(1))}));
document.querySelectorAll('.quickbar a,.hero-actions a').forEach(a=>a.addEventListener('click',e=>{
  const page=a.getAttribute('href')?.slice(1);
  if(page && ['search','review','nearby','emergency'].includes(page)){e.preventDefault();navigate(page)}
}));
$('#menuBtn')?.addEventListener('click',()=>$('#nav').classList.toggle('open'));
window.addEventListener('hashchange',()=>showPage(location.hash.slice(1)||'home'));
showPage(location.hash.slice(1)||'home');

// Lightweight interface translations (English, Bengali, Hindi).
const UI_TRANSLATIONS = {
  bn: {
    'Home':'হোম','Medicine library':'ওষুধের তালিকা','Prescription review':'প্রেসক্রিপশন পর্যালোচনা','Find care':'চিকিৎসা খুঁজুন','Review history':'পর্যালোচনার ইতিহাস','Health awareness':'স্বাস্থ্য সচেতনতা',
    'MEDICATION REVIEW • HEALTH AWARENESS':'ওষুধ পর্যালোচনা • স্বাস্থ্য সচেতনতা','MEDICINE SAFETY FOR EVERYONE':'সবার জন্য ওষুধের নিরাপত্তা','Understand your medicines.':'আপনার ওষুধ সম্পর্কে জানুন।','Make informed choices.':'জেনে-বুঝে সিদ্ধান্ত নিন।','Organise typed prescriptions, review medicine names and prepare better questions for your doctor or pharmacist.':'টাইপ করা প্রেসক্রিপশন সাজান, ওষুধের নাম যাচাই করুন এবং চিকিৎসক বা ফার্মাসিস্টকে করার জন্য প্রশ্ন প্রস্তুত করুন।',
    'Review a prescription →':'প্রেসক্রিপশন পর্যালোচনা করুন →','Search medicines':'ওষুধ খুঁজুন','✓ Typed prescription OCR':'✓ টাইপ করা প্রেসক্রিপশন OCR','✓ 3 interface languages':'✓ ৩টি ইন্টারফেস ভাষা','Care at every age':'সব বয়সে যত্ন','Supporting healthier, more confident lives':'স্বাস্থ্যকর ও আত্মবিশ্বাসী জীবনের সহায়তা','Medicine review':'ওষুধ পর্যালোচনা','Organise your list':'আপনার তালিকা সাজান','Health information':'স্বাস্থ্য তথ্য','Simple language':'সহজ ভাষা','Your health. Better understood.':'আপনার স্বাস্থ্য। আরও ভালোভাবে বুঝুন।',
    'Check medicines':'ওষুধ যাচাই করুন','Upload or add a list':'তালিকা আপলোড বা যোগ করুন','Medicine catalogue':'ওষুধের ক্যাটালগ','Find nearby care':'কাছাকাছি চিকিৎসা খুঁজুন','Hospitals and clinics':'হাসপাতাল ও ক্লিনিক','Emergency numbers':'জরুরি নম্বর','Government helplines':'সরকারি হেল্পলাইন',
    'MEDICINE LIBRARY':'ওষুধের তালিকা','Search the demonstration catalogue by generic name or alias.':'জেনেরিক নাম বা বিকল্প নাম দিয়ে নমুনা ক্যাটালগে খুঁজুন।','Try paracetamol, cetirizine or metformin':'paracetamol, cetirizine বা metformin লিখে দেখুন','Popular':'জনপ্রিয়','Catalogue entries are demonstration data, not a verified national drug registry. Confirm product details with a pharmacist.':'ক্যাটালগের তথ্য প্রদর্শনীর জন্য, যাচাইকৃত জাতীয় ওষুধের তালিকা নয়। ফার্মাসিস্টের কাছে পণ্যের তথ্য নিশ্চিত করুন।',
    'TYPED PRESCRIPTION REVIEW':'টাইপ করা প্রেসক্রিপশন পর্যালোচনা','Extract medicine lines only':'শুধু ওষুধের লাইন শনাক্ত করুন','Upload a clearly typed prescription. OCR filters for medicine names found in the local catalogue and ignores unrelated page text.':'পরিষ্কারভাবে টাইপ করা প্রেসক্রিপশন আপলোড করুন। OCR স্থানীয় ক্যাটালগে থাকা ওষুধের নাম খুঁজবে এবং অপ্রাসঙ্গিক লেখা বাদ দেবে।','Upload typed prescription':'টাইপ করা প্রেসক্রিপশন আপলোড','Supported: typed JPG, PNG, WEBP or PDF. Handwritten prescriptions are intentionally unsupported because recognition may be unsafe.':'সমর্থিত: টাইপ করা JPG, PNG, WEBP বা PDF। ভুল শনাক্তকরণের ঝুঁকির কারণে হাতে লেখা প্রেসক্রিপশন সমর্থিত নয়।','Choose typed prescription':'টাইপ করা প্রেসক্রিপশন বেছে নিন','JPG, PNG, WEBP or PDF · Max 15 MB':'JPG, PNG, WEBP বা PDF · সর্বোচ্চ ১৫ MB','Prescription language':'প্রেসক্রিপশনের ভাষা','English (recommended)':'ইংরেজি (প্রস্তাবিত)','Only typed prescriptions are supported. Review extracted entries, then generate your report.':'শুধু টাইপ করা প্রেসক্রিপশন সমর্থিত। শনাক্ত করা তথ্য যাচাই করে রিপোর্ট তৈরি করুন।','OCR runs in your browser. The original prescription file is not uploaded or stored by MedyQuery.':'OCR আপনার ব্রাউজারেই চলে। মূল প্রেসক্রিপশন MedyQuery-তে আপলোড বা সংরক্ষণ করা হয় না।','Add medicines manually':'নিজে ওষুধ যোগ করুন','Use the generic name when known. Strength and instructions are optional.':'জানা থাকলে জেনেরিক নাম ব্যবহার করুন। মাত্রা ও নির্দেশনা ঐচ্ছিক।','Medicine name':'ওষুধের নাম','Strength (optional)':'মাত্রা/শক্তি (ঐচ্ছিক)','Dosage / instructions (optional)':'ডোজ / নির্দেশনা (ঐচ্ছিক)','＋ Add':'＋ যোগ করুন','No medicines added yet.':'এখনও কোনো ওষুধ যোগ করা হয়নি।','Generate medication review report →':'ওষুধ পর্যালোচনা রিপোর্ট তৈরি করুন →','Possible medicine lines':'সম্ভাব্য ওষুধের লাইন','Verify against original':'মূল প্রেসক্রিপশনের সঙ্গে মিলিয়ে দেখুন','Only lines containing catalogue medicine names are displayed. Correct the name, strength and instructions before adding.':'শুধু ক্যাটালগে থাকা ওষুধের নামযুক্ত লাইন দেখানো হয়েছে। যোগ করার আগে নাম, মাত্রা ও নির্দেশনা সংশোধন করুন।','Add selected medicine lines':'নির্বাচিত ওষুধের লাইন যোগ করুন','Important:':'গুরুত্বপূর্ণ:','This is a hackathon demonstration, not a medical device. It does not establish that a prescription is safe. Never start, stop or change treatment based on this tool. Consult a qualified doctor or pharmacist.':'এটি হ্যাকাথনের একটি প্রদর্শনী, চিকিৎসা-যন্ত্র নয়। এটি প্রেসক্রিপশন নিরাপদ কি না তা নির্ধারণ করে না। এই টুলের ভিত্তিতে চিকিৎসা শুরু, বন্ধ বা পরিবর্তন করবেন না। যোগ্য চিকিৎসক বা ফার্মাসিস্টের পরামর্শ নিন।',
    'CARE, CLOSER TO YOU':'আপনার কাছাকাছি চিকিৎসা','Find nearby healthcare':'কাছাকাছি স্বাস্থ্যসেবা খুঁজুন','Use your location or search an area to find mapped hospitals, clinics and pharmacies.':'মানচিত্রে হাসপাতাল, ক্লিনিক ও ফার্মেসি খুঁজতে আপনার অবস্থান ব্যবহার করুন অথবা এলাকা লিখুন।','⌖ Use my location':'⌖ আমার অবস্থান ব্যবহার করুন','or':'অথবা','Enter area or city':'এলাকা বা শহরের নাম লিখুন','Search area':'এলাকা খুঁজুন','YOUR PRIVATE SPACE':'আপনার ব্যক্তিগত স্থান','Review history':'পর্যালোচনার ইতিহাস','Your recent reports are saved only in this browser. No account required.':'আপনার সাম্প্রতিক রিপোর্ট শুধু এই ব্রাউজারে সংরক্ষিত থাকে। অ্যাকাউন্টের প্রয়োজন নেই।','No reports saved yet. Generate a prescription report to see it here.':'এখনও কোনো রিপোর্ট সংরক্ষিত নেই। এখানে দেখতে একটি প্রেসক্রিপশন রিপোর্ট তৈরি করুন।',
    'HEALTH AWARENESS':'স্বাস্থ্য সচেতনতা','Small steps. Safer habits.':'ছোট পদক্ষেপ। নিরাপদ অভ্যাস।','Simple reminders for safer medicine use.':'ওষুধের নিরাপদ ব্যবহারের জন্য কিছু সহজ পরামর্শ।','Read the label':'লেবেল পড়ুন','Check the medicine name, strength, expiry date and instructions with a pharmacist.':'ফার্মাসিস্টের সঙ্গে ওষুধের নাম, মাত্রা, মেয়াদ ও নির্দেশনা যাচাই করুন।','Avoid self-medication':'নিজে নিজে ওষুধ খাবেন না','Do not use someone else\'s prescription or change your dose without professional advice.':'অন্যের প্রেসক্রিপশন ব্যবহার করবেন না বা পেশাদার পরামর্শ ছাড়া ডোজ পরিবর্তন করবেন না।','Use antibiotics responsibly':'অ্যান্টিবায়োটিক দায়িত্বের সঙ্গে ব্যবহার করুন','Antibiotics do not treat viral infections. Take them only as prescribed.':'অ্যান্টিবায়োটিক ভাইরাসজনিত সংক্রমণ সারায় না। শুধু প্রেসক্রিপশন অনুযায়ী সেবন করুন।',
    'Need urgent help?':'জরুরি সাহায্য দরকার?','If someone is in immediate danger, call the appropriate emergency service.':'কেউ তাৎক্ষণিক বিপদে থাকলে উপযুক্ত জরুরি পরিষেবায় ফোন করুন।','Emergency help':'জরুরি সহায়তা','Close':'বন্ধ করুন','Hackathon prototype • Not a substitute for professional medical advice.':'হ্যাকাথন প্রোটোটাইপ • পেশাদার চিকিৎসা পরামর্শের বিকল্প নয়।'
  },
  hi: {
    'Home':'होम','Medicine library':'दवाइयों की सूची','Prescription review':'प्रिस्क्रिप्शन की जाँच','Find care':'चिकित्सा खोजें','Review history':'जाँच का इतिहास','Health awareness':'स्वास्थ्य जागरूकता',
    'MEDICATION REVIEW • HEALTH AWARENESS':'दवा समीक्षा • स्वास्थ्य जागरूकता','MEDICINE SAFETY FOR EVERYONE':'सभी के लिए दवा सुरक्षा','Understand your medicines.':'अपनी दवाओं को समझें।','Make informed choices.':'जानकारी के साथ निर्णय लें।','Organise typed prescriptions, review medicine names and prepare better questions for your doctor or pharmacist.':'टाइप किए गए प्रिस्क्रिप्शन व्यवस्थित करें, दवाओं के नाम जाँचें और डॉक्टर या फार्मासिस्ट से पूछने के लिए बेहतर सवाल तैयार करें।','Review a prescription →':'प्रिस्क्रिप्शन जाँचें →','Search medicines':'दवाएँ खोजें','✓ Typed prescription OCR':'✓ टाइप किए गए प्रिस्क्रिप्शन का OCR','✓ 3 interface languages':'✓ 3 इंटरफ़ेस भाषाएँ','Care at every age':'हर उम्र में देखभाल','Supporting healthier, more confident lives':'स्वस्थ और आत्मविश्वासी जीवन में सहयोग','Medicine review':'दवा समीक्षा','Organise your list':'अपनी सूची व्यवस्थित करें','Health information':'स्वास्थ्य जानकारी','Simple language':'सरल भाषा','Your health. Better understood.':'आपका स्वास्थ्य। अब बेहतर समझें।',
    'Check medicines':'दवाएँ जाँचें','Upload or add a list':'सूची अपलोड करें या जोड़ें','Medicine catalogue':'दवा सूची','Find nearby care':'पास में चिकित्सा खोजें','Hospitals and clinics':'अस्पताल और क्लिनिक','Emergency numbers':'आपातकालीन नंबर','Government helplines':'सरकारी हेल्पलाइन',
    'MEDICINE LIBRARY':'दवा सूची','Search the demonstration catalogue by generic name or alias.':'डेमो सूची में जेनेरिक या वैकल्पिक नाम से खोजें।','Try paracetamol, cetirizine or metformin':'paracetamol, cetirizine या metformin खोजें','Popular':'लोकप्रिय','Catalogue entries are demonstration data, not a verified national drug registry. Confirm product details with a pharmacist.':'सूची का डेटा केवल प्रदर्शन के लिए है, सत्यापित राष्ट्रीय दवा रजिस्ट्री नहीं। उत्पाद का विवरण फार्मासिस्ट से जाँचें।',
    'TYPED PRESCRIPTION REVIEW':'टाइप किए गए प्रिस्क्रिप्शन की जाँच','Extract medicine lines only':'केवल दवा वाली पंक्तियाँ निकालें','Upload a clearly typed prescription. OCR filters for medicine names found in the local catalogue and ignores unrelated page text.':'स्पष्ट रूप से टाइप किया हुआ प्रिस्क्रिप्शन अपलोड करें। OCR स्थानीय सूची में मौजूद दवाओं के नाम खोजता है और अन्य पाठ को अनदेखा करता है।','Upload typed prescription':'टाइप किया हुआ प्रिस्क्रिप्शन अपलोड करें','Supported: typed JPG, PNG, WEBP or PDF. Handwritten prescriptions are intentionally unsupported because recognition may be unsafe.':'समर्थित: टाइप किए हुए JPG, PNG, WEBP या PDF। गलत पहचान के जोखिम के कारण हस्तलिखित प्रिस्क्रिप्शन समर्थित नहीं हैं।','Choose typed prescription':'टाइप किया प्रिस्क्रिप्शन चुनें','JPG, PNG, WEBP or PDF · Max 15 MB':'JPG, PNG, WEBP या PDF · अधिकतम 15 MB','Prescription language':'प्रिस्क्रिप्शन की भाषा','English (recommended)':'अंग्रेज़ी (अनुशंसित)','Only typed prescriptions are supported. Review extracted entries, then generate your report.':'केवल टाइप किए हुए प्रिस्क्रिप्शन समर्थित हैं। निकाली गई जानकारी जाँचें, फिर रिपोर्ट बनाएँ।','OCR runs in your browser. The original prescription file is not uploaded or stored by MedyQuery.':'OCR आपके ब्राउज़र में चलता है। मूल प्रिस्क्रिप्शन MedyQuery पर अपलोड या संग्रहीत नहीं होता।','Add medicines manually':'दवाएँ मैन्युअल रूप से जोड़ें','Use the generic name when known. Strength and instructions are optional.':'यदि पता हो तो जेनेरिक नाम लिखें। ताकत और निर्देश वैकल्पिक हैं।','Medicine name':'दवा का नाम','Strength (optional)':'ताकत (वैकल्पिक)','Dosage / instructions (optional)':'खुराक / निर्देश (वैकल्पिक)','＋ Add':'＋ जोड़ें','No medicines added yet.':'अभी कोई दवा नहीं जोड़ी गई।','Generate medication review report →':'दवा समीक्षा रिपोर्ट बनाएँ →','Possible medicine lines':'संभावित दवा पंक्तियाँ','Verify against original':'मूल से मिलान करें','Only lines containing catalogue medicine names are displayed. Correct the name, strength and instructions before adding.':'केवल सूची में मौजूद दवा नाम वाली पंक्तियाँ दिखाई गई हैं। जोड़ने से पहले नाम, ताकत और निर्देश सही करें।','Add selected medicine lines':'चुनी हुई दवा पंक्तियाँ जोड़ें','Important:':'महत्वपूर्ण:','This is a hackathon demonstration, not a medical device. It does not establish that a prescription is safe. Never start, stop or change treatment based on this tool. Consult a qualified doctor or pharmacist.':'यह हैकाथॉन प्रदर्शन है, चिकित्सा उपकरण नहीं। यह प्रमाणित नहीं करता कि प्रिस्क्रिप्शन सुरक्षित है। इस टूल के आधार पर इलाज शुरू, बंद या बदलें नहीं। योग्य डॉक्टर या फार्मासिस्ट से सलाह लें।',
    'CARE, CLOSER TO YOU':'आपके पास स्वास्थ्य सेवा','Find nearby healthcare':'पास में स्वास्थ्य सेवा खोजें','Use your location or search an area to find mapped hospitals, clinics and pharmacies.':'मानचित्र पर अस्पताल, क्लिनिक और फार्मेसी खोजने के लिए अपना स्थान उपयोग करें या क्षेत्र खोजें।','⌖ Use my location':'⌖ मेरा स्थान उपयोग करें','or':'या','Enter area or city':'क्षेत्र या शहर लिखें','Search area':'क्षेत्र खोजें','YOUR PRIVATE SPACE':'आपका निजी स्थान','Your recent reports are saved only in this browser. No account required.':'आपकी हाल की रिपोर्ट केवल इसी ब्राउज़र में सहेजी जाती हैं। खाते की आवश्यकता नहीं।','No reports saved yet. Generate a prescription report to see it here.':'अभी कोई रिपोर्ट सहेजी नहीं गई। इसे यहाँ देखने के लिए प्रिस्क्रिप्शन रिपोर्ट बनाएँ।',
    'HEALTH AWARENESS':'स्वास्थ्य जागरूकता','Small steps. Safer habits.':'छोटे कदम। सुरक्षित आदतें।','Simple reminders for safer medicine use.':'दवाओं के सुरक्षित उपयोग के लिए सरल सुझाव।','Read the label':'लेबल पढ़ें','Check the medicine name, strength, expiry date and instructions with a pharmacist.':'फार्मासिस्ट से दवा का नाम, ताकत, समाप्ति तिथि और निर्देश जाँचें।','Avoid self-medication':'खुद से दवा न लें','Do not use someone else\'s prescription or change your dose without professional advice.':'किसी और का प्रिस्क्रिप्शन इस्तेमाल न करें और विशेषज्ञ की सलाह के बिना खुराक न बदलें।','Use antibiotics responsibly':'एंटीबायोटिक का जिम्मेदारी से उपयोग करें','Antibiotics do not treat viral infections. Take them only as prescribed.':'एंटीबायोटिक वायरल संक्रमण का इलाज नहीं करते। इन्हें केवल निर्देशानुसार लें।','Need urgent help?':'तत्काल मदद चाहिए?','If someone is in immediate danger, call the appropriate emergency service.':'यदि कोई तत्काल खतरे में है, तो उचित आपातकालीन सेवा को कॉल करें।','Emergency help':'आपातकालीन सहायता','Close':'बंद करें','Hackathon prototype • Not a substitute for professional medical advice.':'हैकाथॉन प्रोटोटाइप • पेशेवर चिकित्सा सलाह का विकल्प नहीं।'
  }
};

const originalText = new WeakMap();
const originalAttrs = new WeakMap();
function translateInterface(language='en') {
  const dictionary = UI_TRANSLATIONS[language] || {};
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (!originalText.has(node)) originalText.set(node, node.nodeValue);
    const original = originalText.get(node);
    const trimmed = original.trim();
    if (!trimmed) continue;
    const translated = dictionary[trimmed] || original;
    const nextValue = original.replace(trimmed, translated);
    if (node.nodeValue !== nextValue) node.nodeValue = nextValue;
  }
  document.querySelectorAll('input[placeholder],input[aria-label],button[aria-label],select[aria-label]').forEach(el => {
    ['placeholder','aria-label'].forEach(attr => {
      if (!el.hasAttribute(attr)) return;
      let attrs = originalAttrs.get(el); if (!attrs) { attrs={}; originalAttrs.set(el,attrs); }
      if (!(attr in attrs)) attrs[attr]=el.getAttribute(attr);
      const source=attrs[attr]; el.setAttribute(attr,dictionary[source] || source);
    });
  });
  document.documentElement.lang = language;
}
$('#language')?.addEventListener('change', e => {
  localStorage.setItem('medyquery-language', e.target.value);
  translateInterface(e.target.value);
});
if ($('#language')) {
  const savedLanguage=localStorage.getItem('medyquery-language')||'en';
  $('#language').value=savedLanguage;
  translateInterface(savedLanguage);
}
// Translate newly rendered content such as OCR status, search results and reports.
let translationObserver;
if (window.MutationObserver) {
  translationObserver = new MutationObserver(() => {
    const language=$('#language')?.value || 'en';
    if(language!=='en') translateInterface(language);
  });
  translationObserver.observe(document.body,{childList:true,subtree:true,characterData:true});
}

// Medicine catalogue search
async function searchMedicines(query){
  if(query.trim().length<2)return;
  const box=$('#medicineResults');
  box.innerHTML='<div class="file-status">Searching catalogue…</div>';
  try{
    const data=await api('/api/medicines?q='+encodeURIComponent(query));
    box.innerHTML=data.medicines.length ? data.medicines.map(m=>`
      <article class="registry-result">
        <span class="registry-badge">DEMO CATALOGUE</span>
        <h4>${esc(m.generic)}</h4><p>${esc(m.class||'Medicine reference')}</p>
        <small>${esc((m.aliases||[]).join(', ')||'No aliases listed')} · Not a verified product record</small>
        <button class="btn secondary small" type="button" data-add-med="${esc(m.generic)}">Add to review</button>
      </article>`).join('') : '<div class="registry-result">No match found. You can enter the name manually.</div>';
    box.querySelectorAll('[data-add-med]').forEach(b=>b.addEventListener('click',()=>addMedicine(b.dataset.addMed)));
  }catch(e){box.textContent=e.message}
}
$('#medicineSearch')?.addEventListener('submit',e=>{e.preventDefault();searchMedicines($('#medicineQuery').value)});
document.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{$('#medicineQuery').value=b.dataset.q;searchMedicines(b.dataset.q)}));

// Medicine list
function renderMeds(){
  const box=$('#medicineList');
  box.innerHTML=medicines.length ? medicines.map((m,i)=>`
    <div class="med-item">
      <span><b>${esc(m.name)}</b>${m.strength?` <small>· ${esc(m.strength)}</small>`:''}
      <small class="med-instructions">${esc(m.instructions||'Dosage instructions not entered')}</small></span>
      <button type="button" data-edit="${i}">Edit</button>
      <button type="button" data-remove="${i}" aria-label="Remove">×</button>
    </div>`).join('') : '<div class="empty-state">No medicines added yet.</div>';
  $('#runReview').disabled=!medicines.length;
  box.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{medicines.splice(+b.dataset.remove,1);renderMeds()}));
  box.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>{
    const i=+b.dataset.edit, m=medicines[i];
    const name=prompt('Medicine name',m.name); if(name===null)return;
    const strength=prompt('Strength',m.strength||''); if(strength===null)return;
    const instructions=prompt('Dosage / instructions exactly as written',m.instructions||''); if(instructions===null)return;
    medicines[i]={...m,name:name.trim(),strength,instructions};renderMeds();
  }));
}
function addMedicine(name,strength='',instructions='',source='manual'){
  if(!String(name||'').trim())return;
  medicines.push({name:String(name).trim(),strength:String(strength||'').trim(),instructions:String(instructions||'').trim(),source});
  renderMeds();
}
$('#medicineForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  addMedicine($('#medicineInput').value,$('#strengthInput').value,$('#instructionsInput').value);
  $('#medicineInput').value='';$('#strengthInput').value='';$('#instructionsInput').value='';
});

// Typed prescription OCR
async function pdfToCanvases(file){
  if(!window.pdfjsLib)throw new Error('PDF reader unavailable. Try an image file instead.');
  pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
  if(pdf.numPages>5)throw new Error('Maximum 5 PDF pages per upload.');
  const canvases=[];
  for(let n=1;n<=pdf.numPages;n++){
    const page=await pdf.getPage(n),viewport=page.getViewport({scale:2}),canvas=document.createElement('canvas');
    canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
    await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;canvases.push(canvas);
  }
  return canvases;
}
async function imageToCanvas(file){
  const bitmap=await createImageBitmap(file),scale=Math.min(2,2400/Math.max(bitmap.width,bitmap.height),1.5);
  const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);return canvas;
}
$('#prescriptionFile')?.addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  $('#ocrReview').hidden=true;$('#reviewResults').innerHTML='';
  if(file.size>15*1024*1024){$('#fileStatus').textContent='File exceeds 15 MB.';return}
  const isPdf=file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf');
  if(!isPdf&&!['image/jpeg','image/png','image/webp'].includes(file.type)){ $('#fileStatus').textContent='Choose JPG, PNG, WEBP or PDF.';return}
  if(!window.Tesseract){$('#fileStatus').textContent='OCR library unavailable. Add medicines manually.';return}
  let worker;
  try{
    $('#fileStatus').textContent='Preparing typed prescription…';
    const canvases=isPdf?await pdfToCanvases(file):[await imageToCanvas(file)];
    worker=await Tesseract.createWorker($('#ocrLang').value,1,{logger:m=>{
      if(m.status==='recognizing text')$('#fileStatus').textContent=`Reading text… ${Math.round((m.progress||0)*100)}%`;
    }});
    let text='';
    for(const canvas of canvases){const result=await worker.recognize(canvas);text+='\n'+result.data.text}
    $('#fileStatus').textContent='Finding medicine names…';
    const parsed=await api('/api/ocr/parse',{method:'POST',body:JSON.stringify({text})});
    if(!parsed.medicines.length){$('#fileStatus').textContent='No catalogue medicine names found. Try a clearer typed prescription or add medicines manually.';return}
    $('#ocrTokens').innerHTML=parsed.medicines.map(m=>`
      <div class="ocr-medicine">
        <label><input class="ocr-keep" type="checkbox" checked><input class="ocr-med-name" value="${esc(m.name)}" aria-label="Medicine name"></label>
        <input class="ocr-strength" value="${esc(m.strength)}" placeholder="Strength">
        <input class="ocr-instructions" value="${esc(m.instructions)}" placeholder="Instructions (verify)">
        <small>Read: ${esc(m.sourceText)} · Confidence: ${esc(m.confidence)} · Verify against original</small>
      </div>`).join('');
    $('#ocrReview').hidden=false;
    $('#fileStatus').textContent=`Found ${parsed.medicines.length} possible medicine line(s). Verify every result.`;
  }catch(err){$('#fileStatus').textContent=err.message||'Could not read file.'}
  finally{if(worker)await worker.terminate()}
});
$('#addDetected')?.addEventListener('click',()=>{
  let count=0;
  document.querySelectorAll('.ocr-medicine').forEach(row=>{
    if(!row.querySelector('.ocr-keep').checked)return;
    addMedicine(row.querySelector('.ocr-med-name').value,row.querySelector('.ocr-strength').value,row.querySelector('.ocr-instructions').value,'typed-ocr');count++;
  });
  $('#fileStatus').textContent=`Added ${count} medicine line(s). Check them before generating your report.`;
  $('#ocrReview').hidden=true;
});

// Report generation and local history (browser only)
function getHistory(){try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]')}catch{return []}}
function saveHistory(report){
  const history=getHistory();history.unshift(report);localStorage.setItem(HISTORY_KEY,JSON.stringify(history.slice(0,20)));renderHistory();
}
function renderHistory(){
  const box=$('#historyPanel'),history=getHistory();
  if(!history.length){box.innerHTML='<p>No reports saved yet. Generate a prescription report to see it here.</p>';return}
  box.innerHTML=history.map((r,i)=>`
    <article class="history-item"><div><b>${esc(r.title)}</b><small>${esc(new Date(r.createdAt).toLocaleString())} · ${r.medicines.length} medicine(s)</small></div>
    <div><button type="button" data-view-report="${i}">View</button> <button type="button" data-delete-report="${i}">Delete</button></div></article>`).join('');
  box.querySelectorAll('[data-view-report]').forEach(b=>b.addEventListener('click',()=>{const r=getHistory()[+b.dataset.viewReport];renderReport(r.result,r.medicines,r.title,false);navigate('review')}));
  box.querySelectorAll('[data-delete-report]').forEach(b=>b.addEventListener('click',()=>{const h=getHistory();h.splice(+b.dataset.deleteReport,1);localStorage.setItem(HISTORY_KEY,JSON.stringify(h));renderHistory()}));
}
function renderReport(result,entries,title='Prescription review report',save=true){
  const generated=result.generatedAt?new Date(result.generatedAt).toLocaleString():new Date().toLocaleString();
  let html=`<div class="report-heading"><div><div class="eyebrow">MEDYQUERY • MEDICATION REVIEW REPORT</div><h3>${esc(title)}</h3><p>Generated ${esc(generated)}</p></div><button type="button" class="btn secondary small" id="printReport">Print / Save PDF</button></div>`;
  html+=`<div class="report-summary"><div><b>${result.totalMedicines??entries.length}</b><span>Medicine entries</span></div><div><b>${result.duplicateCount??0}</b><span>Possible duplicates</span></div><div><b>${result.missingDosageCount??0}</b><span>Missing instructions</span></div><div><b>${result.unclearDosageCount??0}</b><span>Unclear instructions</span></div><div><b>${result.unmatchedCount??0}</b><span>Unmatched names</span></div></div>`;
  html+=`<div class="review-alert info"><b>Important limitations</b><p>${esc(result.disclaimer)}</p><small>${esc(result.database||'')}</small><span class="provenance">${esc(result.dataProvenance||'')}</span></div>`;
  html+='<section class="report-block"><h4>1. Medicines identified</h4><div class="report-table-wrap"><table class="report-table"><thead><tr><th>Medicine</th><th>Strength</th><th>Prescription instructions</th><th>When to take</th><th>Food instructions</th><th>Catalogue match</th></tr></thead><tbody>';
  (result.medicineSummary||entries).forEach(m=>html+=`<tr><td>${esc(m.name)}</td><td>${esc(m.strength||'Not stated')}</td><td>${esc(m.instructions||'Not stated')}</td><td>${esc(m.timing||'Not specified in prescription')}</td><td>${esc(m.food||'Not specified in prescription')}</td><td>${m.catalogueMatch?'<span class="report-tag ok">Name matched</span>':'<span class="report-tag caution">Not matched / not checked</span>'}</td></tr>`);
  html+='</tbody></table></div><p class="instruction-note"><b>Important:</b> Timing and food guidance above is extracted only from explicit wording in the prescription. If marked “Not specified in prescription”, confirm with the prescribing doctor or pharmacist. Do not guess from the medicine name or change the prescribed schedule.</p></section><section class="report-block"><h4>2. Duplicate medicine detection</h4>'; 
  if(result.duplicates?.length)html+=`<div class="review-alert warn"><b>${result.duplicates.length} possible duplicate finding(s)</b><ul>${result.duplicates.map(x=>`<li><b>${esc(x.ingredient||x.firstEntry)}</b>: ${esc(x.firstEntry)} (${esc(x.firstStrength||'')}) and ${esc(x.secondEntry)} (${esc(x.secondStrength||'')}). ${esc(x.reason)}</li>`).join('')}</ul><p>These are screening flags and need professional verification.</p></div>`;
  else html+='<div class="review-alert info"><b>No repeated catalogue ingredient/name detected in the entered list.</b><p>This cannot rule out duplication involving unrecognised brand names or formulations.</p></div>';
  html+='</section><section class="report-block"><h4>3. Potential interaction screening</h4>';
  if(result.alerts?.length)result.alerts.forEach(x=>html+=`<div class="review-alert simulated"><b>${esc(x.title||'Demo interaction scenario')} · SIMULATED</b><p>${esc(x.detail||'')}</p><small>${esc(x.evidenceLabel||'Synthetic example; not clinical evidence.')}</small></div>`);
  else html+='<div class="review-alert info"><b>No matching demonstration scenario found.</b><p>This prototype has no clinically validated interaction database. This does not mean the medicines are safe together.</p></div>';
  html+='</section><section class="report-block"><h4>4. Dosage and instruction completeness</h4>';
  if(result.missingDosage?.length)html+=`<div class="review-alert warn"><b>Missing instructions</b><p>${result.missingDosage.map(esc).join(', ')}. Check the original prescription; do not guess.</p></div>`;
  if(result.unclearDosage?.length)html+=`<div class="review-alert warn"><b>Instructions needing clarification</b><ul>${result.unclearDosage.map(x=>`<li>${esc(x.name)} — “${esc(x.instructions)}”: ${esc(x.reason)}</li>`).join('')}</ul></div>`;
  if(!result.missingDosage?.length&&!result.unclearDosage?.length)html+='<div class="review-alert info">No missing or abbreviated instructions detected by basic text checks. This does not validate dosage.</div>';
  html+='</section><section class="report-block"><h4>5. Unmatched medicine names</h4>';
  if(result.unknown?.length)html+=`<div class="review-alert warn"><b>Could not match ${result.unknown.length} name(s)</b><p>${result.unknown.map(esc).join(', ')}. Confirm the spelling and active ingredient with a pharmacist.</p></div>`;
  else html+='<div class="review-alert info">All names matched the local demonstration catalogue. This does not verify the actual product.</div>';
  html+='</section><section class="report-block"><h4>6. Recommended next step</h4><div class="review-alert info"><b>Professional verification required</b><p>Show this report and the original prescription to a qualified doctor or pharmacist. Do not independently change treatment.</p></div></section>';
  $('#reviewResults').innerHTML=html;
  $('#printReport').onclick=()=>window.print();
  $('#reviewResults').scrollIntoView({behavior:'smooth',block:'start'});
  if(save)saveHistory({title,createdAt:new Date().toISOString(),medicines:entries,result});
}
$('#runReview')?.addEventListener('click',async()=>{
  if(!medicines.length)return;
  const button=$('#runReview');button.disabled=true;button.textContent='Generating report…';
  try{const data=await api('/api/reviews/analyze',{method:'POST',body:JSON.stringify({medicines})});renderReport(data.result,data.medicines,'Prescription review report',true)}
  catch(e){$('#reviewResults').innerHTML=`<div class="review-alert warn">${esc(e.message)}</div>`}
  finally{button.disabled=!medicines.length;button.textContent='Generate medication review report →'}
});
renderHistory();

// Nearby healthcare search
async function findCare(lat,lon,label){
  $('#careStatus').textContent='Searching mapped healthcare facilities…';$('#careResults').innerHTML='';
  const query=`[out:json][timeout:20];(node[amenity~"hospital|clinic|doctors|pharmacy"](around:6000,${lat},${lon});way[amenity~"hospital|clinic|doctors|pharmacy"](around:6000,${lat},${lon}););out center tags;`;
  try{
    const response=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:query});
    if(!response.ok)throw new Error();
    const data=await response.json();
    const rows=(data.elements||[]).map(x=>({name:x.tags?.name||x.tags?.['name:en']||'Healthcare facility',type:x.tags?.amenity||'healthcare',lat:x.lat??x.center?.lat,lon:x.lon??x.center?.lon})).filter(x=>x.lat&&x.lon).slice(0,15);
    $('#careStatus').textContent=rows.length?`Showing ${rows.length} mapped places near ${label}. Call ahead to confirm details.`:'No mapped facilities found. Try another area.';
    $('#careResults').innerHTML=rows.map(x=>`<article class="care-card"><b>${esc(x.name)}</b><p>${esc(x.type)}</p><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${x.lat},${x.lon}">Map and directions ↗</a></article>`).join('');
  }catch{$('#careStatus').textContent='Map data is temporarily unavailable. Try another area.'}
}
$('#locateBtn')?.addEventListener('click',()=>{
  if(!navigator.geolocation){$('#careStatus').textContent='Location unavailable. Search an area instead.';return}
  $('#careStatus').textContent='Requesting location permission…';
  navigator.geolocation.getCurrentPosition(p=>findCare(p.coords.latitude,p.coords.longitude,'your location'),()=>$('#careStatus').textContent='Location permission denied. Enter an area instead.',{timeout:12000});
});
$('#placeSearch')?.addEventListener('click',async()=>{
  const place=$('#placeInput').value.trim();if(!place)return;
  $('#careStatus').textContent='Finding area…';
  try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(place));const d=await r.json();if(!d.length)throw new Error();findCare(+d[0].lat,+d[0].lon,place)}
  catch{$('#careStatus').textContent='Could not find that area. Try adding district or city.'}
});
$('#helpBtn')?.addEventListener('click',()=>$('#helpPop').hidden=!$('#helpPop').hidden);
$('#closeHelp')?.addEventListener('click',()=>$('#helpPop').hidden=true);
