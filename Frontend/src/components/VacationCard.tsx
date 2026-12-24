import { useState, type ReactNode } from "react";
import { imageUrl } from "../api";
import type { Vacation } from "../types";

const formatDate = (date: string) => date.split("-").map(Number).reverse().join(".");
const formatPrice = (price: number) =>
    price.toLocaleString("en-US", { style: "currency", currency: "USD", trailingZeroDisplay: "stripIfInteger" });

/** The actions are the like button for users, or edit and delete for admins. */
export function VacationCard({ vacation, actions }: { vacation: Vacation; actions: ReactNode }) {
    const [expanded, setExpanded] = useState(false);
    const isLong = vacation.description.length > 230;
    return (
        <article className="card">
            <div className="card-photo">
                <img src={imageUrl(vacation.imageName)} alt={vacation.destination} loading="lazy" />
                <div className="card-actions">{actions}</div>
                <h2>{vacation.destination}</h2>
            </div>
            <p className="card-dates">{formatDate(vacation.startDate)} – {formatDate(vacation.endDate)}</p>
            <div className="card-body">
                <p className={isLong && !expanded ? "clamped" : undefined}>{vacation.description}</p>
                {isLong && (
                    <button className="link" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
                        {expanded ? "Show less" : "Read more"}
                    </button>
                )}
            </div>
            <p className="card-price">{formatPrice(vacation.price)}</p>
        </article>
    );
}
