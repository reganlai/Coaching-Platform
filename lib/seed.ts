import { ID } from "react-native-appwrite";
import { config, databases } from "./appwrite";
import {
    galleryImages,
    propertiesImages,
    reviewImages
} from "./data";

const COLLECTIONS = {
  REVIEWS: config.reviewsCollectionId,
  GALLERY: config.galleriesCollectionId,
  COACH: config.coachesCollectionId,
};

const coachTypes = [
  "Fitness",
  "Sports",
  "Music",
  "Arts",
  "Others",
];

// Sample coach data for more realistic seeding
const coachNames = [
  "Sarah Johnson", "Mike Thompson", "Emma Wilson", "David Rodriguez", "Lisa Chen",
  "Alex Parker", "Maria Garcia", "John Davis", "Amanda Brown", "Chris Taylor"
];

const coachDescriptions = [
  "Certified personal trainer with 5+ years experience helping clients achieve their fitness goals through personalized workout plans and nutrition guidance.",
  "Professional sports coach specializing in basketball and soccer training for youth and adults. Former college athlete with championship experience.",
  "Experienced music instructor teaching piano, guitar, and music theory. Passionate about helping students discover their musical talents.",
  "Creative arts coach with expertise in painting, drawing, and digital art. Helping artists of all levels develop their unique style.",
  "Wellness coach focusing on holistic health approaches including mindfulness, stress management, and lifestyle optimization.",
  "Dance instructor with background in ballet, contemporary, and hip-hop. Creating fun and engaging classes for all skill levels.",
  "Tennis coach with professional tournament experience. Specializing in technique improvement and mental game development.",
  "Voice and singing coach helping students improve vocal technique and performance confidence. 10+ years of experience.",
  "Yoga and meditation instructor certified in multiple styles. Focused on building strength, flexibility, and inner peace.",
  "Business and life coach helping professionals achieve career goals and personal growth through strategic planning."
];

function getRandomSubset<T>(
  array: T[],
  minItems: number,
  maxItems: number
): T[] {
  if (minItems > maxItems) {
    throw new Error("minItems cannot be greater than maxItems");
  }
  if (minItems < 0 || maxItems > array.length) {
    throw new Error(
      "minItems or maxItems are out of valid range for the array"
    );
  }

  // Generate a random size for the subset within the range [minItems, maxItems]
  const subsetSize =
    Math.floor(Math.random() * (maxItems - minItems + 1)) + minItems;

  // Create a copy of the array to avoid modifying the original
  const arrayCopy = [...array];

  // Shuffle the array copy using Fisher-Yates algorithm
  for (let i = arrayCopy.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [arrayCopy[i], arrayCopy[randomIndex]] = [
      arrayCopy[randomIndex],
      arrayCopy[i],
    ];
  }

  // Return the first `subsetSize` elements of the shuffled array
  return arrayCopy.slice(0, subsetSize);
}

async function seed() {
  try {
    // Clear existing data from all collections
    for (const key in COLLECTIONS) {
      const collectionId = COLLECTIONS[key as keyof typeof COLLECTIONS];
      const documents = await databases.listDocuments(
        config.databaseId!,
        collectionId!
      );
      for (const doc of documents.documents) {
        await databases.deleteDocument(
          config.databaseId!,
          collectionId!,
          doc.$id
        );
      }
    }

    console.log("Cleared all existing data.");

    // Seed Reviews
    const reviews = [];
    for (let i = 1; i <= 20; i++) {
      const review = await databases.createDocument(
        config.databaseId!,
        COLLECTIONS.REVIEWS!,
        ID.unique(),
        {
          name: `Reviewer ${i}`,
          avatar: reviewImages[Math.floor(Math.random() * reviewImages.length)],
          review: `This is a review by Reviewer ${i}. Great coaching experience!`,
          rating: Math.floor(Math.random() * 5) + 1, // Rating between 1 and 5
        }
      );
      reviews.push(review);
    }
    console.log(`Seeded ${reviews.length} reviews.`);

    // Seed Galleries
    const galleries = [];
    for (const image of galleryImages) {
      const gallery = await databases.createDocument(
        config.databaseId!,
        COLLECTIONS.GALLERY!,
        ID.unique(),
        { image }
      );
      galleries.push(gallery);
    }

    console.log(`Seeded ${galleries.length} galleries.`);

    // Seed Coach Services/Listings
    for (let i = 1; i <= 10; i++) {
      const assignedReviews = getRandomSubset(reviews, 3, 6); // 3 to 6 reviews
      const assignedGalleries = getRandomSubset(galleries, 2, 5); // 2 to 5 galleries

      const image = propertiesImages.length >= i
        ? propertiesImages[i - 1]
        : propertiesImages[Math.floor(Math.random() * propertiesImages.length)];

      // Generate avatar URL
      const coachName = coachNames[(i - 1) % coachNames.length];
      const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(coachName)}&background=0D8ABC&color=fff&size=176&bold=true`;

      const coachService = await databases.createDocument(
        config.databaseId!,
        COLLECTIONS.COACH!,
        ID.unique(),
        {
          name: coachName,
          type: coachTypes[Math.floor(Math.random() * coachTypes.length)],
          description: coachDescriptions[(i - 1) % coachDescriptions.length],
          price: Math.floor(Math.random() * 200) + 50, // Price between $50-$250
          experience: Math.floor(Math.random() * 8) + 2, // Experience between 2-10 years
          rating: Math.round((Math.random() * 2 + 3) * 10) / 10, // Rating between 3.0-5.0 with 1 decimal
          image: image,
          phonenumber: 1000000000 + Math.floor(Math.random() * 1000000000), // Random phone number
          avatar: avatarUrl,
          gallery: assignedGalleries.map((gallery) => gallery.$id),
          reviews: assignedReviews.map((review) => review.$id),
        }
      );

      console.log(`Seeded coach service: ${coachService.name} (${coachService.type})`);
    }

    console.log("Data seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding data:", error);
  }
}

export default seed;