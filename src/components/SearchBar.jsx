import { useState, useRef, useEffect } from "react";

export default function SearchBar({ onSearch, isLoading }) {
  const [query, setQuery] = useState("");
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(null);
  const inputRef = useRef(null);

  const SAMPLE_QUERIES = [
    "2BHK in Sector 50, Gurgaon under 80 lakhs with good sunlight near a school",
    "3BHK luxury apartment near golf course around 1.5 crore",
    "affordable flat in Sector 57 for a young couple, prefer greenery",
    "studio or 1BHK near metro for working professional under 50 lakhs",
  ];

  // Web Speech API setup
  const isSpeechSupported =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const startListening = () => {
    if (!isSpeechSupported) {
      alert("Voice input is not supported in this browser. Please use Chrome.");
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
      setTranscript("");
    };

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      const current = final || interim;
      setTranscript(current);
      setQuery(current);
    };

    recognition.onerror = (event) => {
      console.error("Speech error:", event.error);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setListening(false);
  };

  const handleMicClick = () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };

  const handleSampleClick = (sample) => {
    setQuery(sample);
    inputRef.current?.focus();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  return (
    <div className="search-section">
      <form onSubmit={handleSubmit}>
        <div className="search-container">
          <span className="search-icon">🔍</span>
          <input
            ref={inputRef}
            id="property-search-input"
            className="search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              listening
                ? "Listening..."
                : "Describe your dream home… e.g. 2BHK in Sector 50 under 80 lakhs"
            }
            disabled={listening}
          />
          <div className="search-actions">
            {isSpeechSupported && (
              <button
                type="button"
                id="mic-button"
                className={`mic-btn ${listening ? "listening" : ""}`}
                onClick={handleMicClick}
                title={listening ? "Stop listening" : "Voice search"}
              >
                {listening ? "🎙" : "🎤"}
              </button>
            )}
            <button
              id="search-button"
              type="submit"
              className="search-btn"
              disabled={!query.trim() || isLoading}
            >
              {isLoading ? (
                <>
                  <div className="btn-spinner" />
                  <span>Searching…</span>
                </>
              ) : (
                <>
                  ✨ <span>Find Properties</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Voice listening indicator */}
      {listening && (
        <div className="voice-indicator">
          <div className="voice-indicator__bars">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="voice-indicator__bar" />
            ))}
          </div>
          <span className="voice-indicator__text">
            Listening… speak your query in English
          </span>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginLeft: "auto" }}>
            Click 🎙 to stop
          </span>
        </div>
      )}

      {/* Sample query chips */}
      {!query && (
        <div className="filter-chips" style={{ marginTop: "20px" }}>
          <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", alignSelf: "center" }}>
            Try:
          </span>
          {SAMPLE_QUERIES.map((sample, i) => (
            <button
              key={i}
              type="button"
              className="filter-chip"
              onClick={() => handleSampleClick(sample)}
              style={{ cursor: "pointer", border: "none", outline: "none" }}
            >
              <span className="filter-chip__icon">→</span>
              {sample.length > 45 ? sample.slice(0, 45) + "…" : sample}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
