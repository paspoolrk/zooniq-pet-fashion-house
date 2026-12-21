import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');

const BREED_SLUGS = [
  ['golden-retriever', 'Golden Retriever', 'Dog', 'Deep-Chest Barrel', 'XL (Neck 42-48 cm, Chest 72-82 cm, Back 55-64 cm)'],
  ['shih-tzu', 'Shih Tzu', 'Dog', 'Fluffy Compact', 'M (Neck 28-33 cm, Chest 42-48 cm, Back 32-38 cm)'],
  ['pug', 'Pug', 'Dog', 'Broad Chest Compact', 'M (Neck 32-38 cm, Chest 46-54 cm, Back 30-36 cm)'],
  ['beagle', 'Beagle', 'Dog', 'Athletic Medium', 'L (Neck 34-40 cm, Chest 52-60 cm, Back 40-48 cm)'],
  ['dachshund', 'Dachshund', 'Dog', 'Long Spine Low-Clearance', 'S (Neck 26-31 cm, Chest 38-45 cm, Back 38-46 cm)'],
  ['pomeranian', 'Pomeranian', 'Dog', 'Double-Coat Toy', 'S (Neck 22-27 cm, Chest 34-40 cm, Back 24-30 cm)'],
  ['indian-pariah-indie', 'Indian Pariah / Indie', 'Dog', 'Lean Tropical Sighthound', 'L (Neck 34-40 cm, Chest 54-62 cm, Back 44-52 cm)'],
  ['labrador-retriever', 'Labrador Retriever', 'Dog', 'Broad Athletic', 'XL (Neck 44-50 cm, Chest 74-84 cm, Back 56-65 cm)'],
  ['persian-cat', 'Persian Cat', 'Cat', 'Silent-Snap Fluffy Feline', 'M (Neck 22-26 cm, Chest 36-42 cm, Back 30-36 cm)'],
  ['indie-cat', 'Indie Cat', 'Cat', 'Featherlight Agile Feline', 'S (Neck 19-23 cm, Chest 32-38 cm, Back 28-34 cm)'],
  ['maine-coon', 'Maine Coon', 'Cat', 'Large-Frame Feline', 'L (Neck 25-30 cm, Chest 42-48 cm, Back 38-44 cm)'],
  ['siamese-cat', 'Siamese Cat', 'Cat', 'Slender Oriental Feline', 'S (Neck 19-23 cm, Chest 31-36 cm, Back 29-35 cm)'],
];

const ROUTES = [
  {
    route: '/',
    title: 'ZOONIQ — PET FASHION HOUSE | Paws. Pose. Slay.',
    h1: 'ZOONIQ — PET FASHION HOUSE | Luxury Dog & Cat Couture India',
    description:
      'Bespoke Banarasi sherwanis, silent-snap feline silks, and Savile tuxedos tailored to your pet’s exact breed morphology.',
    body: 'Discover India’s premier luxury pet couture atelier. Handcrafted Banarasi brocade sherwanis, breathable cotton kurtas, festive lehengas, and silent-snap cat outfits tailored by breed morphology across India.',
  },
  {
    route: '/dogs',
    title: 'Luxury Dog Couture & Sherwanis | ZOONIQ — PET FASHION HOUSE',
    h1: 'Luxury Dog Couture, Sherwanis & Kurtas',
    description:
      'Shop breed-tailored dog sherwanis, Bandhgalas, kurtas, and tuxedos crafted in India.',
    body: 'Explore ready-to-wear and custom-stitched dog ethnic wear, wedding sherwanis, Bandhgala jackets, and Savile tuxedos engineered for Golden Retrievers, Shih Tzus, Pugs, Beagles, Dachshunds, Pomeranians, Labradors, and Indian Pariah dogs.',
  },
  {
    route: '/cats',
    title: 'Silent-Snap Cat Couture & Silks | ZOONIQ — PET FASHION HOUSE',
    h1: 'Silent-Snap Cat Couture, Silks & Sweaters',
    description:
      'Featherlight cat kurtas, sweaters, and Banarasi capes with silent snaps for feline agility.',
    body: 'Shop whisker-friendly, zero-Velcro silent-snap silk kurtas, cable-knit sweaters, and festive capes tailored for Persian, Indie, Maine Coon, and Siamese cats.',
  },
  {
    route: '/utsav',
    title: 'Utsav Indian Ethnic Pet Wear | ZOONIQ — PET FASHION HOUSE',
    h1: 'Utsav Festive & Wedding Pet Couture',
    description:
      'Festive Diwali, Shaadi, and Haldi pet couture in Banarasi brocade and raw silk.',
    body: 'Celebrate Diwali, Haldi, Mehndi, and Shaadi ceremonies with heirloom Banarasi brocade sherwanis, champagne raw-silk kurtas, and mirror-work pet lehengas.',
  },
  {
    route: '/bespoke',
    title: 'Bespoke Atelier & Custom Stitching | ZOONIQ — PET FASHION HOUSE',
    h1: 'Bespoke Pet Atelier & Custom Tailoring',
    description:
      'Commission custom-tailored pet sherwanis, Banarasi lehengas, and tuxedos with exact breed measurements.',
    body: 'Submit your pet’s exact neck, chest, and back length measurements along with a reference photo and fabric preference. Our master tailors craft made-to-measure couture in 5–7 business days.',
  },
  {
    route: '/policies/returns',
    title: 'No-Return & Hygiene Policy | ZOONIQ — PET FASHION HOUSE',
    h1: 'ZOONIQ No-Return, Hygiene & Cancellation Policy',
    description:
      'Strict No-Return Policy for pet hygiene and custom-stitched outfits, with a 48-hour damaged/wrong-item exception with unboxing video.',
    body: 'To maintain strict pet hygiene standards, ZOONIQ follows a strict No-Return policy on worn or custom-stitched outfits. Damaged, defective, or wrong items are eligible for replacement within 48 hours with a continuous unboxing video.',
  },
];

for (const [slug, name, species, morphology, sizing] of BREED_SLUGS) {
  ROUTES.push({
    route: `/breed/${slug}`,
    title: `${name} Clothes, Sherwanis & Size Guide | ZOONIQ — PET FASHION HOUSE`,
    h1: `${name} Couture, Outfits & Breed Size Guide`,
    description: `Shop breed-tailored Indian ethnic wear, sherwanis, and tuxedos sized specifically for ${name} morphology.`,
    body: `Tailored ${species.toLowerCase()} fashion for ${name} (${morphology} build). Typical ZOONIQ fit profile: ${sizing}. Explore ready-to-wear outfits or request bespoke custom stitching matched to your ${name}'s exact measurements.`,
  });
}

const navLinksHtml = [
  '<a href="/">Home</a>',
  '<a href="/dogs">Dog Couture</a>',
  '<a href="/cats">Cat Couture</a>',
  '<a href="/utsav">Utsav Ethnic</a>',
  '<a href="/bespoke">Bespoke Atelier</a>',
  '<a href="/policies/returns">Return &amp; Hygiene Policy</a>',
].join(' | ');

const breedLinksHtml = BREED_SLUGS.map(
  ([slug, name]) => `<li><a href="/breed/${slug}">${name} Size Guide &amp; Outfits</a></li>`
).join('');

for (const entry of ROUTES) {
  const canonicalUrl = `https://www.zooniq.store${entry.route}`;
  let html = template.replace(
    /<title>.*?<\/title>/s,
    `<title>${entry.title}</title>\n    <meta name="description" content="${entry.description}" />\n    <link rel="canonical" href="${canonicalUrl}" />`
  );

  const semanticShell = `<div id="root"><main><h1>${entry.h1}</h1><p>${entry.body}</p><nav aria-label="Primary collections">${navLinksHtml}</nav><section><h2>Breed Fit Guides</h2><ul>${breedLinksHtml}</ul></section></main></div>`;
  html = html.replace('<div id="root"></div>', semanticShell);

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
