export type Product = { title: string; category: string; description: string; tone: string; kind: 'Free guide' | 'E-book'; language?: string };
export type FreeGuide = Product & { slug: string; href: string };
export const guides: FreeGuide[] = [
  { slug: 'mustard-oil', title: 'Mustard Oil Guide', category: 'Manufacturing', description: 'A practical starting point for exploring mustard oil production.', tone: 'gold', kind: 'Free guide', href: 'https://drive.google.com/file/d/1s5oIp-CnCpgyoNzAV-tMJeDyXMyDoIyT/view' },
  { slug: 'aluminium-scrap', title: 'Aluminium Scrap Processing Guide', category: 'Manufacturing', description: 'A setup guide for processing aluminium scrap into saleable material.', tone: 'ink', kind: 'Free guide', href: 'https://drive.google.com/file/d/19tO0OSKbYc5C4XnIluWj3WF6ItLMnTgM/view' },
  { slug: 'paper-bag', title: 'Paper Bag Business Guide', category: 'Sustainable business', description: 'A practical guide to starting a paper bag business.', tone: 'slate', kind: 'Free guide', href: 'https://drive.google.com/file/d/1y1o8BWwNRX9tIBrPmQQE3DfV9gbtV65u/view' },
  { slug: 'masala-manufacturing', title: 'Masala Manufacturing Business Guide', category: 'Manufacturing', description: 'A guide to planning a small masala manufacturing unit.', tone: 'gold', kind: 'Free guide', href: 'https://drive.google.com/file/d/19iacSROj1koTZjPFG2NKe5BUE_4rrope/view' },
  { slug: 'cattle-feed', title: 'Cattle Feed Business Report', category: 'Sustainable business', description: 'A business report for exploring cattle feed production.', tone: 'ink', kind: 'Free guide', href: 'https://drive.google.com/file/d/1qVWPDEZCy7Fw9tkmizaNDOXZBxTLYBWH/view' },
  { slug: 'makhana-setup', title: 'Makhana Business Setup Guide', category: 'Village businesses', description: 'A setup guide for a makhana processing and sales business.', tone: 'slate', kind: 'Free guide', href: 'https://drive.google.com/file/d/1hA_ZTfwS3nAdrKMkK_e949pRk0YMMIn7/view' },
];
export type Ebook = Product & { slug: string };
export const ebooks: Ebook[] = [
  { slug: 'village-businesses', title: 'Top 10 Village Businesses', category: 'Business ideas', description: 'Ideas rooted in local opportunity and practical ambition.', tone: 'forest', kind: 'E-book' },
  { slug: 'ai-video-generation', title: 'AI Video Generation Master Guide', category: 'Artificial intelligence', description: 'A guided introduction to a fast-growing creative skill.', tone: 'orange', kind: 'E-book' },
  { slug: 'instagram-growth', title: 'Instagram Growth Blueprint', category: 'Social media', description: 'Build a clearer approach to creating and growing online.', tone: 'clay', kind: 'E-book' },
  { slug: 'sales-and-marketing', title: 'Sales & Marketing Strategies', category: 'Sales & marketing', description: 'Practical thinking for reaching and serving customers.', tone: 'gold', kind: 'E-book' },
];
export const categories = ['Business Ideas', 'Manufacturing', 'Village Businesses', 'Artificial Intelligence', 'Digital Skills', 'Sales and Marketing', 'Social Media Growth'];

const hindiGuides: Record<string, Pick<FreeGuide, 'title' | 'description' | 'category'>> = {
  'mustard-oil': { title: 'सरसों तेल गाइड', description: 'सरसों तेल उत्पादन समझने के लिए एक व्यावहारिक शुरुआत।', category: 'विनिर्माण' },
  'aluminium-scrap': { title: 'एल्युमिनियम स्क्रैप प्रोसेसिंग गाइड', description: 'एल्युमिनियम स्क्रैप को बिक्री योग्य सामग्री में बदलने की सेटअप गाइड।', category: 'विनिर्माण' },
  'paper-bag': { title: 'पेपर बैग व्यवसाय गाइड', description: 'पेपर बैग व्यवसाय शुरू करने की व्यावहारिक गाइड।', category: 'सतत व्यवसाय' },
  'masala-manufacturing': { title: 'मसाला निर्माण व्यवसाय गाइड', description: 'छोटी मसाला निर्माण इकाई की योजना बनाने की गाइड।', category: 'विनिर्माण' },
  'cattle-feed': { title: 'पशु आहार व्यवसाय रिपोर्ट', description: 'पशु आहार उत्पादन समझने के लिए व्यवसाय रिपोर्ट।', category: 'सतत व्यवसाय' },
  'makhana-setup': { title: 'मखाना व्यवसाय सेटअप गाइड', description: 'मखाना प्रोसेसिंग और बिक्री व्यवसाय की सेटअप गाइड।', category: 'गाँव के व्यवसाय' },
};

const hindiEbooks: Record<string, Pick<Ebook, 'title' | 'description' | 'category'>> = {
  'village-businesses': { title: 'गाँव के 10 बेहतरीन व्यवसाय', description: 'स्थानीय अवसरों पर आधारित व्यावहारिक व्यवसाय के विचार।', category: 'व्यवसाय के विचार' },
  'ai-video-generation': { title: 'एआई से वीडियो बनाने की मार्गदर्शिका', description: 'एआई की मदद से वीडियो बनाने की शुरुआत करें।', category: 'कृत्रिम बुद्धिमत्ता' },
  'instagram-growth': { title: 'इंस्टाग्राम पर अपनी पहुँच बढ़ाएँ', description: 'ऑनलाइन सामग्री बनाने और अपने दर्शक बढ़ाने की योजना बनाएँ।', category: 'सोशल मीडिया' },
  'sales-and-marketing': { title: 'बिक्री और विपणन की रणनीतियाँ', description: 'ग्राहकों तक पहुँचने और उनकी ज़रूरतें समझने के व्यावहारिक तरीके।', category: 'बिक्री और विपणन' },
};

export function localizeGuide(guide: FreeGuide, hindi: boolean): FreeGuide {
  return hindi ? { ...guide, ...hindiGuides[guide.slug] } : guide;
}

export function localizeEbook(book: Ebook, hindi: boolean): Ebook {
  return hindi ? { ...book, ...hindiEbooks[book.slug] } : book;
}
