export interface SearchMusicContextResult {
  context: string;
  citations: string[];
}

interface AzureSearchDocument {
  id?: string;
  content?: string;
  category?: string;
  source?: string;
}

interface AzureSearchResponse {
  value?: AzureSearchDocument[];
}

function getMockMusicContext(prompt: string): SearchMusicContextResult {
  return {
    context:
      `Prompt: ${prompt}. Search fallback context: use mood-aware music theory, genre-specific BPM ranges, ` +
      "and melody contours that vary by cinematic, energetic, calm, uplifting, dark, and acoustic intent.",
    citations: [
      "Fallback music context: genre and mood mapping",
      "Fallback music context: melody generation theory",
      "Fallback music context: arrangement guidance",
    ],
  };
}

function buildSearchUrl(endpoint: string, indexName: string, prompt: string) {
  const baseUrl = endpoint.replace(/\/$/, "");
  const searchParams = new URLSearchParams({
    "api-version": "2024-05-01-preview",
    search: prompt,
    "$top": "3",
  });

  return `${baseUrl}/indexes/${encodeURIComponent(indexName)}/docs?${searchParams.toString()}`;
}

export async function searchMusicContext(prompt: string): Promise<SearchMusicContextResult> {
  const endpoint = process.env.AZURE_SEARCH_ENDPOINT;
  const apiKey = process.env.AZURE_SEARCH_KEY;
  const indexName = process.env.AZURE_SEARCH_INDEX;

  if (!endpoint || !apiKey || !indexName) {
    return getMockMusicContext(prompt);
  }

  try {
    const response = await fetch(buildSearchUrl(endpoint, indexName, prompt), {
      method: "GET",
      headers: {
        "api-key": apiKey,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const responseText = await response.text();
      console.error("Azure AI Search request failed", {
        status: response.status,
        responseText,
      });

      return getMockMusicContext(prompt);
    }

    const data = (await response.json()) as AzureSearchResponse;
    const documents = data.value?.filter((document) => document.content) ?? [];

    if (documents.length === 0) {
      return getMockMusicContext(prompt);
    }

    return {
      context: documents
        .map((document) => {
          const category = document.category ? `[${document.category}] ` : "";
          return `${category}${document.content}`;
        })
        .join("\n\n"),
      citations: documents.map((document, index) => document.source || document.id || `Azure AI Search result ${index + 1}`),
    };
  } catch (error) {
    console.error("Azure AI Search lookup failed", error);
    return getMockMusicContext(prompt);
  }
}
