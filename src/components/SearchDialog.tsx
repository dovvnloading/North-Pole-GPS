import { useMemo, useState } from "react";
import { ChevronRight, Search, X } from "lucide-react";
import Modal from "./Modal";
import { CITIES, searchCities, type City } from "../core/mission";

export default function SearchDialog({ onClose, onSelect }: {
  onClose: () => void;
  onSelect: (city: City) => void;
  epoch: number;
}) {
  const [query, setQuery] = useState("");
  const matches = useMemo(() => {
    const text = query.trim();
    return text ? searchCities(text, 40) :
      ["London", "New York", "Tokyo", "Sydney", "Reykjavík", "Cape Town"]
        .map(name => CITIES.find(c => c.name === name))
        .filter((c): c is City => !!c);
  }, [query]);
  return (
    <Modal title="Find a city" onClose={onClose}>
      <div className="search-input-wrap">
        <Search size={20} />
        <input data-dialog-initial-focus aria-label="City or country" placeholder="City or country" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && matches.length === 1) onSelect(matches[0]); }} />
        {query && <button className="icon-button" aria-label="Clear search" onClick={() => setQuery("")}><X size={17} /></button>}
      </div>
      <div className="search-results">
        {matches.map(city => (
          <button className="search-result" key={city.id} onClick={() => onSelect(city)}>
            <span><strong>{city.name}</strong><small>{city.country}</small></span>
            <ChevronRight size={17} />
          </button>
        ))}
        {!matches.length && <p className="empty-state" role="status">No matching cities.</p>}
      </div>
    </Modal>
  );
}
