export type Product = { title: string; category: string; description: string; tone: string; kind: 'Free guide' | 'E-book'; language?: string };
export const guides: Product[] = [
  { title: 'Mustard Oil Manufacturing', category: 'Manufacturing', description: 'A practical starting point for exploring mustard oil production.', tone: 'gold', kind: 'Free guide' },
  { title: 'Iron Nails Manufacturing', category: 'Manufacturing', description: 'Explore the essentials of a small-scale iron nails venture.', tone: 'forest', kind: 'Free guide' },
  { title: 'Biomass Pellets', category: 'Sustainable business', description: 'Discover an opportunity built around agricultural by-products.', tone: 'clay', kind: 'Free guide' },
  { title: 'Mobile Cover Printing', category: 'Creative business', description: 'A guide to an accessible custom product business idea.', tone: 'orange', kind: 'Free guide' },
];
export type Ebook = Product & { slug: string };
export const ebooks: Ebook[] = [
  { slug: 'village-businesses', title: 'Top 10 Village Businesses', category: 'Business ideas', description: 'Ideas rooted in local opportunity and practical ambition.', tone: 'forest', kind: 'E-book' },
  { slug: 'ai-video-generation', title: 'AI Video Generation Master Guide', category: 'Artificial intelligence', description: 'A guided introduction to a fast-growing creative skill.', tone: 'orange', kind: 'E-book' },
  { slug: 'instagram-growth', title: 'Instagram Growth Blueprint', category: 'Social media', description: 'Build a clearer approach to creating and growing online.', tone: 'clay', kind: 'E-book' },
  { slug: 'sales-and-marketing', title: 'Sales & Marketing Strategies', category: 'Sales & marketing', description: 'Practical thinking for reaching and serving customers.', tone: 'gold', kind: 'E-book' },
];
export const categories = ['Business Ideas', 'Manufacturing', 'Village Businesses', 'Artificial Intelligence', 'Digital Skills', 'Sales and Marketing', 'Social Media Growth'];

const hindiEbooks: Record<string, Pick<Ebook, 'title' | 'description' | 'category'>> = {
  'village-businesses': { title: 'गाँव के 10 बेहतरीन व्यवसाय', description: 'स्थानीय अवसरों पर आधारित व्यावहारिक व्यवसाय के विचार।', category: 'व्यवसाय के विचार' },
  'ai-video-generation': { title: 'एआई से वीडियो बनाने की मार्गदर्शिका', description: 'एआई की मदद से वीडियो बनाने की शुरुआत करें।', category: 'कृत्रिम बुद्धिमत्ता' },
  'instagram-growth': { title: 'इंस्टाग्राम पर अपनी पहुँच बढ़ाएँ', description: 'ऑनलाइन सामग्री बनाने और अपने दर्शक बढ़ाने की योजना बनाएँ।', category: 'सोशल मीडिया' },
  'sales-and-marketing': { title: 'बिक्री और विपणन की रणनीतियाँ', description: 'ग्राहकों तक पहुँचने और उनकी ज़रूरतें समझने के व्यावहारिक तरीके।', category: 'बिक्री और विपणन' },
};

export function localizeEbook(book: Ebook, hindi: boolean): Ebook {
  return hindi ? { ...book, ...hindiEbooks[book.slug] } : book;
}
