/** Share card and search text for every page: the headline each card carries, built from the site data. */
export const share = {
  site: "African LLM Bench",
  dataset: {
    name: "African LLM Bench results",
    description: "Scores for open and closed language models in Yorùbá, Igbo, Hausa, Nigerian Pidgin and Kiswahili on knowledge, reasoning, reading, translation and writing, with a held-out question set, plus the token tax: how many more tokens each model needs for the same sentence than in English.",
    keywords: ["African languages", "LLM benchmark", "Yorùbá", "Igbo", "Hausa", "Nigerian Pidgin", "Kiswahili", "machine translation", "tokenizer", "token tax"],
  },
  domainLabel: "Open benchmark for African languages",
  text: "Text",
  tokenTax: "Token tax",
  docs: "Docs",
  privacy: "Privacy",
  cards: {
    leaderboard: { headline: "{model} leads at {score}", caption: "Average score in Yorùbá, Igbo, Hausa, Nigerian Pidgin and Kiswahili, {n} models tested." },
    languages: { headline: "The best score in {low} is {lowScore}, against {highScore} in {high}", caption: "Every model's score in each language, side by side." },
    progress: { headline: "{n} runs tracked since {date}", caption: "How each model's score moves from run to run." },
    progressOne: { headline: "Scores tracked run by run", caption: "How each model's score moves as new runs land." },
    cost: { headline: "{model} scores {score} for {cost} per 1,000 answers", caption: "Within {gap} points of the leader at the lowest price." },
    writing: { headline: "{model} writes best, at {score}", caption: "Open-ended writing scored by automatic checks, an AI judge and native speakers." },
    taxBoard: { headline: "{lang} takes {ratio}× the tokens of English", caption: "The same FLORES+ sentences counted by {n} tokenizers. More tokens means higher cost and less room in the context." },
    taxLanguages: { headline: "{model} is the fairest tokenizer for {lang}, at {ratio}×", caption: "Tokens per sentence against English, for every language and model." },
    taxCost: { headline: "{lang} can cost up to {ratio}× more than English", caption: "What the token tax adds to a bill, model by model." },
    taxExamples: { headline: "{pct}% of {model}'s {lang} tokens are a lone tone mark", caption: "Every sampled sentence split into the tokens the model actually sees." },
    taxExamplesPlain: { headline: "See the tokens each model actually sees", caption: "Every sampled sentence split into tokens, with lone tone marks marked." },
    empty: { headline: "How well AI handles African languages", caption: "Independent scores in Yorùbá, Igbo, Hausa, Nigerian Pidgin and Kiswahili." },
  },
  imageAlt: "{headline}. {site}.",
};
