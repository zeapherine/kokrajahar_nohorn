import { VoicesCarousel, type Voice } from "./VoicesCarousel";

// Hand-picked by the team. Add a voice here to feature it on the home page.
// Messages published on the community wall still live at /feedback.
const FEATURED_VOICES: Voice[] = [
  {
    id: 1,
    name: "Swmkwr Basumatary",
    area: "Kokrajhar",
    message: "Fewer horns means calmer roads and happier mornings. I'm proud to support a quieter Kokrajhar.",
    portrait: "/images/swmkwr-basumatary.jpg",
  },
];

export function CitizenVoices() {
  return <VoicesCarousel voices={FEATURED_VOICES} />;
}
