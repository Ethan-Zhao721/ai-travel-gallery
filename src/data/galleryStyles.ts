export type GalleryStyle = {
  id: string;
  name: string;
  description: string;
};

export const galleryStyles: GalleryStyle[] = [
  {
    id: 'organic',
    name: 'Journal Float',
    description: 'Floats at varied sizes and angles, like a travel diary page',
  },
  {
    id: 'stack',
    name: 'Film Stack',
    description: 'Stacked like physical prints — click any stack to open a slideshow',
  },
  {
    id: 'scatter',
    name: 'Mood Board',
    description: 'Photos scattered freely on white — hover any photo to enlarge it',
  },
  // {
  //   id: 'drift',
  //   name: 'Slow Drift',
  //   description: 'Photos flow in two continuous streams on white — hover to pause and enlarge',
  // },
];

export const defaultStyleId = 'organic';
