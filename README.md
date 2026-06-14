# MelodyMind IQ

MelodyMind IQ is a dark-themed AI music composer built for hackathon submission. It turns prompts and uploaded context into mock music data, then plays it back with a Tone.js synth and waveform visualization.

## Demo

[Watch the demo video](https://example.com/demo)

## Features

- Prompt-driven music generation UI
- Text file upload for contextual IQ input
- Real-time mock music generation based on prompt and IQ context
- Tone.js synth playback with play/pause/stop controls
- Canvas waveform visualization from a live audio analyser
- Foundry IQ-inspired context and citation display
- Premium dark glassmorphism UI with Tailwind CSS

## Microsoft IQ Integration

MelodyMind IQ simulates Microsoft Foundry IQ integration by generating smart context from the prompt and uploaded text. This mock context feeds the music generator and powers the right sidebar citation display.

## Azure Services Used

- Azure OpenAI `gpt-4.1-mini`
- Azure AI Search
- Microsoft Entra ID

## Built With

- Next.js
- React
- TypeScript
- Tailwind CSS
- Tone.js
- Lucide React
- GitHub Copilot

## Run Locally

1. Clone the repository:

```bash
git clone https://github.com/MalkaShehzadi/melodymind-iq-.git
cd melodymind-iq-
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file with any required environment variables, for example:

```env
NEXT_PUBLIC_AZURE_OPENAI_ENDPOINT=your_azure_openai_endpoint
NEXT_PUBLIC_AZURE_OPENAI_KEY=your_azure_openai_key
NEXT_PUBLIC_AZURE_SEARCH_ENDPOINT=your_azure_search_endpoint
NEXT_PUBLIC_AZURE_SEARCH_KEY=your_azure_search_key
NEXT_PUBLIC_MSAL_CLIENT_ID=your_microsoft_app_client_id
NEXT_PUBLIC_MSAL_TENANT_ID=your_microsoft_tenant_id
```

4. Run the app:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Notes

This project is a hackathon prototype, and the music generation is currently powered by mock data and contextual heuristics. The architecture is designed to support future Azure AI and Foundry IQ integration.
