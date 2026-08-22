export interface Destination {
  name: string;
  country: string;
  region: string;
  description: string;
  imageUrl: string;
}

export const mockDestinations: Destination[] = [
  {
    name: 'Kyoto',
    country: 'Japan',
    region: 'Asia',
    description: 'Ancient Shinto shrines, serene zen gardens, and traditional wooden tea houses.',
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Amalfi Coast',
    country: 'Italy',
    region: 'Europe',
    description: 'Pastel cliffside fishing villages overlooking the azure Mediterranean sea.',
    imageUrl: 'https://images.unsplash.com/photo-1533676802871-efa83f0ef3b4?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Santorini',
    country: 'Greece',
    region: 'Europe',
    description: 'Whitewashed Cycladic architecture and world-famous caldera sunset vistas.',
    imageUrl: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Banff National Park',
    country: 'Canada',
    region: 'North America',
    description: 'Glacial turquoise alpine lakes surrounded by rugged Rocky Mountain peaks.',
    imageUrl: 'https://images.unsplash.com/photo-1517594422361-5e1f137e2a4a?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Reykjavik',
    country: 'Iceland',
    region: 'Europe',
    description: 'Dramatic volcanic landscapes, cascading waterfalls, and glowing Aurora Borealis.',
    imageUrl: 'https://images.unsplash.com/photo-1476610283151-5232938e53be?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Zermatt & Swiss Alps',
    country: 'Switzerland',
    region: 'Europe',
    description: 'Iconic Matterhorn mountain views, alpine railways, and pristine glacier slopes.',
    imageUrl: 'https://images.unsplash.com/photo-1544253303-34e813a8e9e1?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Bali',
    country: 'Indonesia',
    region: 'Asia',
    description: 'Lush terraced emerald rice fields, sacred water temples, and tropical coastline.',
    imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Machu Picchu',
    country: 'Peru',
    region: 'South America',
    description: 'Incan citadel high in the Andes mountains surrounded by mystical cloud forests.',
    imageUrl: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Cape Town',
    country: 'South Africa',
    region: 'Africa',
    description: 'Spectacular Table Mountain views, coastal penguin colonies, and scenic vineyards.',
    imageUrl: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Dubrovnik',
    country: 'Croatia',
    region: 'Europe',
    description: 'Medieval fortified stone walls rising directly out of shimmering Adriatic waters.',
    imageUrl: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Queenstown',
    country: 'New Zealand',
    region: 'Oceania',
    description: 'Alpine adventure capital situated beside crystalline Lake Wakatipu.',
    imageUrl: 'https://images.unsplash.com/photo-1589802829985-817e51171b92?q=85&w=1080&auto=format&fit=crop',
  },
  {
    name: 'Cappadocia',
    country: 'Turkey',
    region: 'Middle East',
    description: 'Fairy chimney rock spires and sunrise hot air balloon flights over volcanic valleys.',
    imageUrl: 'https://images.unsplash.com/photo-1609137144822-261556948512?q=85&w=1080&auto=format&fit=crop',
  },
];
