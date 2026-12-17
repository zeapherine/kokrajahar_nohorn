import { connection } from "next/server";

import { getPublicWall } from "@/lib/public-data";

import { VoicesCarousel, type Voice } from "./VoicesCarousel";

const MAX_VOICES = 6;
// Samples stay until this many real messages are published, then drop out on their own.
const ENOUGH_REAL_VOICES = 3;

// AI-written placeholders, not real residents. Always shown with a "Sample" tag.
const SAMPLE_VOICES: Voice[] = [
  { id: -1, name: "A shopkeeper", area: "", message: "Fewer horns outside my shop would mean I can finally hear my customers." },
  { id: -2, name: "A college student", area: "", message: "A quieter road to class would make mornings calmer and crossing safer." },
  { id: -3, name: "A senior citizen", area: "", message: "I look forward to evening walks without being startled at every corner." },
  { id: -4, name: "An auto driver", area: "", message: "Patience costs nothing. If we all give way, we hardly need the horn." },
].map((v, i) => ({ ...v, sample: { portrait: `/images/voices/voice-${i + 1}.jpg` } }));

// The newest messages officials have published to the community wall.
export async function CitizenVoices() {
  await connection();
  let voices: Voice[] = [];
  try {
    const { items } = await getPublicWall(1);
    voices = items
      .slice(0, MAX_VOICES)
      .map((i) => ({ id: i.id, message: i.message, name: i.displayName, area: i.area }));
  } catch (error) {
    console.error("Failed to load citizen voices", error);
  }
  if (voices.length < ENOUGH_REAL_VOICES) voices = [...SAMPLE_VOICES, ...voices];
  return <VoicesCarousel voices={voices} />;
}
