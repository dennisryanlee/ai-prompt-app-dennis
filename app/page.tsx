"use client";

import { useEffect, useState, FormEvent } from "react";

type HistoryItem = {
  id: number;
  prompt: string;
  response: string;
};

export default function HomePage() {
  const [prompt, setPrompt] = useState<string>("");
  const [responseText, setResponseText] = useState<string>("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const saved = localStorage.getItem("ai-history");
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("ai-history", JSON.stringify(history));
  }, [history]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    setLoading(true);
    setError("");
    setResponseText("");

    try {
      const res = await fetch("/api/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setResponseText(data.text);

      const newItem: HistoryItem = {
        id: Date.now(),
        prompt,
        response: data.text,
      };

      setHistory((prev) => [newItem, ...prev]);
      setPrompt("");
    } catch (err: any) {
      setError(err.message || "Failed to fetch AI response.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setPrompt("");
    setResponseText("");
    setError("");
    setHistory([]);
    localStorage.removeItem("ai-history");
  }

  return (
    <main className="container">
      <div className="card">
        <h1>AI Prompt App</h1>
        <p className="subtitle">
          Enter a prompt and get an AI-generated response.
        </p>

        <form onSubmit={handleSubmit} className="form">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Type your prompt here..."
            rows={6}
            className="textarea"
          />

          <div className="actions">
            <button type="submit" disabled={loading} className="primaryBtn">
              {loading ? "Generating..." : "Submit"}
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="secondaryBtn"
            >
              Clear
            </button>
          </div>
        </form>

        {error && <div className="error">{error}</div>}

        {responseText && (
          <section className="responseBox">
            <h2>Response</h2>
            <p>{responseText}</p>
          </section>
        )}

        {history.length > 0 && (
          <section className="history">
            <h2>History</h2>
            {history.map((item) => (
              <div key={item.id} className="historyItem">
                <p><strong>Prompt:</strong> {item.prompt}</p>
                <p><strong>Response:</strong> {item.response}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}