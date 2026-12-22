export const dynamic = "force-dynamic";

export default function FreshPage() {
  return <p data-made={performance.now()}>fresh</p>;
}
