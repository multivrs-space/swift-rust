import { BrowserFrame, BrowserPage } from "@/components/ui/browser-frame";

const LOAVES = [
  { name: "Rye", price: "5.80", colour: "bg-[#7a4a2b]" },
  { name: "Spelt", price: "5.40", colour: "bg-[#c58b4e]" },
  { name: "Sourdough", price: "6.50", colour: "bg-[#e0b980]" },
];

export default function Example() {
  return (
    <BrowserFrame host="harbourbakery.com" className="max-w-3xl">
      <BrowserPage path="/">
        <div className="flex min-h-full flex-col justify-end gap-5 bg-[#f6e7d2] p-6 text-[#3b2314] @lg:p-10">
          <p className="max-w-xs text-balance text-4xl font-medium tracking-tight @lg:max-w-xl @lg:text-6xl">
            Bread, out of the oven at six
          </p>
          <div className="flex gap-5 font-medium underline underline-offset-4">
            <a href="/bread">See the bread</a>
            <a href="/visit">Find us</a>
          </div>
        </div>
      </BrowserPage>
      <BrowserPage path="/bread">
        <div className="space-y-6 p-6 @lg:p-10">
          <h3 className="text-3xl font-medium tracking-tight">Today's bread</h3>
          <ul className="grid gap-4 @lg:grid-cols-3">
            {LOAVES.map((loaf) => (
              <li key={loaf.name} className="flex items-center gap-4 @lg:block">
                <div
                  className={`h-16 w-24 rounded-[40%] @lg:mb-4 @lg:h-28 @lg:w-full ${loaf.colour}`}
                />
                <p className="font-medium">{loaf.name}</p>
                <p className="text-muted-foreground @max-lg:ml-auto">{loaf.price}</p>
              </li>
            ))}
          </ul>
          <a href="/visit" className="inline-block font-medium underline underline-offset-4">
            Pick it up
          </a>
        </div>
      </BrowserPage>
      <BrowserPage path="/visit">
        <div className="flex min-h-full flex-col justify-between gap-8 bg-[#1f3a3d] p-6 text-[#e9f1ec] @lg:p-10">
          <h3 className="text-3xl font-medium tracking-tight">12 Quay Street, by the ferry</h3>
          <p>
            Open from 6:00 until the shelves are empty.{" "}
            <a href="/" className="font-medium underline underline-offset-4">
              Back to the start
            </a>
          </p>
        </div>
      </BrowserPage>
    </BrowserFrame>
  );
}
