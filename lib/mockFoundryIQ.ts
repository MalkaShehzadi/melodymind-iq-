export interface IQContext {
  context: string;
  citations: Array<string>;
}

export function getFoundryIQContext(prompt: string, documentText?: string): IQContext {
  const baseContext = `Prompt: ${prompt}`;
  const documentSummary = documentText
    ? `Document text detected. Key themes: ${documentText.slice(0, 140).replace(/\s+/g, " ")}...`
    : "No document text provided.";

  return {
    context: `${baseContext} ${documentSummary}`,
    citations: [
      "Foundry IQ: semantic content synthesis",
      "Foundry IQ: context-driven arrangement",
      "Foundry IQ: composer intent alignment",
    ],
  };
}
