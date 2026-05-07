const commons = (fileName: string, width = 1400) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=${width}`;

export const CONTEXT_IMAGES = {
  hero: commons('Rumtek Monastery, Sikkim.jpg', 1800),
  genericMonastery: commons('Rumtek Monastery , Dharma Chakra Center, Rumtek, Sikkim.jpg'),
  genericArchive: commons('Pemayangtse Monastery Art Work.jpg', 1000),
  genericEvent: commons('Cham Dance.jpg', 1200),
  monasteries: {
    rumtek: [
      commons('Rumtek Monastery , Dharma Chakra Center, Rumtek, Sikkim.jpg'),
      commons('Rumtek Monastery 02.jpg'),
      commons('Rumtek Monastery , Dharma Chakra Center, Rumtek, Sikkim.jpg'),
    ],
    pemayangtse: [
      commons('Pemayangtse Monastery, Pelling, West Sikkim 13.jpg'),
      commons('Pemayangtse Monastery, Pelling, West Sikkim 13.jpg'),
      commons('Pemayangtse Monastery Art Work.jpg', 1000),
    ],
    tashiding: [
      commons('Tashiding Monastery.jpg'),
      commons('Tashiding Monastery.jpg'),
    ],
    enchey: [
      commons('Enchey monastery.jpg'),
      commons('Enchey Monastery in Gangtok district, East Sikkim 17.jpg'),
    ],
    ralang: [
      commons('Ralang monastery sikkim.jpg'),
      commons('Ralang Monastery, Sikkim, India.jpg'),
    ],
    yumthang: [
      commons('Yumthang Valley sikkim.jpg'),
      commons('Yumthang Valley, Sikkim.jpg'),
    ],
    dubdi: [
      commons('Dubdi monastery.jpg'),
      commons('The dubdi monastery.jpg'),
    ],
    phodong: [
      commons('Phodong monastery - north sikkim.jpg'),
      commons('Phodong "Karma Thubten Tashi ChoKhorling" Monastery at Phodong town, North Sikkim, India 20.jpg'),
    ],
    labrang: [
      commons('Labrang Monastery.jpg'),
      commons('Labrang "Palden Phuntshog Phodrang" Monastery, Tumlong village, North Sikkim, India 19.jpg'),
    ],
    sangachoeling: [
      commons('Full view of Sanga-Choeling Monastery.jpg'),
      commons('Sanga Choeling Monastery, Pelling, West Sikkim 14.jpg'),
    ],
    phensang: [
      commons('Phensang Monastery, Sikkim India.jpg'),
      commons('Phensong Monastery.jpg'),
    ],
    lachen: [
      commons('Lachen Monastery Gompa.jpg'),
      commons('Lachen Monastery in Lachen village, North Sikkim, India 04.jpg'),
    ],
  },
  events: {
    festival: commons('Cham Dance.jpg', 1200),
    ceremony: commons('Tashiding Monastery, West Sikkim 01.jpg', 1200),
    tour: commons('Pemayangtse Monastery, Pelling, West Sikkim 13.jpg', 1200),
    workshop: commons('Enchey monastery.jpg', 1200),
    other: commons('Rumtek Monastery, Sikkim.jpg', 1200),
  },
  archives: {
    image: commons('Pemayangtse Monastery Art Work.jpg', 1000),
    manuscript: commons('Pemayangtse Monastery Window.jpg', 1000),
    mural: commons('Pemayangtse Monastery Art Work.jpg', 1000),
  },
};

const keyForName = (name = '') => {
  const normalized = name.toLowerCase();
  return Object.keys(CONTEXT_IMAGES.monasteries).find((key) => normalized.includes(key));
};

export function getMonasteryImages(name = '', fallbackImages: string[] = []) {
  const key = keyForName(name);
  if (key) return CONTEXT_IMAGES.monasteries[key as keyof typeof CONTEXT_IMAGES.monasteries];

  const usableImages = fallbackImages.filter(Boolean);
  return usableImages.length ? usableImages : [CONTEXT_IMAGES.genericMonastery];
}

export function getMonasteryImage(name = '', fallbackImages: string[] = []) {
  return getMonasteryImages(name, fallbackImages)[0];
}

export function getEventImage(category = '', title = '', monasteryName = '', fallback = '') {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('cham') || lowerTitle.includes('losar')) return CONTEXT_IMAGES.events.festival;
  if (lowerTitle.includes('bumchu')) return getMonasteryImage('Tashiding Monastery');
  if (lowerTitle.includes('meditation')) return CONTEXT_IMAGES.events.workshop;

  const categoryKey = category.toLowerCase() as keyof typeof CONTEXT_IMAGES.events;
  return CONTEXT_IMAGES.events[categoryKey] || getMonasteryImage(monasteryName, fallback ? [fallback] : []);
}

export function getArchiveImage(type = '', title = '', monasteryName = '', fallback = '') {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes('thangka') || lowerTitle.includes('mural') || lowerTitle.includes('painting')) {
    return CONTEXT_IMAGES.archives.mural;
  }
  if (lowerTitle.includes('manuscript') || type === 'manuscript') {
    return CONTEXT_IMAGES.archives.manuscript;
  }
  if (type === 'image' || type === 'mural') {
    return CONTEXT_IMAGES.archives[type as 'image' | 'mural'];
  }
  return fallback || getMonasteryImage(monasteryName);
}
