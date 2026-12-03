import { expect, test } from 'vitest';

import { fieldsFromAcf, parseAcfFields } from './cms';

test('parses the SQL custom-field string, including the photo id', () => {
  expect(parseAcfFields('cuisine:Italian,difficulty:Easy,photo:52,prep_time:20 minutes,servings:4')).toEqual({
    cuisine: 'Italian',
    difficulty: 'Easy',
    photo: '52',
    prep_time: '20 minutes',
    servings: '4',
  });
});

test('reads four text fields and an image field from the REST payload', () => {
  const parsed = fieldsFromAcf({
    cuisine: 'Italian',
    cuisine_source: { label: 'Cuisine', type: 'text' },
    prep_time: '20 minutes',
    prep_time_source: { label: 'Prep Time', type: 'text' },
    servings: '4',
    servings_source: { label: 'Servings', type: 'text' },
    difficulty: 'Easy',
    difficulty_source: { label: 'Difficulty', type: 'text' },
    photo: {
      id: 52,
      type: 'image',
      url: 'https://dev-cs-5513-week-11.pantheonsite.io/wp-content/uploads/2026/12/pasta.jpg',
    },
    photo_source: { label: 'Photo', type: 'image' },
  });

  expect(parsed.fields.map((field) => field.label)).toEqual([
    'Cuisine',
    'Prep Time',
    'Servings',
    'Difficulty',
    'Photo',
  ]);
  expect(parsed.imageUrl).toBe('https://dev-cs-5513-week-11.pantheonsite.io/wp-content/uploads/2026/12/pasta.jpg');
  expect(parsed.fields.filter((field) => !field.imageUrl)).toHaveLength(4);
});
