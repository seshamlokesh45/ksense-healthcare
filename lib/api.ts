export async function fetchPatients(page = 1, limit = 10): Promise<any> {
  const apiKey = process.env.NEXT_PUBLIC_API_KEY;
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  console.log("Using API Key:", apiKey);
  console.log("Fetching:", `${baseUrl}/patients?page=${page}&limit=${limit}`);

  try {
    const res = await fetch(`${baseUrl}/patients?page=${page}&limit=${limit}`, {
      headers: {
        "x-api-key": apiKey || "",
        "Accept": "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("Error fetching patients:", err);
    return null;
  }
}
