const express = require('express');
const cors = require('cors');
const { fakerEN, fakerDE, fakerJA } = require('@faker-js/faker');
const seedrandom = require('seedrandom');
const { createCanvas } = require('canvas');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());

const SUPPORTED_LOCALES = [
  { code: 'en', label: 'English (US)' },
  { code: 'de', label: 'German (Germany)' },
  { code: 'ja', label: 'Japanese (Japan)' },
];

function getLocale(code) {
  return SUPPORTED_LOCALES.find(l => l.code === code) ? code : 'en';
}

function hashStringToInt(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function combineSeed(userSeed, page) {
  return `${userSeed}-${page}`;
}

function getRandomInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function generateBook({ rng, locale, index, seed }) {
  let faker;
  if (locale === 'de') {
    faker = fakerDE;
  } else if (locale === 'ja') {
    faker = fakerJA;
  } else {
    faker = fakerEN;
  }

  const numericSeed = hashStringToInt(seed);
  faker.seed(numericSeed);
  const isbn = faker.number.int({ min: 1000000000000, max: 9999999999999 }).toString();

  let title;
  switch (locale) {
    case 'de':
      title = `${faker.word.adjective()} ${faker.word.noun()}`;
      break;
    case 'ja':
      title = faker.lorem.words(getRandomInt(rng, 2, 5));
      break;
    case 'en':
    default:
      title = faker.company.catchPhrase();
      break;
  }
  title = title.charAt(0).toUpperCase() + title.slice(1);

  const authorCount = getRandomInt(rng, 1, 3);
  const authors = Array.from({ length: authorCount }, () => faker.person.fullName());
  const publisher = faker.company.name();
  return { isbn, title, authors, publisher };
}

function generateReviews({ rng, locale, avgReviews, seed }) {
  let faker;
  if (locale === 'de') {
    faker = fakerDE;
  } else if (locale === 'ja') {
    faker = fakerJA;
  } else {
    faker = fakerEN;
  }

  const numericSeed = hashStringToInt(seed);
  faker.seed(numericSeed);

  const reviews = [];
  const intPart = Math.floor(avgReviews);
  const fracPart = avgReviews - intPart;
  let count = intPart;
  if (rng() < fracPart) count += 1;
  for (let i = 0; i < count; i++) {
    let text;
    switch (locale) {
      case 'de':
        const sentenceCount = getRandomInt(rng, 2, 3);
        const sentences = [];
        for (let j = 0; j < sentenceCount; j++) {
          const sentence = `der ${faker.word.adjective()} ${faker.word.noun()} ${faker.word.verb()} die ${faker.word.adjective()} ${faker.word.noun()}.`;
          sentences.push(sentence.charAt(0).toUpperCase() + sentence.slice(1));
        }
        text = sentences.join(' ');
        break;
      case 'ja':
        text = faker.lorem.sentences(getRandomInt(rng, 2, 4));
        break;
      case 'en':
      default:
        const phraseCount = getRandomInt(rng, 2, 4);
        text = Array.from({ length: phraseCount }, () => faker.hacker.phrase()).join(' ');
        text = text.charAt(0).toUpperCase() + text.slice(1) + '.';
        break;
    }

    reviews.push({
      author: faker.person.fullName(),
      text,
    });
  }
  return reviews;
}

function generateLikes({ rng, avgLikes }) {
  const intPart = Math.floor(avgLikes);
  const fracPart = avgLikes - intPart;
  let count = intPart;
  if (rng() < fracPart) count += 1;
  return count;
}

app.get('/locales', (req, res) => {
  res.json(SUPPORTED_LOCALES);
});

app.get('/books', (req, res) => {
  try {
    const {
      locale = 'en',
      seed = '42',
      avgLikes = '3.7',
      avgReviews = '4.7',
      page = '1',
      pageSize = '20',
    } = req.query;

    const parsedPage = parseInt(page, 10);
    const pageNum = (!isNaN(parsedPage) && parsedPage > 0) ? parsedPage : 1;

    const parsedPageSize = parseInt(pageSize, 10);
    // Bound pageSize between 1 and 100 (prevent event-loop blocking DoS)
    const size = (!isNaN(parsedPageSize) && parsedPageSize > 0)
      ? Math.min(parsedPageSize, 100)
      : 20;

    const parsedAvgLikes = parseFloat(avgLikes);
    const avgLikesNum = (!isNaN(parsedAvgLikes) && parsedAvgLikes >= 0)
      ? Math.min(parsedAvgLikes, 10)
      : 0;

    const parsedAvgReviews = parseFloat(avgReviews);
    const avgReviewsNum = (!isNaN(parsedAvgReviews) && parsedAvgReviews >= 0)
      ? Math.min(parsedAvgReviews, 10)
      : 0;

    // Sanitize seed string: fallback to '42' if empty or invalid
    const sanitizedSeed = (typeof seed === 'string' && seed.trim().length > 0)
      ? seed.trim().slice(0, 50)
      : '42';

    const books = [];
    const usedLocale = getLocale(locale);

    for (let i = 0; i < size; i++) {
      const index = (pageNum - 1) * size + i + 1;
      const bookSeed = combineSeed(sanitizedSeed, `${pageNum}-${i}`);
      const bookRng = seedrandom(bookSeed);

      const book = generateBook({ rng: bookRng, locale: usedLocale, index, seed: bookSeed });
      book.index = index;
      book.likes = generateLikes({ rng: bookRng, avgLikes: avgLikesNum });
      book.reviews = generateReviews({ rng: bookRng, locale: usedLocale, avgReviews: avgReviewsNum, seed: bookSeed });
      books.push(book);
    }
    res.json({ books });
  } catch (error) {
    console.error('Error generating books:', error);
    res.status(500).json({ error: 'Failed to generate book data' });
  }
});

app.get('/cover', (req, res) => {
  try {
    const { title = '', author = '' } = req.query;
    const width = 250;
    const height = 300;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    const coverColors = [
      '#e3f2fd',
      '#e8eaf6',
      '#e0f2f1',
      '#fce4ec',
      '#f1f8e9',
    ];

    const rng = seedrandom(title);
    const colorIndex = Math.floor(rng() * coverColors.length);
    ctx.fillStyle = coverColors[colorIndex];
    ctx.fillRect(0, 0, width, height);

    ctx.font = 'bold 18px "Noto Sans CJK JP", "Meiryo", "Hiragino Kaku Gothic Pro", Arial, sans-serif';
    ctx.fillStyle = '#222';
    ctx.textAlign = 'center';
    const words = title.split(' ');
    if (words.length > 3) {
      const line1 = words.slice(0, 3).join(' ');
      const line2 = words.slice(3).join(' ');
      ctx.fillText(line1, width / 2, 70, width - 20);
      ctx.fillText(line2, width / 2, 95, width - 20);
    } else {
      ctx.fillText(title, width / 2, 80, width - 20);
    }

    ctx.font = 'italic 14px "Noto Sans CJK JP", "Meiryo", "Hiragino Kaku Gothic Pro", Arial, sans-serif';
    ctx.fillText(author, width / 2, 120, width - 20);

    ctx.strokeStyle = '#cfcfcf';
    ctx.strokeRect(0, 0, width, height);

    res.set('Content-Type', 'image/png');
    const stream = canvas.pngStream();
    stream.on('error', (err) => {
      console.error('Canvas stream error:', err);
      if (!res.headersSent) {
        res.status(500).send('Error generating cover');
      }
    });
    stream.pipe(res);
  } catch (err) {
    console.error('Cover generation error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to generate cover image' });
    }
  }
});

const path = require('path');

app.use(express.static(path.join(__dirname, 'frontend/build')));

app.use((req, res) => {
  if (!req.path.startsWith('/books') && !req.path.startsWith('/cover') && !req.path.startsWith('/locales')) {
    res.sendFile(path.join(__dirname, 'frontend/build', 'index.html'));
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Bookstore test data server running on port ${PORT}`);
});