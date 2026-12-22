"use bun";
import { getCount } from "../usecache/data";

export default async function RememberedPage() {
  return <p data-count={await getCount()}>remembered</p>;
}
