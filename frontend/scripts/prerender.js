import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');

const ROUTES = [
  {
    route: '/',
    title: 'ZOONIQ — PET FASHION HOUSE | Paws. Pose. Slay.',
    description:
      'Bespoke Banarasi sherwanis, silent-snap feline silks, and Savile tuxedos tailored to your pet’s exact breed morphology.',
  },
  {
    route: '/dogs',
    title: 'Luxury Dog Couture & Sherwanis | ZOONIQ — PET FASHION HOUSE',
    description:
      'Shop breed-tailored dog sherwanis, Bandhgalas, kurtas, and tuxedos crafted in India.',
  },
  {
    route: '/cats',
    title: 'Silent-Snap Cat Couture & Silks | ZOONIQ — PET FASHION HOUSE',
    description:
      'Featherlight cat kurtas, sweaters, and Banarasi capes with silent snaps for feline agility.',
  },
  {
    route: '/utsav',
    title: 'Utsav Indian Ethnic Pet Wear | ZOONIQ — PET FASHION HOUSE',
    description:
      'Festive Diwali, Shaadi, and Haldi pet couture in Banarasi brocade and raw silk.',
  },
  {
    route: '/bespoke',
    title: 'Bespoke Atelier & Custom Stitching | ZOONIQ — PET FASHION HOUSE',
    description:
      'Commission custom-tailored pet sherwanis, Banarasi lehengas, and tuxedos with exact breed measurements.',
  },
  {
    route: '/policies/returns',
    title: 'No-Return & Hygiene Policy | ZOONIQ — PET FASHION HOUSE',
    description:
      'Strict No-Return Policy for pet hygiene and custom-stitched outfits, with a 48-hour damaged/wrong-item exception with unboxing video.',
  },
];

const BREED_SLUGS = [
  ['golden-retriever', 'Golden Retriever'],
  ['shih-tzu', 'Shih Tzu'],
  ['pug', 'Pug'],
  ['beagle', 'Beagle'],
  ['dachshund', 'Dachshund'],
  ['pomeranian', 'Pomeranian'],
  ['indian-pariah-indie', 'Indian Pariah / Indie'],
  ['labrador-retriever', 'Labrador Retriever'],
  ['persian-cat', 'Persian Cat'],
  ['indie-cat', 'Indie Cat'],
  ['maine-coon', 'Maine Coon'],
  ['siamese-cat', 'Siamese Cat'],
];

for (const [slug, name] of BREED_SLUGS) {
  ROUTES.push({
    route: `/breed/${slug}`,
    title: `${name} Clothes, Sherwanis & Size Guide | ZOONIQ — PET FASHION HOUSE`,
    description: `Shop breed-tailored Indian ethnic wear, sherwanis, and tuxedos sized specifically for ${name} morphology.`,
  });
}

for (const entry of ROUTES) {
  const canonicalUrl = `https://www.zooniq.store${entry.route}`;
  let html = template.replace(
    /<title>.*?<\/title>/s,
    `<title>${entry.title}</title>\n    <meta name="description" content="${entry.description}" />\n    <link rel="canonical" href="${canonicalUrl}" />`
  );

  if (entry.route === '/') {
    fs.writeFileSync(path.join(distDir, 'index.html'), html);
  } else {
    // Write `<route>.html` (not `<route>/index.html`) so Cloudflare Pages Pretty URLs
    // serves the route at `/dogs` with HTTP 200 instead of 308-redirecting to `/dogs/`.
    const cleanRoute = entry.route.replace(/^\/+/, '');
    const targetFile = path.join(distDir, `${cleanRoute}.html`);
    fs.mkdirSync(path.dirname(targetFile), { recursive: true });
    fs.writeFileSync(targetFile, html);
  }
}

console.log(`Prerendered ${ROUTES.length} SEO routes in dist/`);
