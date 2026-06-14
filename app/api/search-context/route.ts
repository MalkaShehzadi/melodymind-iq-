import { NextResponse } from "next/server";
import { searchMusicContext } from "@/lib/azureSearch";

interface SearchContextRequest {
  prompt?: string;
}

export async function POST(request: Request) {
  const { prompt = "" } = (await request.json().catch(() => ({}))) as SearchContextRequest;
  const result = await searchMusicContext(prompt);

  return NextResponse.json(result);
}
