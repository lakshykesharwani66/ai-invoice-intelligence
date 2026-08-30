/* =========================================
   FALLBACK FINANCIAL INSIGHTS
========================================= */

/*
  This service is used when Gemini is
  unavailable or the daily AI quota has
  been reached.

  IMPORTANT:
  Gemini normally handles translation.

  Since Gemini is unavailable during
  fallback mode, translations are generated
  locally using predefined templates.
*/

/* =========================================
   LANGUAGE NORMALIZATION
========================================= */

function normalizeLanguage(language) {
  const value =
    String(language || "en-IN")
      .trim();

  const supported = [
    "en-IN",
    "hi-IN",
    "mr-IN",
    "gu-IN",
    "ta-IN",
    "te-IN",
    "bn-IN",
    "kn-IN",
    "ml-IN",
    "pa-IN"
  ];

  return supported.includes(value)
    ? value
    : "en-IN";
}

/* =========================================
   MONEY
========================================= */

function money(value) {
  return Number(
    value || 0
  ).toLocaleString(
    "en-IN",
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }
  );
}

/* =========================================
   TRANSLATIONS
========================================= */

const TEXT = {

  /* =======================================
     ENGLISH
  ======================================= */

  "en-IN": {
    revenue:
      value =>
        `Paid revenue: ₹${money(value)}.`,

    outstanding:
      value =>
        `Outstanding amount: ₹${money(value)}.`,

    overdue:
      (count, amount) =>
        `${count} invoice(s) are overdue, totaling ₹${money(amount)}. Prioritize larger and older overdue invoices.`,

    noOverdue:
      "There are currently no overdue invoices in the selected period.",

    increased:
      value =>
        `Paid revenue increased by ₹${money(value)} compared with the previous month.`,

    decreased:
      value =>
        `Paid revenue decreased by ₹${money(value)} compared with the previous month.`,

    unchanged:
      "Paid revenue is unchanged compared with the previous month.",

    fallback:
      "The AI service is currently unavailable or quota-limited, so this response was generated from rule-based financial analytics."
  },

  /* =======================================
     HINDI
  ======================================= */

  "hi-IN": {
    revenue:
      value =>
        `भुगतान किया गया राजस्व: ₹${money(value)}।`,

    outstanding:
      value =>
        `बकाया राशि: ₹${money(value)}।`,

    overdue:
      (count, amount) =>
        `${count} चालान अतिदेय हैं, जिनकी कुल राशि ₹${money(amount)} है। पहले अधिक राशि वाले और पुराने अतिदेय चालानों पर ध्यान दें।`,

    noOverdue:
      "चयनित अवधि में वर्तमान में कोई अतिदेय चालान नहीं है।",

    increased:
      value =>
        `पिछले महीने की तुलना में भुगतान किया गया राजस्व ₹${money(value)} बढ़ा है।`,

    decreased:
      value =>
        `पिछले महीने की तुलना में भुगतान किया गया राजस्व ₹${money(value)} कम हुआ है।`,

    unchanged:
      "पिछले महीने की तुलना में भुगतान किए गए राजस्व में कोई बदलाव नहीं हुआ है।",

    fallback:
      "AI सेवा वर्तमान में उपलब्ध नहीं है या उसकी सीमा पूरी हो गई है, इसलिए यह उत्तर नियम-आधारित वित्तीय विश्लेषण से तैयार किया गया है।"
  },

  /* =======================================
     MARATHI
  ======================================= */

  "mr-IN": {
    revenue:
      value =>
        `भरलेले उत्पन्न: ₹${money(value)}.`,

    outstanding:
      value =>
        `थकबाकी रक्कम: ₹${money(value)}.`,

    overdue:
      (count, amount) =>
        `${count} चलने मुदत ओलांडलेली आहेत आणि त्यांची एकूण रक्कम ₹${money(amount)} आहे. मोठ्या रकमेच्या आणि जुन्या थकित चलनांना प्राधान्य द्या.`,

    noOverdue:
      "निवडलेल्या कालावधीत सध्या कोणतीही मुदत ओलांडलेली चलने नाहीत.",

    increased:
      value =>
        `मागील महिन्याच्या तुलनेत भरलेले उत्पन्न ₹${money(value)} ने वाढले आहे.`,

    decreased:
      value =>
        `मागील महिन्याच्या तुलनेत भरलेले उत्पन्न ₹${money(value)} ने कमी झाले आहे.`,

    unchanged:
      "मागील महिन्याच्या तुलनेत भरलेल्या उत्पन्नात बदल झालेला नाही.",

    fallback:
      "AI सेवा सध्या उपलब्ध नाही किंवा वापर मर्यादा पूर्ण झाली आहे, त्यामुळे हे उत्तर नियम-आधारित आर्थिक विश्लेषणातून तयार केले आहे."
  },

  /* =======================================
     GUJARATI
  ======================================= */

  "gu-IN": {
    revenue:
      value =>
        `ચૂકવાયેલ આવક: ₹${money(value)}.`,

    outstanding:
      value =>
        `બાકી રકમ: ₹${money(value)}.`,

    overdue:
      (count, amount) =>
        `${count} ઇન્વૉઇસ મુદત વટાવી ચૂક્યા છે, જેની કુલ રકમ ₹${money(amount)} છે. મોટી રકમ અને જૂના બાકી ઇન્વૉઇસને પ્રાથમિકતા આપો.`,

    noOverdue:
      "પસંદ કરેલા સમયગાળામાં હાલમાં કોઈ મુદત વીતી ગયેલા ઇન્વૉઇસ નથી.",

    increased:
      value =>
        `પાછલા મહિનાની સરખામણીએ ચૂકવાયેલ આવક ₹${money(value)} વધી છે.`,

    decreased:
      value =>
        `પાછલા મહિનાની સરખામણીએ ચૂકવાયેલ આવક ₹${money(value)} ઘટી છે.`,

    unchanged:
      "પાછલા મહિનાની સરખામણીએ ચૂકવાયેલ આવકમાં કોઈ ફેરફાર થયો નથી.",

    fallback:
      "AI સેવા હાલમાં ઉપલબ્ધ નથી અથવા તેની ઉપયોગ મર્યાદા પૂર્ણ થઈ છે, તેથી આ જવાબ નિયમ-આધારિત નાણાકીય વિશ્લેષણથી તૈયાર કરવામાં આવ્યો છે."
  },

  /* =======================================
     TAMIL
  ======================================= */

  "ta-IN": {
    revenue:
      value =>
        `செலுத்தப்பட்ட வருவாய்: ₹${money(value)}.`,

    outstanding:
      value =>
        `நிலுவைத் தொகை: ₹${money(value)}.`,

    overdue:
      (count, amount) =>
        `${count} விலைப்பட்டியல்கள் காலாவதியாகியுள்ளன. அவற்றின் மொத்த தொகை ₹${money(amount)}. அதிக தொகை மற்றும் பழைய நிலுவை விலைப்பட்டியல்களுக்கு முன்னுரிமை கொடுக்கவும்.`,

    noOverdue:
      "தேர்ந்தெடுக்கப்பட்ட காலப்பகுதியில் தற்போது காலாவதியான விலைப்பட்டியல்கள் இல்லை.",

    increased:
      value =>
        `முந்தைய மாதத்துடன் ஒப்பிடும்போது செலுத்தப்பட்ட வருவாய் ₹${money(value)} அதிகரித்துள்ளது.`,

    decreased:
      value =>
        `முந்தைய மாதத்துடன் ஒப்பிடும்போது செலுத்தப்பட்ட வருவாய் ₹${money(value)} குறைந்துள்ளது.`,

    unchanged:
      "முந்தைய மாதத்துடன் ஒப்பிடும்போது செலுத்தப்பட்ட வருவாயில் மாற்றம் இல்லை.",

    fallback:
      "AI சேவை தற்போது கிடைக்கவில்லை அல்லது பயன்பாட்டு வரம்பு எட்டப்பட்டுள்ளது. எனவே இந்த பதில் விதி அடிப்படையிலான நிதி பகுப்பாய்விலிருந்து உருவாக்கப்பட்டது."
  },

  /* =======================================
     TELUGU
  ======================================= */

  "te-IN": {
    revenue:
      value =>
        `చెల్లించిన ఆదాయం: ₹${money(value)}.`,

    outstanding:
      value =>
        `బకాయి మొత్తం: ₹${money(value)}.`,

    overdue:
      (count, amount) =>
        `${count} ఇన్‌వాయిస్‌లు గడువు దాటాయి. వాటి మొత్తం విలువ ₹${money(amount)}. ఎక్కువ మొత్తంలో ఉన్న మరియు పాత బకాయి ఇన్‌వాయిస్‌లకు ప్రాధాన్యత ఇవ్వండి.`,

    noOverdue:
      "ఎంచుకున్న కాలంలో ప్రస్తుతం గడువు దాటిన ఇన్‌వాయిస్‌లు లేవు.",

    increased:
      value =>
        `గత నెలతో పోలిస్తే చెల్లించిన ఆదాయం ₹${money(value)} పెరిగింది.`,

    decreased:
      value =>
        `గత నెలతో పోలిస్తే చెల్లించిన ఆదాయం ₹${money(value)} తగ్గింది.`,

    unchanged:
      "గత నెలతో పోలిస్తే చెల్లించిన ఆదాయంలో మార్పు లేదు.",

    fallback:
      "AI సేవ ప్రస్తుతం అందుబాటులో లేదు లేదా వినియోగ పరిమితి పూర్తయింది. అందువల్ల ఈ సమాధానం నియమాల ఆధారిత ఆర్థిక విశ్లేషణ ద్వారా రూపొందించబడింది."
  },

  /* =======================================
     BENGALI
  ======================================= */

  "bn-IN": {
    revenue:
      value =>
        `পরিশোধিত রাজস্ব: ₹${money(value)}।`,

    outstanding:
      value =>
        `বকেয়া পরিমাণ: ₹${money(value)}।`,

    overdue:
      (count, amount) =>
        `${count}টি ইনভয়েসের সময়সীমা পেরিয়ে গেছে, যার মোট পরিমাণ ₹${money(amount)}। বেশি পরিমাণের এবং পুরোনো বকেয়া ইনভয়েসগুলোকে অগ্রাধিকার দিন।`,

    noOverdue:
      "নির্বাচিত সময়কালে বর্তমানে কোনো মেয়াদোত্তীর্ণ ইনভয়েস নেই।",

    increased:
      value =>
        `গত মাসের তুলনায় পরিশোধিত রাজস্ব ₹${money(value)} বৃদ্ধি পেয়েছে।`,

    decreased:
      value =>
        `গত মাসের তুলনায় পরিশোধিত রাজস্ব ₹${money(value)} কমেছে।`,

    unchanged:
      "গত মাসের তুলনায় পরিশোধিত রাজস্বের কোনো পরিবর্তন হয়নি।",

    fallback:
      "AI পরিষেবা বর্তমানে উপলব্ধ নয় অথবা ব্যবহারের সীমা পূর্ণ হয়েছে, তাই এই উত্তরটি নিয়ম-ভিত্তিক আর্থিক বিশ্লেষণ থেকে তৈরি করা হয়েছে।"
  },

  /* =======================================
     KANNADA
  ======================================= */

  "kn-IN": {
    revenue:
      value =>
        `ಪಾವತಿಸಿದ ಆದಾಯ: ₹${money(value)}.`,

    outstanding:
      value =>
        `ಬಾಕಿ ಮೊತ್ತ: ₹${money(value)}.`,

    overdue:
      (count, amount) =>
        `${count} ಇನ್‌ವಾಯ್ಸ್‌ಗಳ ಅವಧಿ ಮೀರಿದೆ. ಅವುಗಳ ಒಟ್ಟು ಮೊತ್ತ ₹${money(amount)}. ಹೆಚ್ಚಿನ ಮೊತ್ತದ ಮತ್ತು ಹಳೆಯ ಬಾಕಿ ಇನ್‌ವಾಯ್ಸ್‌ಗಳಿಗೆ ಆದ್ಯತೆ ನೀಡಿ.`,

    noOverdue:
      "ಆಯ್ಕೆ ಮಾಡಿದ ಅವಧಿಯಲ್ಲಿ ಪ್ರಸ್ತುತ ಯಾವುದೇ ಅವಧಿ ಮೀರಿದ ಇನ್‌ವಾಯ್ಸ್‌ಗಳಿಲ್ಲ.",

    increased:
      value =>
        `ಹಿಂದಿನ ತಿಂಗಳಿಗೆ ಹೋಲಿಸಿದರೆ ಪಾವತಿಸಿದ ಆದಾಯ ₹${money(value)} ಹೆಚ್ಚಾಗಿದೆ.`,

    decreased:
      value =>
        `ಹಿಂದಿನ ತಿಂಗಳಿಗೆ ಹೋಲಿಸಿದರೆ ಪಾವತಿಸಿದ ಆದಾಯ ₹${money(value)} ಕಡಿಮೆಯಾಗಿದೆ.`,

    unchanged:
      "ಹಿಂದಿನ ತಿಂಗಳಿಗೆ ಹೋಲಿಸಿದರೆ ಪಾವತಿಸಿದ ಆದಾಯದಲ್ಲಿ ಯಾವುದೇ ಬದಲಾವಣೆ ಇಲ್ಲ.",

    fallback:
      "AI ಸೇವೆ ಪ್ರಸ್ತುತ ಲಭ್ಯವಿಲ್ಲ ಅಥವಾ ಬಳಕೆಯ ಮಿತಿ ತಲುಪಿದೆ. ಆದ್ದರಿಂದ ಈ ಉತ್ತರವನ್ನು ನಿಯಮ-ಆಧಾರಿತ ಹಣಕಾಸು ವಿಶ್ಲೇಷಣೆಯಿಂದ ರಚಿಸಲಾಗಿದೆ."
  },

  /* =======================================
     MALAYALAM
  ======================================= */

  "ml-IN": {
    revenue:
      value =>
        `ലഭിച്ച വരുമാനം: ₹${money(value)}.`,

    outstanding:
      value =>
        `കുടിശ്ശിക തുക: ₹${money(value)}.`,

    overdue:
      (count, amount) =>
        `${count} ഇൻവോയിസുകളുടെ കാലാവധി കഴിഞ്ഞിട്ടുണ്ട്. അവയുടെ ആകെ തുക ₹${money(amount)} ആണ്. വലിയ തുകയും പഴയ കുടിശ്ശികയുമുള്ള ഇൻവോയിസുകൾക്ക് മുൻഗണന നൽകുക.`,

    noOverdue:
      "തിരഞ്ഞെടുത്ത കാലയളവിൽ നിലവിൽ കാലാവധി കഴിഞ്ഞ ഇൻവോയിസുകളൊന്നുമില്ല.",

    increased:
      value =>
        `കഴിഞ്ഞ മാസത്തേക്കാൾ ലഭിച്ച വരുമാനം ₹${money(value)} വർധിച്ചു.`,

    decreased:
      value =>
        `കഴിഞ്ഞ മാസത്തേക്കാൾ ലഭിച്ച വരുമാനം ₹${money(value)} കുറഞ്ഞു.`,

    unchanged:
      "കഴിഞ്ഞ മാസവുമായി താരതമ്യം ചെയ്യുമ്പോൾ ലഭിച്ച വരുമാനത്തിൽ മാറ്റമില്ല.",

    fallback:
      "AI സേവനം ഇപ്പോൾ ലഭ്യമല്ല അല്ലെങ്കിൽ ഉപയോഗപരിധി എത്തിയിട്ടുണ്ട്. അതിനാൽ ഈ മറുപടി നിയമാധിഷ്ഠിത സാമ്പത്തിക വിശകലനത്തിൽ നിന്നാണ് സൃഷ്ടിച്ചിരിക്കുന്നത്."
  },

  /* =======================================
     PUNJABI
  ======================================= */

  "pa-IN": {
    revenue:
      value =>
        `ਭੁਗਤਾਨ ਕੀਤਾ ਗਿਆ ਮਾਲੀਆ: ₹${money(value)}।`,

    outstanding:
      value =>
        `ਬਕਾਇਆ ਰਕਮ: ₹${money(value)}।`,

    overdue:
      (count, amount) =>
        `${count} ਇਨਵੌਇਸ ਮਿਆਦ ਤੋਂ ਲੰਘ ਚੁੱਕੇ ਹਨ, ਜਿਨ੍ਹਾਂ ਦੀ ਕੁੱਲ ਰਕਮ ₹${money(amount)} ਹੈ। ਵੱਡੀ ਰਕਮ ਅਤੇ ਪੁਰਾਣੇ ਬਕਾਇਆ ਇਨਵੌਇਸਾਂ ਨੂੰ ਪਹਿਲ ਦਿਓ।`,

    noOverdue:
      "ਚੁਣੀ ਗਈ ਮਿਆਦ ਵਿੱਚ ਇਸ ਵੇਲੇ ਕੋਈ ਮਿਆਦ ਤੋਂ ਲੰਘਿਆ ਇਨਵੌਇਸ ਨਹੀਂ ਹੈ।",

    increased:
      value =>
        `ਪਿਛਲੇ ਮਹੀਨੇ ਦੇ ਮੁਕਾਬਲੇ ਭੁਗਤਾਨ ਕੀਤਾ ਮਾਲੀਆ ₹${money(value)} ਵਧਿਆ ਹੈ।`,

    decreased:
      value =>
        `ਪਿਛਲੇ ਮਹੀਨੇ ਦੇ ਮੁਕਾਬਲੇ ਭੁਗਤਾਨ ਕੀਤਾ ਮਾਲੀਆ ₹${money(value)} ਘਟਿਆ ਹੈ।`,

    unchanged:
      "ਪਿਛਲੇ ਮਹੀਨੇ ਦੇ ਮੁਕਾਬਲੇ ਭੁਗਤਾਨ ਕੀਤੇ ਮਾਲੀਏ ਵਿੱਚ ਕੋਈ ਬਦਲਾਅ ਨਹੀਂ ਹੈ।",

    fallback:
      "AI ਸੇਵਾ ਇਸ ਵੇਲੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ ਜਾਂ ਵਰਤੋਂ ਦੀ ਸੀਮਾ ਪੂਰੀ ਹੋ ਗਈ ਹੈ, ਇਸ ਲਈ ਇਹ ਜਵਾਬ ਨਿਯਮ-ਅਧਾਰਿਤ ਵਿੱਤੀ ਵਿਸ਼ਲੇਸ਼ਣ ਤੋਂ ਤਿਆਰ ਕੀਤਾ ਗਿਆ ਹੈ।"
  }
};

/* =========================================
   FALLBACK ANSWER
========================================= */

export function fallbackAnswer(
  data,
  question = "",
  language = "en-IN"
) {
  const selectedLanguage =
    normalizeLanguage(
      language
    );

  const t =
    TEXT[selectedLanguage] ||
    TEXT["en-IN"];

  const lines = [];

  /* =======================================
     CURRENT FINANCIAL POSITION
  ======================================= */

  lines.push(
    `${t.revenue(
      data?.revenue
    )} ${t.outstanding(
      data?.outstanding
    )}`
  );

  /* =======================================
     OVERDUE
  ======================================= */

  if (
    Number(
      data?.overdueCount || 0
    ) > 0
  ) {
    lines.push(
      t.overdue(
        Number(
          data.overdueCount
        ),
        data.overdueAmount
      )
    );
  } else {
    lines.push(
      t.noOverdue
    );
  }

  /* =======================================
     MONTH COMPARISON
  ======================================= */

  if (
    data?.currentMonth &&
    data?.previousMonth
  ) {
    const currentRevenue =
      Number(
        data.currentMonth.revenue ||
        0
      );

    const previousRevenue =
      Number(
        data.previousMonth.revenue ||
        0
      );

    const difference =
      currentRevenue -
      previousRevenue;

    if (difference > 0) {
      lines.push(
        t.increased(
          difference
        )
      );
    } else if (
      difference < 0
    ) {
      lines.push(
        t.decreased(
          Math.abs(
            difference
          )
        )
      );
    } else {
      lines.push(
        t.unchanged
      );
    }
  }

  /* =======================================
     FALLBACK NOTICE
  ======================================= */

  lines.push(
    t.fallback
  );

  return lines.join(
    "\n\n"
  );
}