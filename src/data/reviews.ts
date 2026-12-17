export interface GoogleReviewItem {
  id: string;
  author: string;
  avatarUrl: string;
  rating: number;
  relativeDate: string;
  text: string;
  reviewUrl: string;
}

export const GOOGLE_REVIEWS_PROFILE = {
  businessName: 'ReThink BioClean®',
  rating: 4.5,
  totalReviews: 57,
  placeUrl:
    'https://www.google.com/maps/place/ReThink+BioClean%C2%AE/@50.4724449,-104.5721904,17z/data=!3m1!4b1!4m6!3m5!1s0x531c1f8a8e47e0bb:0x7b09ac687dcabccb!8m2!3d50.4724449!4d-104.5721904!16s%2Fg%2F11mv637wxw?entry=ttu',
};

export const GOOGLE_REVIEWS: GoogleReviewItem[] = [
  {
    id: 'sig-fishroll',
    author: 'Signature fishroll',
    avatarUrl:
      'https://lh3.googleusercontent.com/a/ACg8ocJVJhHl92dUxYOLK9w4tvxnE2fsjcWiPvnzonepUcSHQPGGUw=s120-c-rp-mo-br100',
    rating: 5,
    relativeDate: '5 months ago',
    text: 'It was an exceptionally, excellent customer service dealing with Rethink Bioclean.. I ordered three door freezers and he was always ready to pick up his phone anytime to make sure my freezer arrived safely and when it arrived.. he was there to installed. Thank you so much Rethink Bioclean.',
    reviewUrl:
      'https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1sCi9DQUlRQUNvZENodHljRjlvT2psVVlVNHhRM014TjJzdGEwWnpablp2V0UwM1FVRRAB!2m1!1s0x0:0x7b09ac687dcabccb!3m1!1s2@1:CAIQACodChtycF9oOjlUYU4xQ3MxN2sta0ZzZnZvWE03QUE%7C%7C?hl=en',
  },
  {
    id: 'natalie-haslund',
    author: 'Natalie Haslund',
    avatarUrl:
      'https://lh3.googleusercontent.com/a-/ALV-UjUPvQWRIBQcbjY9d3fq6_8kQafqy4nAvEELUJy86EKbAU78JEdM=s120-c-rp-mo-br100',
    rating: 5,
    relativeDate: '5 months ago',
    text: "As the CFO of Freebird in Lumsden, I can't say enough good things about Rethink Bioclean. Their team is reliable, professional, and always delivers on time. In the restaurant business, equipment issues can happen at the worst possible times, and whenever we're in a pinch, Bioclean is quick to respond and help get us back up and running. Their customer service is exceptional, and they consistently go above and beyond to support their clients. When something goes wrong, Bioclean is JP's first call—and for good reason. We know we can count on them to provide fast, dependable service when we need it most. Thank you for always being there for us! — Natalie, Freebird Restaurant, Lumsden, SK",
    reviewUrl:
      'https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1sCi9DQUlRQUNvZENodHljRjlvT2pCYWNVeGhXbTAzVEZScVZsQkthbGR2VjNaSlEyYxAB!2m1!1s0x0:0x7b09ac687dcabccb!3m1!1s2@1:CAIQACodChtycF9oOjBacUxhWm03TFRqVlBKaldvV3ZJQ2c%7C%7C?hl=en',
  },
  {
    id: 'kinni-cakery',
    author: 'Kinni Cakery',
    avatarUrl:
      'https://lh3.googleusercontent.com/a-/ALV-UjX99nC_KXiEpHjIRxSNw8vs4aKCkoDCY_ppLjLqZFFzMCbbbjBl=s120-c-rp-mo-ba12-br100',
    rating: 5,
    relativeDate: 'a year ago',
    text: 'Rethink Bioclean in Regina did an amazing job for us! They installed a commercial dishwasher in our kitchen, and it has been working perfectly since day one. The whole process was quick and smooth — we received a quote and had the installation completed within just a few days. Excellent service, professional team, and super reliable. Highly recommend!',
    reviewUrl:
      'https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1sCi9DQUlRQUNvZENodHljRjlvT21OYWRVWTNXalZuYUdoUlIzbE5UblZKZFhkVFRGRRAB!2m1!1s0x0:0x7b09ac687dcabccb!3m1!1s2@1:CAIQACodChtycF9oOmNadUY3WjVnaGhRR3lNTnVJdXdTTFE%7C%7C?hl=en',
  },
  {
    id: 'aaron-friesen',
    author: 'Aaron Friesen',
    avatarUrl:
      'https://lh3.googleusercontent.com/a-/ALV-UjU9fIEOxSkWchXbp4HbR6TjUtd7amAllyWttsVsbDMfrQ3G8H4d=s120-c-rp-mo-br100',
    rating: 5,
    relativeDate: '7 months ago',
    text: 'If you’re looking for an amazing local business to buy your commercial cleaning supplies from, look no further. These guys know what they’re doing! They have amazing customer service and give back to the community! Highly recommended!',
    reviewUrl:
      'https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1sCi9DQUlRQUNvZENodHljRjlvT2tKMGRrcExTbmhUYXpCaFQzWmhaRmxxYjBaQlpIYxAB!2m1!1s0x0:0x7b09ac687dcabccb!3m1!1s2@1:CAIQACodChtycF9oOkJ0dkpLSnhTazBhT3ZhZFlqb0ZBZHc%7C%7C?hl=en',
  },
];
