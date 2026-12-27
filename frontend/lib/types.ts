export type Point = [number, number];
export type Shape = { outer: Point[]; holes?: Point[][]; seals?: Point[][]; long?: number; metal?: boolean };
export type Category = { slug: string; name: string; text: string };
export type Decor = { slug: string; name: string; color: string; wood: string };
export type Product = {
  slug: string; name: string; category: string; system: '' | '60' | '70'; text: string; unit: string;
  chambers: number | null; price: string | null; paintable: boolean; image: string | null; shape: Shape;
};
export type Site = { phone: string; whatsapp: string; telegram: string; instagram: string; email: string; address: string; hours: string };
export type Service = { slug: string; name: string; text: string; body: string };
export type Article = { kind: 'news' | 'article' | 'project'; slug: string; title: string; excerpt: string; body: string; image: string | null; date: string };
export type Faq = { question: string; answer: string };
export type Doc = { id: number; title: string; file: string };
export type Dealer = { id: number; name: string; city: string; address: string; phone: string };
export type Catalog = {
  categories: Category[]; decors: Decor[]; products: Product[]; site: Site;
  services: Service[]; articles: Article[]; faq: Faq[]; dealers: Dealer[]; documents: Doc[];
};
