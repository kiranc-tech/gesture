// Fallback travel imagery used when MongoDB has no package image.
// All assets are hosted by Unsplash and are covered by the Unsplash License.
export const UNSPLASH_LICENSE_URL = 'https://unsplash.com/license';

export const fallbackMedia = {
  kerala: {
    url: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85',
    sourceUrl: 'https://unsplash.com/s/photos/kerala-backwaters',
    sourceOwner: 'Unsplash contributor; photographer credit is retained by the source page',
    licence: 'Unsplash License',
    attribution: 'Photo via Unsplash; attribution appreciated',
  },
  rajasthan: {
    url: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=85',
    sourceUrl: 'https://unsplash.com/s/photos/rajasthan-india',
    sourceOwner: 'Unsplash contributor; photographer credit is retained by the source page',
    licence: 'Unsplash License',
    attribution: 'Photo via Unsplash; attribution appreciated',
  },
  kashmir: {
    url: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=85',
    sourceUrl: 'https://unsplash.com/s/photos/kashmir-india',
    sourceOwner: 'Unsplash contributor; photographer credit is retained by the source page',
    licence: 'Unsplash License',
    attribution: 'Photo via Unsplash; attribution appreciated',
  },
  goa: {
    url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85',
    sourceUrl: 'https://unsplash.com/s/photos/goa-beach',
    sourceOwner: 'Unsplash contributor; photographer credit is retained by the source page',
    licence: 'Unsplash License',
    attribution: 'Photo via Unsplash; attribution appreciated',
  },
  ladakh: {
    url: 'https://images.unsplash.com/photo-1566837497312-7be4a5e9bcbb?auto=format&fit=crop&w=1000&q=85',
    sourceUrl: 'https://unsplash.com/s/photos/ladakh-india',
    sourceOwner: 'Unsplash contributor; photographer credit is retained by the source page',
    licence: 'Unsplash License',
    attribution: 'Photo via Unsplash; attribution appreciated',
  },
  varanasi: {
    url: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=85',
    sourceUrl: 'https://unsplash.com/s/photos/varanasi-india',
    sourceOwner: 'Unsplash contributor; photographer credit is retained by the source page',
    licence: 'Unsplash License',
    attribution: 'Photo via Unsplash; attribution appreciated',
  },
};

export const fallbackMediaByRegion = {
  Kerala: fallbackMedia.kerala,
  Rajasthan: fallbackMedia.rajasthan,
  Kashmir: fallbackMedia.kashmir,
  Goa: fallbackMedia.goa,
  Ladakh: fallbackMedia.ladakh,
  'Uttar Pradesh': fallbackMedia.varanasi,
};
