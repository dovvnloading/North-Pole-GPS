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
    <Modal title="Find your place in the story" onClose={onClose}>
      <p className="dialog-intro">
        Choose your city or a nearby stop. Let’s see when the sleigh is coming
        by.
      </p>
      <div className="search-input-wrap">
        <Search size={20} />
        <input
          data-dialog-initial-focus
          aria-label="Search cities or countries"
          placeholder="Try a city or country…"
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
          ? `${matches.length}${matches.length === 40 ? "+" : ""} matching ${matches.length === 1 ? "place" : "places"}`
          : "Where shall we go?"}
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
            <h3>We haven’t found that place yet.</h3>
            <p>
              Try a nearby city or search by country. There are {CITIES.length}{" "}
              places on Santa’s list.
            </p>
            <button className="button secondary" onClick={() => setQuery("")}>
              Explore popular cities
            </button>
          </div>
        )}
      </div>
      <div className="dialog-footnote">
        Arrival times are part of our make-believe Christmas journey.
      </div>
    </Modal>
  );
}
