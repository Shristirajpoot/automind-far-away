// NOTE: Set your OpenRouter API key as an environment variable VITE_OPENROUTER_API_KEY
const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || "";
const BASE_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "google/gemma-3-27b-it:free";

const SITE_URL = "https://360ghar.com";
const SITE_NAME = "360 Ghar";

/**
 * Parses a natural language property search query into structured filters.
 * Returns: { location, sector, bhk, minPrice, maxPrice, amenities, preferences, rawSummary }
 */
export async function parseSearchQuery(query) {
  const systemPrompt = `You are an expert real estate query parser for 360 Ghar, India's AI-powered real estate platform in Gurgaon/NCR.

Extract structured property search filters from user queries. Return ONLY valid JSON, no extra text.

JSON schema:
{
  "location": "string or null (e.g. 'Sector 50', 'MG Road')",
  "sector": "number or null (e.g. 50 if Sector 50 mentioned)",
  "bhk": "number or null (1, 2, 3, 4 etc)",
  "minPrice": "number or null (in Lakhs)",
  "maxPrice": "number or null (in Lakhs)",
  "amenities": ["array of keywords like 'gym', 'pool', 'parking'"],
  "preferences": ["array of lifestyle keywords like 'sunlight', 'quiet', 'school nearby', 'metro', 'green', 'modern'],
  "facing": "string or null (North/South/East/West)",
  "minArea": "number or null (sq ft)",
  "maxArea": "number or null (sq ft)",
  "rawSummary": "1 sentence summarizing what the buyer wants"
}

Rules:
- Price: convert '80 lakhs' → 80, '1 crore' → 100, '1.5 cr' → 150
- BHK: '2BHK' → 2, '3 bedroom' → 3, 'studio' → 1
- If sector number is ambiguous (e.g. 'Sector 50 or 57'), pick the first one
- amenities: map 'school' → include in preferences as 'school nearby', 'near school'
- Always include rawSummary`;

  const userPrompt = `Parse this real estate query for Gurgaon properties: "${query}"`;

  try {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.1,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || "OpenRouter API error");
    }

    const data = await response.json();
    const content = data.choices[0].message.content.trim();

    // Extract JSON from response (handle markdown code blocks)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Parse error:", error);
    throw error;
  }
}

/**
 * Generates an AI summary explaining why a property matches the user's query.
 * Returns a string.
 */
export async function generatePropertySummary(property, userQuery, parsedFilters) {
  const systemPrompt = `You are a warm, knowledgeable property advisor for 360 Ghar, India's AI & VR-powered real estate platform in Gurgaon.

Write a 2-3 sentence personalised explanation of why a specific property is a great match for a buyer's query. 
Be specific — reference actual property details and the user's stated needs.
Sound like a trusted friend who knows real estate, not a sales agent.
Keep it concise, human, and genuinely helpful. No bullet points.`;

  const userPrompt = `Buyer's query: "${userQuery}"

Property details:
- Name: ${property.title}
- ${property.bhk}BHK, ${property.area} sq ft
- Location: ${property.location}
- Price: ₹${property.price} Lakhs
- Facing: ${property.facing}
- Amenities: ${property.amenities.join(", ")}
- Highlights: ${property.highlights.join(", ")}
- Builder: ${property.builder}
- Possession: ${property.possession}

Parsed buyer needs: ${JSON.stringify(parsedFilters)}

Write 2-3 sentences explaining why this property is a great match for this buyer.`;

  try {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": SITE_URL,
        "X-Title": SITE_NAME,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 200,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || "OpenRouter API error");
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error("Summary error:", error);
    throw error;
  }
}

/**
 * Ranks and filters properties based on parsed filters.
 * Returns array sorted by relevance score.
 */
export function rankProperties(properties, filters) {
  if (!filters) return properties;

  return properties
    .map((p) => {
      let score = 0;
      const reasons = [];

      // BHK match
      if (filters.bhk && p.bhk === filters.bhk) {
        score += 30;
        reasons.push(`${p.bhk}BHK as requested`);
      } else if (filters.bhk && Math.abs(p.bhk - filters.bhk) === 1) {
        score += 10; // close match
      }

      // Price range match
      if (filters.maxPrice && p.price <= filters.maxPrice) {
        score += 25;
        if (p.price <= filters.maxPrice * 0.9) {
          score += 10; // well within budget
          reasons.push("within budget");
        }
      } else if (filters.maxPrice && p.price > filters.maxPrice) {
        score -= 20; // over budget penalty
      }
      if (filters.minPrice && p.price >= filters.minPrice) score += 5;

      // Sector/location match
      if (filters.sector && p.sector.includes(String(filters.sector))) {
        score += 35;
        reasons.push(`in Sector ${filters.sector}`);
      } else if (
        filters.location &&
        p.location.toLowerCase().includes(filters.location.toLowerCase())
      ) {
        score += 20;
      }

      // Preferences keyword matching
      if (filters.preferences) {
        const pLower = p.tags.join(" ").toLowerCase() + " " + p.highlights.join(" ").toLowerCase();
        filters.preferences.forEach((pref) => {
          if (pLower.includes(pref.toLowerCase())) {
            score += 15;
            reasons.push(pref);
          }
        });
      }

      // Amenities matching
      if (filters.amenities) {
        const aLower = p.amenities.join(" ").toLowerCase();
        filters.amenities.forEach((amenity) => {
          if (aLower.includes(amenity.toLowerCase())) {
            score += 8;
          }
        });
      }

      // Facing match
      if (filters.facing && p.facing.toLowerCase().includes(filters.facing.toLowerCase())) {
        score += 10;
        reasons.push(`${p.facing} facing`);
      }

      return { ...p, score, matchReasons: reasons };
    })
    .sort((a, b) => b.score - a.score);
}
