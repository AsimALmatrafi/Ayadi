import { addDays, today, type Order } from "../data.ts";
import { emptyLocation } from "./location.ts";

/**
 * One finished order, marked "Example", seeded on the first visit so a demo can show a completed
 * visit, a rating already given and one still waiting to be rated.
 */
export function sampleOrder(): Order {
  const date = addDays(today(), -6);
  const id = "AY-7Q4MXA";
  return {
    id,
    sample: true,
    createdAt: new Date(`${addDays(date, -2)}T20:15`).toISOString(),
    name: "",
    phone: "",
    location: emptyLocation(),
    visits: [
      { key: "sample-1", id: `${id}-1`, orderId: id, provider: 7, category: "ac", jobs: ["a-clean"], urgent: false, date, time: "11:00", notes: "" },
      {
        key: "sample-2",
        id: `${id}-2`,
        orderId: id,
        provider: 4,
        category: "plumbing",
        jobs: ["p-leak", "p-drain"],
        urgent: false,
        date,
        time: "13:00",
        notes: "",
        rating: { stars: 5, comment: "", date },
      },
    ],
  };
}
