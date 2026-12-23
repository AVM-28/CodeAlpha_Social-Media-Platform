const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Post = require('./models/Post');

async function seedDatabase() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  const passwordHash = await bcrypt.hash('folio1234', 10);

  await User.insertMany([
    {
      name: 'Clara Vance',
      handle: '@claravance',
      email: 'clara@folio.social',
      passwordHash,
      avatar: '../assets/images/avatar-clara.jpg',
      cover: '../assets/images/cover-plaster.svg',
      bio: 'Bookbinder, essay reader, and weekend filmgoer in Portland. Collecting quiet corners and good sentences.',
      location: 'Portland, OR',
      joined: 'Joined March 2024',
      followersCount: 1284,
      followingCount: 418,
      following: ['@marcusk']
    },
    {
      name: 'Sana Patel',
      handle: '@sanapatel',
      email: 'sana@folio.social',
      passwordHash,
      avatar: '../assets/images/avatar-sana.svg',
      bio: 'Editorial designer & weekend book club host.',
      location: 'Seattle, WA',
      joined: 'Joined January 2024',
      followersCount: 942,
      followingCount: 215,
      following: ['@claravance']
    },
    {
      name: 'Marcus Klein',
      handle: '@marcusk',
      email: 'marcus@folio.social',
      passwordHash,
      avatar: '../assets/images/avatar-marcus.svg',
      bio: '35mm projectionist & analog cinema archivist.',
      location: 'Portland, OR',
      joined: 'Joined February 2024',
      followersCount: 1120,
      followingCount: 304,
      following: ['@claravance']
    },
    {
      name: 'Julian Mercer',
      handle: '@julianmercer',
      email: 'julian@folio.social',
      passwordHash,
      avatar: '../assets/images/avatar-julian.jpg',
      bio: 'Neighborhood bookseller. Translated fiction & essays.',
      location: 'Brooklyn, NY',
      joined: 'Joined November 2023',
      followersCount: 1840,
      followingCount: 192,
      following: []
    }
  ]);

  const now = Date.now();
  await Post.insertMany([
    {
      authorHandle: '@sanapatel',
      authorName: 'Sana Patel',
      authorAvatar: '../assets/images/avatar-sana.svg',
      timeLabel: '2h',
      body: 'Morning light on the reading table before the city wakes up. Halfway through Calvino’s #WeekendReading pick and making notes in the margins.',
      image: '../assets/images/post-reading.svg',
      imageAlt: 'Open paperback book, ceramic espresso cup, and brass pen on a sunlit wooden desk',
      imageClass: 'h-72',
      likesCount: 142,
      likedBy: [],
      repostsCount: 9,
      repostedBy: [],
      bookmarkedBy: [],
      comments: [
        {
          authorHandle: '@julianmercer',
          authorName: 'Julian Mercer',
          authorAvatar: '../assets/images/avatar-julian.jpg',
          timeLabel: '1h',
          text: 'If on a winter’s night a traveler? Such a great edition for margin notes.'
        }
      ],
      createdAt: new Date(now - 2 * 3600 * 1000)
    },
    {
      authorHandle: '@marcusk',
      authorName: 'Marcus Klein',
      authorAvatar: '../assets/images/avatar-marcus.svg',
      timeLabel: '4h',
      body: 'Caught a late 35mm screening at the Hollywood Theatre tonight. Robby Müller’s neon and dusk framing in Paris, Texas is still unmatched. #AnalogFilm',
      image: '../assets/images/post-cinema.svg',
      imageAlt: 'Independent cinema marquee glowing at dusk',
      imageClass: 'h-64',
      likesCount: 85,
      likedBy: ['@claravance'],
      repostsCount: 6,
      repostedBy: [],
      bookmarkedBy: [],
      comments: [
        {
          authorHandle: '@claravance',
          authorName: 'Clara Vance',
          authorAvatar: '../assets/images/avatar-clara.jpg',
          timeLabel: '3h',
          text: 'The opening desert sequence on 35mm is unforgettable.'
        }
      ],
      createdAt: new Date(now - 4 * 3600 * 1000)
    },
    {
      authorHandle: '@julianmercer',
      authorName: 'Julian Mercer',
      authorAvatar: '../assets/images/avatar-julian.jpg',
      timeLabel: '6h',
      body: 'Best part of running a neighborhood bookshop is watching two strangers strike up a twenty-minute conversation over the translated fiction table.',
      image: '',
      imageAlt: '',
      imageClass: '',
      likesCount: 214,
      likedBy: [],
      repostsCount: 19,
      repostedBy: [],
      bookmarkedBy: [],
      comments: [],
      createdAt: new Date(now - 6 * 3600 * 1000)
    },
    {
      authorHandle: '@sanapatel',
      authorName: 'Sana Patel',
      authorAvatar: '../assets/images/avatar-sana.svg',
      timeLabel: '1d',
      body: 'Unloaded the Saturday glaze firing—warm speckled stoneware and raw terracotta bowls ready for the shelf. #Ceramics',
      image: '../assets/images/post-ceramics.svg',
      imageAlt: 'Handmade terracotta and stoneware ceramic bowls on a wooden shelf',
      imageClass: 'h-64',
      likesCount: 96,
      likedBy: [],
      repostsCount: 4,
      repostedBy: [],
      bookmarkedBy: [],
      comments: [],
      searchOnly: true,
      createdAt: new Date(now - 24 * 3600 * 1000)
    },
    {
      authorHandle: '@claravance',
      authorName: 'Clara Vance',
      authorAvatar: '../assets/images/avatar-clara.jpg',
      timeLabel: '1d',
      body: 'Finished stitching a linen-bound travel journal for next week’s train trip up the coast. Nothing beats fresh thread and heavy cotton paper.',
      image: '',
      imageAlt: '',
      imageClass: '',
      likesCount: 64,
      likedBy: [],
      repostsCount: 3,
      repostedBy: [],
      bookmarkedBy: [],
      comments: [],
      profileSeed: true,
      createdAt: new Date(now - 25 * 3600 * 1000)
    }
  ]);

  console.log('Seeded initial Folio users and posts.');
}

module.exports = seedDatabase;
