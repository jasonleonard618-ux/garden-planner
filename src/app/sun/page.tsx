import SunMap from "@/components/SunMap";

export const metadata = { title: "Free sun map for your yard · Hortara", description: "Type an address and see how many hours of direct sun your yard gets, from measured trees and buildings." };

export default async function SunPage({ searchParams }: { searchParams: Promise<{ q?: string; s?: string }> }) {
  const { q, s } = await searchParams;
  return <SunMap key={q ?? ""} initialQuery={q} source={s} />;
}
