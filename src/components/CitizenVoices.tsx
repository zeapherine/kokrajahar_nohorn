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
    focus: "50% 22%",
  },
  {
    id: 2,
    name: "Kelvin Hajoary",
    area: "Kokrajhar",
    message: "A calmer road is a safer road. Let's listen to our town, not its horns.",
    portrait: "/images/kelvin-hajoary.jpg",
    focus: "50% 30%",
  },
];

export function CitizenVoices() {
  return <VoicesCarousel voices={FEATURED_VOICES} />;
}
