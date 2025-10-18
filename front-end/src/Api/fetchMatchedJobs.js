let baseUrl = 'https://68f39723fd14a9fcc4293bab.mockapi.io/jobs';

export async function fetchMatchedJobs() {
  try {
    const response = await fetch(baseUrl);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return [];
  }
}

export default fetchMatchedJobs;