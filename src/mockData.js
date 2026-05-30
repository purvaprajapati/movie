export const MOCK_GENRES = [
  { id: 28, name: "Action" },
  { id: 878, name: "Sci-Fi" },
  { id: 18, name: "Drama" },
  { id: 35, name: "Comedy" },
  { id: 27, name: "Horror" },
  { id: 10749, name: "Romance" }
];

export const MOCK_MOVIES = [
  {
    id: 693134,
    title: "Dune: Part Two",
    tagline: "Long live the fighters.",
    overview: "Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, Paul endeavors to prevent a terrible future only he can foresee.",
    poster_path: "/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    backdrop_path: "/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
    vote_average: 8.3,
    release_date: "2024-02-27",
    runtime: 166,
    genres: ["Sci-Fi", "Action", "Drama"],
    genre_ids: [878, 28, 18],
    cast: [
      { name: "Timothée Chalamet", character: "Paul Atreides", profile_path: "/BE765d7764.jpg" },
      { name: "Zendaya", character: "Chani", profile_path: "/6642n38318.jpg" },
      { name: "Rebecca Ferguson", character: "Lady Jessica", profile_path: "/38234.jpg" },
      { name: "Austin Butler", character: "Feyd-Rautha Harkonnen", profile_path: "/23432.jpg" }
    ],
    reviews: [
      {
        id: "d1",
        author: "Sarah Jenkins",
        rating: 9,
        content: "An absolute masterclass in cinematic scale. Denis Villeneuve does justice to Frank Herbert's epic source material. The sound design and cinematography are breathtaking.",
        created_at: "2024-03-01T12:00:00Z"
      },
      {
        id: "d2",
        author: "Marcus Aurelius",
        rating: 10,
        content: "The best science fiction film of the decade. Timothée Chalamet gives a career-defining performance as the tragic Paul Atreides. Every frame is a painting.",
        created_at: "2024-03-02T15:30:00Z"
      }
    ]
  },
  {
    id: 872585,
    title: "Oppenheimer",
    tagline: "The world forever changes.",
    overview: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II, showing his genius, his drive, and his eventual struggles with the moral consequences of his scientific breakthrough that ushered in the atomic age.",
    poster_path: "/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    backdrop_path: "/neeNHeXjMF5fXoCJRsOmkNGC7q.jpg",
    vote_average: 8.1,
    release_date: "2023-07-19",
    runtime: 180,
    genres: ["Drama"],
    genre_ids: [18],
    cast: [
      { name: "Cillian Murphy", character: "J. Robert Oppenheimer", profile_path: "/ Murphy.jpg" },
      { name: "Emily Blunt", character: "Kitty Oppenheimer", profile_path: "/Blunt.jpg" },
      { name: "Matt Damon", character: "Leslie Groves", profile_path: "/Damon.jpg" },
      { name: "Robert Downey Jr.", character: "Lewis Strauss", profile_path: "/Downey.jpg" }
    ],
    reviews: [
      {
        id: "op1",
        author: "Christopher K.",
        rating: 9,
        content: "Cillian Murphy is absolutely hypnotic. Nolan builds tension out of boardrooms, chalkboards, and bureaucratic hearings as effectively as any high-octane action sequence. Exceptional editing.",
        created_at: "2023-07-21T08:15:00Z"
      },
      {
        id: "op2",
        author: "Elena Rostova",
        rating: 8,
        content: "A powerful historical epic that does not shy away from the complex legacy of its subject. The Trinity test sequence is one of the most intense things I have ever experienced in a cinema.",
        created_at: "2023-07-23T19:40:00Z"
      }
    ]
  },
  {
    id: 157336,
    title: "Interstellar",
    tagline: "Mankind was born on Earth. It was never meant to die here.",
    overview: "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.",
    poster_path: "/yQvGrMoipbRoddT0ZR8tPoR7NfX.jpg",
    backdrop_path: "/2ssWTSVklAEc98frZUQhgtGHx7s.jpg",
    vote_average: 8.4,
    release_date: "2014-11-05",
    runtime: 169,
    genres: ["Sci-Fi", "Drama"],
    genre_ids: [878, 18],
    cast: [
      { name: "Matthew McConaughey", character: "Cooper", profile_path: "/McConaughey.jpg" },
      { name: "Anne Hathaway", character: "Brand", profile_path: "/Hathaway.jpg" },
      { name: "Jessica Chastain", character: "Murph", profile_path: "/Chastain.jpg" },
      { name: "Michael Caine", character: "Professor Brand", profile_path: "/Caine.jpg" }
    ],
    reviews: [
      {
        id: "int1",
        author: "Dave Bowman",
        rating: 10,
        content: "Hans Zimmer's pipe organ score combined with the visual rendering of the black hole Gargantua creates a cinematic masterpiece that moves the heart and stimulates the mind. Love transcends dimensions.",
        created_at: "2014-11-10T10:00:00Z"
      }
    ]
  },
  {
    id: 155,
    title: "The Dark Knight",
    tagline: "Why So Serious?",
    overview: "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets. The partnership proves to be effective, but they soon find themselves prey to a reign of chaos unleashed by a rising criminal mastermind known to the terrified citizens of Gotham as the Joker.",
    poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    backdrop_path: "/cfT29Im5VDvjE0RpyKOSdCKZal7.jpg",
    vote_average: 8.5,
    release_date: "2008-07-16",
    runtime: 152,
    genres: ["Action", "Drama"],
    genre_ids: [28, 18],
    cast: [
      { name: "Christian Bale", character: "Bruce Wayne / Batman", profile_path: "/Bale.jpg" },
      { name: "Heath Ledger", character: "Joker", profile_path: "/Ledger.jpg" },
      { name: "Gary Oldman", character: "Jim Gordon", profile_path: "/Oldman.jpg" },
      { name: "Aaron Eckhart", character: "Harvey Dent", profile_path: "/Eckhart.jpg" }
    ],
    reviews: [
      {
        id: "tdk1",
        author: "GothamGazette",
        rating: 10,
        content: "Heath Ledger's performance is legendary. He completely redefines what a villain can be in cinema. Beyond standard comic book movies, this is a phenomenal crime drama.",
        created_at: "2008-07-20T14:00:00Z"
      }
    ]
  },
  {
    id: 1022789,
    title: "Inside Out 2",
    tagline: "Make room for new emotions.",
    overview: "Teenager Riley's mind headquarters is undergoing a sudden demolition to make room for something entirely unexpected: new Emotions! Joy, Sadness, Anger, Fear and Disgust, who’ve long been running a successful operation by all accounts, aren’t sure how to feel when Anxiety shows up. And it looks like she’s not alone.",
    poster_path: "/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    backdrop_path: "/stKGImE57oB6Vv4W8yV2hC91h2n.jpg",
    vote_average: 7.6,
    release_date: "2024-06-12",
    runtime: 96,
    genres: ["Comedy"],
    genre_ids: [35],
    cast: [
      { name: "Amy Poehler", character: "Joy (voice)", profile_path: "/Poehler.jpg" },
      { name: "Maya Hawke", character: "Anxiety (voice)", profile_path: "/Hawke.jpg" },
      { name: "Phyllis Smith", character: "Sadness (voice)", profile_path: "/Smith.jpg" },
      { name: "Lewis Black", character: "Anger (voice)", profile_path: "/Black.jpg" }
    ],
    reviews: [
      {
        id: "io1",
        author: "FamilyFirst",
        rating: 8,
        content: "Relatable, funny, and emotionally resonant. The addition of Anxiety perfectly encapsulates what it feels like to grow up and hit the teenage years. Pixar is back at its best.",
        created_at: "2024-06-15T09:00:00Z"
      }
    ]
  },
  {
    id: 138843,
    title: "The Conjuring",
    tagline: "Based on the true case files of Ed and Lorraine Warren.",
    overview: "Paranormal investigators Ed and Lorraine Warren work to help a family terrorized by a dark presence in their farmhouse. Forced to confront a powerful entity, the Warrens find themselves caught in the most terrifying case of their lives.",
    poster_path: "/wVYREutTvI2tmxr6ujrHT704wGF.jpg",
    backdrop_path: "/ecKQlAEG95k62SMGhvX83oEqANK.jpg",
    vote_average: 7.5,
    release_date: "2013-07-18",
    runtime: 112,
    genres: ["Horror"],
    genre_ids: [27],
    cast: [
      { name: "Vera Farmiga", character: "Lorraine Warren", profile_path: "/Farmiga.jpg" },
      { name: "Patrick Wilson", character: "Ed Warren", profile_path: "/Wilson.jpg" }
    ],
    reviews: [
      {
        id: "con1",
        author: "HorrorFanatic",
        rating: 8,
        content: "James Wan is a master of suspense. The pacing, the dread, and the sheer terror of the hide-and-clap scene are top tier for modern horror cinema.",
        created_at: "2013-07-22T21:00:00Z"
      }
    ]
  },
  {
    id: 313369,
    title: "La La Land",
    tagline: "Here's to the fools who dream.",
    overview: "Mia, an aspiring actress, serves lattes to movie stars in between auditions and Sebastian, a jazz musician, scrapes by playing cocktail party gigs in dingy bars, but as success mounts they are faced with decisions that begin to fray the fragile fabric of their love affair, and the dreams they worked so hard to maintain in each other threaten to rip them apart.",
    poster_path: "/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    backdrop_path: "/nlPCdZlHtRNcF6C9hzUH4ebmV1w.jpg",
    vote_average: 7.9,
    release_date: "2016-11-29",
    runtime: 128,
    genres: ["Romance", "Drama", "Comedy"],
    genre_ids: [10749, 18, 35],
    cast: [
      { name: "Ryan Gosling", character: "Sebastian", profile_path: "/Gosling.jpg" },
      { name: "Emma Stone", character: "Mia", profile_path: "/Stone.jpg" }
    ],
    reviews: [
      {
        id: "la1",
        author: "Dreamer99",
        rating: 9,
        content: "An energetic love letter to Hollywood, old musicals, and jazz. Emma Stone and Ryan Gosling are pure magic on screen together. The ending is bittersweet perfection.",
        created_at: "2016-12-05T18:00:00Z"
      }
    ]
  }
];
