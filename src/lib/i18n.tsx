"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "my";

const STORAGE_KEY = "theguys-lang";

const en = {
  "nav.method": "Method",
  "nav.work": "Work",
  "nav.insights": "Insights",
  "nav.contact": "Contact",
  "nav.cta": "Start a Project",
  "lang.toggle": "မြန်မာ",

  "hero.label": "THE GUYS — CONTENT × MEDIA × GROWTH",
  "hero.title.1": "WE MAKE",
  "hero.title.2": "ATTENTION",
  "hero.title.3": "MOVE.",
  "hero.description": "A creative growth agency building brands, content and campaigns people remember.",
  "hero.cta.primary": "Start a Project",
  "hero.cta.secondary": "Explore Work",
  "hero.scroll": "SCROLL",

  "manifesto.label": "01 / MANIFESTO",
  "manifesto.title.1": "ATTENTION",
  "manifesto.title.2": "IS NOT",
  "manifesto.title.3": "THE GOAL.",
  "manifesto.lede": "It is the invitation.",
  "manifesto.note.1": "The market is not short of messages. It is short of meaning. We help ambitious teams find the idea that cuts through, then build the system that lets it travel.",
  "manifesto.note.2": "Every engagement begins with a question: what should the world make of you? From there, we move from signal to story, from story to scale, and from scale to lasting value.",

  "method.label": "02 / METHOD",
  "method.title.1": "Five moves.",
  "method.title.2": "One momentum.",
  "method.description": "Not a funnel. A living system for making brands matter.",

  "services.label": "03 / SERVICES",
  "services.title": "What We Do",
  "services.description": "Senior people. Clear thinking. No theatrical process without a useful outcome.",
  "services.link": "Explore",

  "work.label": "04 / WORK",
  "work.title": "Selected Work",
  "work.description": "Three stories of brands that chose meaning over noise—and built systems to make it last.",
  "work.view": "View Case",
  "work.all": "View All Work",

  "engine.label": "06 / OPERATING SYSTEM",
  "engine.title.1": "Strategy is the spark.",
  "engine.title.2": "Systems are the engine.",
  "engine.text": "We do not hand over a deck and disappear. We build the rituals, feedback loops, and creative infrastructure that keep your brand moving after launch.",
  "engine.stat.1.value": "5",
  "engine.stat.1.label": "moves in the method",
  "engine.stat.2.value": "1",
  "engine.stat.2.label": "connected growth system",
  "engine.stat.3.value": "∞",
  "engine.stat.3.label": "ways to get sharper",
  "engine.center": "GROWTH ENGINE",

  "insights.label": "07 / INSIGHTS",
  "insights.title": "Latest Thinking",
  "insights.read": "Read",
  "insights.all": "All Insights",

  "contact.label": "08 / CONTACT",
  "contact.title.1": "Your Next",
  "contact.title.2": "Breakthrough",
  "contact.title.3": "Starts With Attention.",
  "contact.text": "Tell us where you are going. We will bring the signal, the story, and the system to get you there.",

  "about.label": "05 / ABOUT",
  "about.title.1": "Who are",
  "about.title.2": "the Guys?",
  "about.lede": "The people behind the work.",
  "about.note": "A senior team for the work that matters — strategy, story and systems under one editorial direction, from first idea to the campaign that travels.",
  "form.sent.title": "Signal received.",
  "form.sent.body": "We will be in touch within two business days.",
  "form.name": "Name",
  "form.name.ph": "Your name",
  "form.email": "Work email",
  "form.company": "Company",
  "form.company.ph": "Company or project",
  "form.need": "What do you need?",
  "form.need.default": "Select a capability",
  "form.message": "Tell us where you are going",
  "form.message.ph": "A little context goes a long way…",
  "form.submit": "Send the signal",
  "form.sending": "Sending…",
  "form.error": "Something interrupted the signal. Please try again.",

  "footer.tagline": "We make attention move.",
  "footer.explore": "EXPLORE",
  "footer.services": "SERVICES",
  "footer.connect": "CONNECT",
  "footer.rights": "All rights reserved.",
  "footer.demo": "DEMO EXPERIENCE / FICTIONAL CASE WORK",
  "footer.top": "Back to top",
} as const;

export type DictKey = keyof typeof en;

const my: Record<DictKey, string> = {
  "nav.method": "နည်းလမ်း",
  "nav.work": "လုပ်ငန်းများ",
  "nav.insights": "အတွေးအမြင်",
  "nav.contact": "ဆက်သွယ်ရန်",
  "nav.cta": "ပရောဂျက်စတင်ပါ",
  "lang.toggle": "EN",

  "hero.label": "THE GUYS — CONTENT × MEDIA × GROWTH",
  "hero.title.1": "ကျွန်ုပ်တို့သည်",
  "hero.title.2": "အာရုံစိုက်မှုကို",
  "hero.title.3": "ရွှေ့စေသည်။",
  "hero.description": "လူတွေမှတ်မိနေမယ့် အမှတ်တံဆိပ်များ၊ အကြောင်းအရာများနဲ့ လှုပ်ရှားမှုများကို ဖန်တီးပေးတဲ့ ဖန်တီးမှုအလေးပေး တိုးတက်ရေးအေဂျင်စီတစ်ခု။",
  "hero.cta.primary": "ပရောဂျက်စတင်ပါ",
  "hero.cta.secondary": "လုပ်ငန်းများကြည့်ရန်",
  "hero.scroll": "အောက်သို့",

  "manifesto.label": "၀၁ / မျှော်မှန်းချက်",
  "manifesto.title.1": "အာရုံစိုက်မှုဆိုတာ",
  "manifesto.title.2": "ရည်မှန်းချက်",
  "manifesto.title.3": "မဟုတ်ပါ။",
  "manifesto.lede": "ဖိတ်ခေါ်မှုပါ။",
  "manifesto.note.1": "ဈေးကွက်မှာ မက်ဆေ့စ်တွေ မပြတ်တော့ပါ။ အဓိပ္ပါယ်ကတော့ ရှားပါးနေပါတယ်။ အထူးအစွမ်းတဲ့အတွေးအခေါ်ကို ရှာဖွေပြီး ကြည့်ရှုသူများထံ ရောက်အောင် စနစ်တစ်ခု တည်ဆောက်ပေးပါတယ်။",
  "manifesto.note.2": "ပရောဂျက်တိုင်းက မေးခွန်းတစ်ခုနဲ့ စပါတယ် — ကမ္ဘာက သင့်ကို ဘာလိုမြင်စေချင်သလဲ။ အဲဒီကနေ အချက်ပြမှ ဇာတ်လမ်း၊ ဇာတ်လမ်းမှ အကျယ်အပြန့်၊ အကျယ်အပြန့်မှ တန်ဖိုးရှည် တည်ဆောက်ပါတယ်။",

  "method.label": "၀၂ / နည်းလမ်း",
  "method.title.1": "အဆင့်ငါးခု။",
  "method.title.2": "အင်အားတစ်ခု။",
  "method.description": "ဖနောင့်သည့်လမ်းကြောင်းမဟုတ်။ အမှတ်တံဆိပ်များ ထင်ရှားစေရန် သက်ရှိစနစ်တစ်ခု။",

  "services.label": "၀၃ / ဝန်ဆောင်မှုများ",
  "services.title": "ကျွန်ုပ်တို့လုပ်သောအရာ",
  "services.description": "အတွေ့အကြုံရှိလူများ။ ရှင်းလင်းသောအတွေး။ အကျိုးသက်ရောက်မှုမရှိသော အမိုက်ထွက်မှုမရှိ။",
  "services.link": "လေ့လာရန်",

  "work.label": "၀၄ / လုပ်ငန်းများ",
  "work.title": "ရွေးချယ်ထားသော လုပ်ငန်းများ",
  "work.description": "ဆူညံသံအစား အဓိပ္ပါယ်ကို ရွေးချယ်ပြီး ကြာရှည်ခံစေသော စနစ်များ တည်ဆောက်ထားသည့် ဇာတ်လမ်းသုံးခု။",
  "work.view": "ကြည့်ရန်",
  "work.all": "လုပ်ငန်းအားလုံး",

  "engine.label": "၀၆ / လည်ပတ်မှုစနစ်",
  "engine.title.1": "ဗျူဟာဆိုတာ မီးပွား။",
  "engine.title.2": "စနစ်ဆိုတာ အင်ဂျင်။",
  "engine.text": "စာရွက်တစ်စုံပေးပြီး ပျောက်မသွားပါ။ ခေါ်လှမ်းပြီးနောက်လည်း သင့်အမှတ်တံဆိပ် ဆက်လက်တိုးတက်နေစေရန် လုပ်ရိုးလုပ်စဉ်များ၊ တုံ့ပြန်မှုကွင်းဆက်များနှင့် ဖန်တီးမှုအခြေခံအဆောက်အအုံများကို တည်ဆောက်ပေးပါတယ်။",
  "engine.stat.1.value": "၅",
  "engine.stat.1.label": "နည်းလမ်းအဆင့်",
  "engine.stat.2.value": "၁",
  "engine.stat.2.label": "ချိတ်ဆက်ထားသော တိုးတက်မှုစနစ်",
  "engine.stat.3.value": "∞",
  "engine.stat.3.label": "ပိုမိုရှေးဥ်ဆန်စေရန်နည်းလမ်းများ",
  "engine.center": "တိုးတက်မှု အင်ဂျင်",

  "insights.label": "၀၇ / အတွေးအမြင်",
  "insights.title": "နောက်ဆုံးအတွေးအမြင်များ",
  "insights.read": "ဖတ်ရန်",
  "insights.all": "အားလုံး",

  "contact.label": "၀၈ / ဆက်သွယ်ရန်",
  "contact.title.1": "သင့်၏နောက်",
  "contact.title.2": "အောင်မြင်မှု",
  "contact.title.3": "အာရုံစိုက်မှုမှ စတင်သည်။",
  "contact.text": "ဘယ်ကိုသွားနေကြောင်း ပြောပြပါ။ အချက်ပြမှု၊ ဇာတ်လမ်းနှင့် ရောက်အောင်ပို့ပေးမည့်စနစ်ကို ကျွန်ုပ်တို့ ဆောင်ယူပေးပါမယ်။",

  "about.label": "၀၅ / အကြောင်း",
  "about.title.1": "ဘယ်သူလဲ",
  "about.title.2": "The Guys ဆိုတာ?",
  "about.lede": "လုပ်ငန်း၏နောက်ကွယ်ရှိလူများ။",
  "about.note": "အရေးကြီးသောအလုပ်အတွက် အတွေ့အကြုံရှိ အဖွဲ့တစ်ဖွဲ့ — ဗျူဟာ၊ ဇာတ်လမ်းနှင့် စနစ်ကို တစ်ခုတည်းသော အယ်ဒီတာအကြံပြုချက်ဖြင့် ပထမအကြံဉာဏ်မှ ကမ္ဘာလုံးဆိုင်ရာလှုပ်ရှားမှုအထိ ဆောင်ရွက်ပေးပါသည်။",
  "form.sent.title": "အချက်ပြမှု လက်ခံရရှိပါပြီ။",
  "form.sent.body": "လုပ်ငန်းရက်နှစ်ရက်အတွင်း ပြန်လည်ဆက်သွယ်ပါမည်။",
  "form.name": "အမည်",
  "form.name.ph": "သင့်အမည်",
  "form.email": "အီးမေးလ်",
  "form.company": "ကုမ္ပဏီ",
  "form.company.ph": "ကုမ္ပဏီ သို့မဟုတ် ပရောဂျက်",
  "form.need": "ဘာလိုအပ်သလဲ?",
  "form.need.default": "စွမ်းရည်ရွေးပါ",
  "form.message": "ဘယ်ကိုသွားနေကြောင်း ပြောပြပါ",
  "form.message.ph": "အနည်းငယ်သောအကြောင်းအရာက လုံလောက်ပါပြီ…",
  "form.submit": "ပို့လိုက်ပါ",
  "form.sending": "ပို့နေပါသည်…",
  "form.error": "အဆက်အသွယ်ပြတ်တောက်သွားပါသည်။ ထပ်မံကြိုးစားပါ။",

  "footer.tagline": "အာရုံစိုက်မှုကို ကျွန်ုပ်တို့ ရွှေ့စေသည်။",
  "footer.explore": "လေ့လာရန်",
  "footer.services": "ဝန်ဆောင်မှုများ",
  "footer.connect": "ဆက်သွယ်ရန်",
  "footer.rights": "မူပိုင်ခွင့်များ ထိန်းသိမ်းထားသည်။",
  "footer.demo": "သရုပ်ပြအတွေ့အကြုံ / သရုပ်ပြလုပ်ငန်းများ",
  "footer.top": "အပေါ်သို့",
};

const dicts: Record<Lang, Record<DictKey, string>> = { en: en as Record<DictKey, string>, my };

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: DictKey) => string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => en[key],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "my" || stored === "en") {
      const id = requestAnimationFrame(() => setLangState(stored));
      return () => cancelAnimationFrame(id);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "my" ? "my" : "en";
    document.documentElement.dataset.lang = lang;
  }, [lang]);

  function setLang(next: Lang) {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }

  function t(key: DictKey) {
    return dicts[lang][key] ?? en[key];
  }

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
