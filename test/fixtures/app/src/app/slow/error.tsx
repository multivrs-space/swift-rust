"use client";

export default function SlowError({ error }: { error: Error }) {
  return <p data-error-page>{error.message}</p>;
}
