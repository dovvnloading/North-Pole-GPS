import { useMemo, useState } from "react";
import { ArrowUpRight, MapPin, Search, X } from "lucide-react";
import Modal from "./Modal";
import { CITIES, formatCityTime, type City } from "../core/mission";

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();

export default function SearchDialog({
  onClose,
  onSelect,
  epoch,
}: {
  onClose: () => void;
  onSelect: (city: City) => void;
  epoch: number;
}) {
  const [query, setQuery] = useState("");
  const matches = useMemo(() => {
    const text = normalize(query.trim());
    if (!text)
      return ["London", "New York", "Tokyo", "Sydney", "Reykjavík", "Cape Town"]
        .map((name) => CITIES.find((c) => c.name === name))
        .filter((c): c is City => !!c);
    return CITIES.filter((c) =>
      normalize(`${c.name} ${c.country} ${c.region}`).includes(text),
    ).slice(0, 40);
  }, [query]);
  return (
    <Modal title="Find your corner of the world" onClose={onClose}>
      <p className="dialog-intro">
        Pick a city to discover its place in Santa’s journey. No location
        permission needed.
      </p>
      <div className="search-input-wrap">
        <Search size={20} />
        <input
          data-dialog-initial-focus
          aria-label="Search cities or countries"
          placeholder="Search a city or country…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            className="icon-button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
          >
            <X size={17} />
          </button>
        )}
      </div>
      <div className="search-label eyebrow">
        {query
          ? `${matches.length}${matches.length === 40 ? "+" : ""} matching destinations`
          : "A few places to start"}
      </div>
      <div className="search-results">
        {matches.map((city) => (
          <button
            className="search-result"
            key={city.id}
            onClick={() => onSelect(city)}
          >
            <span className="search-city-icon">
              <MapPin size={17} />
            </span>
            <span>
              <strong>{city.name}</strong>
              <small>{city.country}</small>
            </span>
            <span className="result-time">{formatCityTime(epoch, city)}</span>
            <ArrowUpRight size={17} />
          </button>
        ))}
        {matches.length === 0 && (
          <div className="empty-state">
            <MapPin size={30} />
            <h3>No stop found just yet.</h3>
            <p>
              Try a nearby major city or search by country. This flight visits{" "}
              {CITIES.length} curated destinations.
            </p>
            <button className="button secondary" onClick={() => setQuery("")}>
              Explore popular cities
            </button>
          </div>
        )}
      </div>
      <div className="dialog-footnote">
        City-level estimates are part of our fictional Christmas journey.
      </div>
    </Modal>
  );
}
