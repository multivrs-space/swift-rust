"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselItem } from "@/components/ui/carousel";

/** Cards: Anything can go in a `CarouselItem`. Leave part of the next one showing, so people notice there is more. */
export function Cards() {
  return (
    <div className="w-full max-w-lg px-6">
      <Carousel aria-label="What guests say">
        {[
          "Quiet, and close to the sea.",
          "The breakfast alone is worth it.",
          "We came back twice.",
        ].map((quote) => (
          <CarouselItem key={quote}>
            <Card size="sm">
              <CardContent className="pt-(--card-p)">“{quote}”</CardContent>
            </Card>
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  );
}

/** One at a time: Give the item the full width when each picture deserves the whole space. */
export function FullWidth() {
  return (
    <div className="w-full max-w-md px-6">
      <Carousel aria-label="The building">
        {["towers", "skyscrapers", "collage"].map((name) => (
          <CarouselItem key={name} className="basis-full">
            <img
              src={`/images/${name}.jpg`}
              alt={`View of the ${name}`}
              className="h-56 w-full rounded-xl object-cover"
            />
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  );
}

/** Words instead of pictures: Each item can hold anything, such as what a customer said. Keep them about the same length, so the height stays the same. */
export function Quotes() {
  return (
    <div className="w-full max-w-md px-6">
      <Carousel aria-label="What guests say">
        {[
          ["The quietest week we've had in years.", "Lin"],
          ["We came for two nights and stayed for five.", "Sam"],
        ].map(([words, name]) => (
          <CarouselItem key={name}>
            <figure className="grid h-32 place-content-center gap-2 text-center">
              <blockquote className="text-lg">“{words}”</blockquote>
              <figcaption className="text-sm text-muted-foreground">{name}</figcaption>
            </figure>
          </CarouselItem>
        ))}
      </Carousel>
    </div>
  );
}
