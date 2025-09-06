import * as Linking from 'expo-linking';
import { openAuthSessionAsync } from "expo-web-browser";
import { Account, Avatars, Client, Databases, OAuthProvider, Query } from 'react-native-appwrite';

export const config = {
    platform: 'com.rdevs.hkoach',
    endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
    projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
    databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID,
    galleriesCollectionId: process.env.EXPO_PUBLIC_APPWRITE_GALERIES_COLLECTION_ID,
    reviewsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_REVIEWS_COLLECTION_ID,
    coachesCollectionId: process.env.EXPO_PUBLIC_APPWRITE_COACHES_COLLECTION_ID,
}

export const client = new Client();

client
    .setEndpoint(config.endpoint!)
    .setProject(config.projectId!)
    .setPlatform(config.platform)

export const avatar = new Avatars(client);
export const account = new Account(client);
export const databases = new Databases(client);

export async function login() {
    try {
        const redirectURI = Linking.createURL('/');

        const response = await account.createOAuth2Token(OAuthProvider.Google, redirectURI);

        if (!response) throw new Error('Failed to login');

        const browserResult = await openAuthSessionAsync(
            response.toString(),
            redirectURI
        );

        if (browserResult.type !== 'success') throw new Error('Failed to login'); 

        const url = new URL(browserResult.url);

        const secret = url.searchParams.get('secret')?.toString();
        const userId = url.searchParams.get('userId')?.toString();

        if (!secret || !userId) throw new Error('Failed to login');

        const session = await account.createSession(userId, secret);

        if (!session) throw new Error('Failed to create a session');

        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

export async function logout() {
    try {
        await account.deleteSession('current');
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

// export async function getCurrentUser() {
//     try {
//         const response = await account.get();

//         if (response.$id) {
//             const userAvatar = avatar.getInitials(response.name);
//             return {
//                 ...response,
//                 avatar: userAvatar.toString(),
//             }
//         }

        
//     } catch (error) {
//         console.error(error);
//         return null;
//     }
// }

export async function getCurrentUser() {
    try {
        const response = await account.get();
        console.log("Full user response:", JSON.stringify(response, null, 2));

        if (response.$id) {
            let avatarUrl = null;
            
            // Check if Google provided profile picture
            if (response.prefs?.picture || response.prefs?.avatar_url) {
                avatarUrl = response.prefs.picture || response.prefs.avatar_url;
                console.log("Using Google profile picture:", avatarUrl);
            } else {
                // Use external avatar service as reliable fallback
                avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(response.name)}&background=0D8ABC&color=fff&size=176&bold=true`;
                console.log("Using generated avatar:", avatarUrl);
            }

            return {
                ...response,
                avatar: avatarUrl,
            }
        }
        
        return null;
    } catch (error) {
        console.error(error);
        return null;
    }
}

export async function getLatestProperties() {
  try {
    const result = await databases.listDocuments(
      config.databaseId!,
      config.coachesCollectionId!,
      [Query.orderAsc("$createdAt"), Query.limit(5)]
    );

    return result.documents;
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getProperties({
  filter,
  query,
  limit,
}: {
  filter: string;
  query: string;
  limit?: number;
}) {
  try {
    const buildQuery = [Query.orderDesc("$createdAt")];

    if (filter && filter !== "All")
      buildQuery.push(Query.equal("type", filter));

    if (query)
      buildQuery.push(
        Query.or([
          Query.search("name", query),
          Query.search("address", query),
          Query.search("type", query),
        ])
      );

    if (limit) buildQuery.push(Query.limit(limit));

    const result = await databases.listDocuments(
      config.databaseId!,
      config.coachesCollectionId!,
      buildQuery
    );

    return result.documents;
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function getPropertyById({ id }: { id: string }) {
  try {
    const result = await databases.getDocument(
      config.databaseId!,
      config.coachesCollectionId!,
      id
    );
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}