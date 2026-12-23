import Consolidatie from "./Consolidatie";

export const metadata = {
  title: "Jaarcijfers van meerdere BV's consolideren",
  description: "Voeg de jaarcijfers van uw holding en werk-BV's samen tot één geconsolideerd overzicht, met solvabiliteit, liquiditeit en PDF. Uw cijfers blijven in uw browser.",
  alternates: { canonical: "https://zakelijkinkomenberekenen.nl/jaarcijfers-consolideren" },
};

export default function Page() {
  return <Consolidatie />;
}
