import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '../types';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    nav_product: 'Product',
    nav_how_it_works: 'How It Works',
    nav_digital_twin: 'Digital Twin',
    nav_intelligence: 'Intelligence',
    nav_privacy: 'Privacy',
    nav_live_scenario: 'Live Scenario',
    hero_pill: 'Decision Intelligence · ClearView Enterprise',
    hero_headline: 'Understands your business. Watches the world. Tells you what to do.',
    hero_description: 'ClearView builds a living model of your business, connects it to supplier, market and weather developments, and recommends decisions you can trace, question and approve.',
    btn_launch_demo: 'Launch Demo',
    btn_watch_walkthrough: 'Watch Walkthrough',
    btn_ask_clearview: 'Ask ClearView',
    badge_demo_mode: 'Demo Mode · Synthetic Data',
    badge_demo_tooltip: 'This hackathon demonstration uses sample business data only.',
    trust_1: 'Evidence on every recommendation.',
    trust_2: 'Private by default.',
    trust_3: 'English + Hindi voice.',
    hero_card_title: 'What needs attention',
    hero_card_status: 'High Risk · Supplier Disruption',
    hero_card_alert: 'Supplier Y shutdown may stop Line 2 in 9 days.',
    hero_stat_1_label: 'Days of cover',
    hero_stat_1_val: '9',
    hero_stat_2_label: 'Orders at risk',
    hero_stat_2_val: '3',
    hero_stat_3_label: 'Material shortfall',
    hero_stat_3_val: '4.2 t',
    hero_ask_placeholder: 'Ask ClearView about this risk...',
    caption_demo_data: 'Illustrative demo data',
  },
  hi: {
    nav_product: 'उत्पाद',
    nav_how_it_works: 'कार्यप्रणाली',
    nav_digital_twin: 'डिजिटल ट्विन',
    nav_intelligence: 'इंटेलिजेंस',
    nav_privacy: 'गोपनीयता',
    nav_live_scenario: 'लाइव परिदृश्य',
    hero_pill: 'ओपन इनोवेशन · निर्माण 2026',
    hero_headline: 'आपका व्यवसाय समझता है। दुनिया पर नज़र रखता है। बताता है क्या करना है।',
    hero_description: 'ClearView आपके व्यवसाय का एक सजीव मॉडल तैयार करता है, इसे आपूर्तिकर्ता, बाजार और मौसम की गतिविधियों से जोड़ता है, और ऐसे निर्णय सुझाता है जिनकी आप पुष्टि, समीक्षा और स्वीकृति कर सकें।',
    btn_launch_demo: 'डेमो शुरू करें',
    btn_watch_walkthrough: 'वॉकथ्रू देखें',
    btn_ask_clearview: 'ClearView से पूछें',
    badge_demo_mode: 'डेमो मोड · सिंथेटिक डेटा',
    badge_demo_tooltip: 'यह हैकथॉन प्रदर्शन केवल नमूना व्यावसायिक डेटा का उपयोग करता है।',
    trust_1: 'प्रत्येक सिफारिश पर ठोस प्रमाण।',
    trust_2: 'डिफ़ॉल्ट रूप से पूर्णतः निजी।',
    trust_3: 'अंग्रेजी + हिंदी वॉयस सपोर्ट।',
    hero_card_title: 'किस पर ध्यान देने की आवश्यकता है',
    hero_card_status: 'उच्च जोखिम · आपूर्तिकर्ता बाधा',
    hero_card_alert: 'सप्लायर Y के बंद होने से 9 दिनों में लाइन 2 रुक सकती है।',
    hero_stat_1_label: 'स्टॉक कवरेज के दिन',
    hero_stat_1_val: '9',
    hero_stat_2_label: 'जोखिम में आदेश',
    hero_stat_2_val: '3',
    hero_stat_3_label: 'सामग्री की कमी',
    hero_stat_3_val: '4.2 टन',
    hero_ask_placeholder: 'इस जोखिम के बारे में ClearView से पूछें...',
    caption_demo_data: 'उदाहरणात्मक डेमो डेटा',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
