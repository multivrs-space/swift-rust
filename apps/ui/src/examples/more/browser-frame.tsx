import { BrowserFrame, BrowserPage } from "@/components/ui/browser-frame";

/** Screenshots: Put a picture in each page. `playEvery` moves through them until someone takes over. */
export function Screenshots() {
  return (
    <BrowserFrame
      host="skyline.photos"
      defaultPath="/towers"
      height={360}
      resizable={false}
      playEvery={3500}
      className="max-w-2xl"
    >
      <BrowserPage path="/towers">
        <img
          src="/images/towers.jpg"
          alt="Two round towers with curved balconies"
          className="size-full object-cover"
        />
      </BrowserPage>
      <BrowserPage path="/skyscrapers">
        <img
          src="/images/skyscrapers.jpg"
          alt="Tall buildings seen from the street"
          className="size-full object-cover"
        />
      </BrowserPage>
    </BrowserFrame>
  );
}

/** One page: Use it as a plain frame when there is nothing to click through. */
export function OnePage() {
  return (
    <BrowserFrame
      host="status.harbourbakery.com"
      height={180}
      resizable={false}
      className="max-w-xl"
    >
      <BrowserPage path="/">
        <div className="flex h-full flex-col items-center justify-center gap-1 p-6 text-center">
          <p className="text-xl font-medium">The ovens are on</p>
          <p className="text-muted-foreground">Checked a minute ago</p>
        </div>
      </BrowserPage>
    </BrowserFrame>
  );
}
