import { useState } from "react";

export default function SearchForm({ onSearch }) {
  const [inputVal, setInputVal] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    onSearch(inputVal.trim());
  }

  return (
    <form className="search-form glass" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Enter a GitHub username…"
        autoComplete="off"
        spellCheck="false"
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
      />
      <button type="submit">Search</button>
    </form>
  );
}
