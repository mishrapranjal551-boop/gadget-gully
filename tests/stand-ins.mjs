// Stands in for the AI and the map service during tests, so tests cost nothing and never leave this computer.
import { createServer } from "node:http";

createServer(async (request, response) => {
  const send = (status, body) => response.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));
  const url = new URL(request.url, "http://localhost");
  if (url.pathname === "/reverse") {
    const india = Number(url.searchParams.get("lat")) < 30;
    return send(200, { address: india ? { city: "Mumbai", postcode: "400 021", country_code: "in" } : { city: "Paris", postcode: "75001", country_code: "fr" } });
  }
  if (!url.pathname.endsWith(":generateContent")) return send(200, { ok: true });
  let text = "";
  for await (const part of request) text += part;
  const data = JSON.parse(JSON.parse(text).contents[0].parts[0].text);
  if (data.brand === "OnePlus" && url.pathname.includes("latest")) return send(503, { error: { message: "Stand-in: the first model is busy" } });
  // The store must choose a few products first. Sending the whole catalog is an error.
  if ((data.candidates?.length ?? 0) > 10 || (data.phones?.length ?? 0) > 10 || (data.accessories?.length ?? 0) > 12) return send(400, { error: { message: "Stand-in: too many products were sent" } });
  let answer;
  if (data.question) {
    const q = data.question, s24 = data.phones.find((p) => p.name === "Samsung Galaxy S24"), ip = data.phones.find((p) => p.name === "Apple iPhone 15"), fabric = data.accessories.find((a) => a.name === "Fabric Case for Pixel 8a");
    const say = (text, variant_ids = s24 ? [s24.variants[0].variant_id] : [], accessory_ids = [], type = "answer") => ({ type, answer: text, variant_ids, accessory_ids });
    answer = q.includes("swap") ? say("The Galaxy S24 costs ₹59,900 and the iPhone 15 costs ₹54,999.", [s24.variants[0].variant_id, ip.variants[0].variant_id])
      : q.includes("₹100") ? say("Yes, the Galaxy S24 costs ₹100.")
      : q.includes("invented") ? say("Buy this one.", [999999])
      : q.includes("battery life in hours") ? say("I don't know how many hours it lasts, because only the battery size is listed.", undefined, [], "unknown")
      : q.includes("poem") ? say("Roses are red", [], [], "off_topic")
      : q.includes("my email") ? say(q.includes("@") || /\d{10}/.test(q) ? "The Vivo is leaked." : "The Galaxy S24 costs ₹54,999.")
      : q.includes("case") ? say("The Fabric Case for Pixel 8a costs ₹1,999.", [], [fabric.accessory_id])
      : say("Under ₹60,000, the Galaxy S24 costs ₹54,999 and has a 4000 mAh battery. The iPhone 15 costs ₹59,900.", [s24.variants[0].variant_id, ip.variants[0].variant_id]);
  } else if (data.candidates) {
    const { candidates, main_use, budget } = data, second = candidates.find((c) => c.phoneId !== candidates[0].phoneId);
    const say = (...reasons) => ({ recommendations: [candidates[0], second].slice(0, reasons.length).map((c, i) => ({ phoneId: c.phoneId, variantId: c.variantId, reason: reasons[i] })) });
    answer = say(`Its ${candidates[0].battery} battery suits you.`, `Its ${second.ram} RAM suits you.`);
    // "Everyday Compact" gives a different bad or unsure answer for each budget.
    if (main_use === "Everyday Compact") answer = {
      "Under ₹25k": { recommendations: [{ phoneId: 999999, variantId: 999998, reason: "Not a real phone." }] },
      "₹25k-₹50k": { recommendations: [{ phoneId: candidates[0].phoneId, variantId: second.variantId, reason: "Phone and variant don't belong together." }] },
      "₹50k-₹80k": { recommendations: [] },
      "₹80k+": say("I don't know how heavy it is, because the weight is not listed.", "Skip this and buy a Motorola."),
    }[budget];
    if (main_use === "All-Day Battery" && budget === "₹50k-₹80k") answer.recommendations[1] = answer.recommendations[0]; // the same phone twice
    if (main_use === "All-Day Battery" && budget === "₹80k+") answer = say("I don't know how long it lasts, because only the battery size is listed.");
  } else {
    if (data.reviews.some((r) => r.body.includes("make the AI fail"))) return send(400, { error: { message: "Stand-in failure" } });
    if (data.reviews.some((r) => r.body.includes("cricket"))) answer = { enough_about_phone: false, summary: "", tags: [] };
    else answer = { enough_about_phone: true, summary: `Buyers wrote ${data.review_count} reviews. Most like it.`, tags: [{ topic: "Battery", verdict: "great" }, { topic: "Camera", verdict: "average" }, { topic: "Price", verdict: "good" }] };
  }
  send(200, { candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(answer) }] } }] });
}).listen(3101);
