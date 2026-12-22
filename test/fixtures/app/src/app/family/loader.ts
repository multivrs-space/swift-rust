export default async function loader() {
  await new Promise((resolve) => setTimeout(resolve, 20));
  return { family: "Lovelace" };
}
