import { CodeSteps } from "@/components/ui/code-steps";

/** Before and after: Two steps are enough to show a fix. Words that move to another line glide there. */
export function BeforeAndAfter() {
  return (
    <CodeSteps
      filename="total.ts"
      className="max-w-2xl"
      steps={[
        {
          title: "Before: a loop that keeps count",
          code: `export function total(basket: Item[]) {
  let sum = 0;
  for (const item of basket) {
    sum = sum + item.price * item.count;
  }
  return sum;
}`,
        },
        {
          title: "After: one expression",
          code: `export function total(basket: Item[]) {
  return basket.reduce((sum, item) => sum + item.price * item.count, 0);
}`,
        },
      ]}
    />
  );
}

/** Moving on by itself: Set `playEvery` for a demo at the top of a page. It stops for good as soon as someone picks a step. */
export function Playing() {
  return (
    <CodeSteps
      filename="button.tsx"
      playEvery={3000}
      className="max-w-2xl"
      steps={[
        { title: "A plain button", code: "<Button>Order</Button>" },
        { title: "Give it a style", code: '<Button design="clay">Order</Button>' },
        {
          title: "Make it bigger",
          code: '<Button design="clay" size="lg">\n  Order\n</Button>',
        },
      ]}
    />
  );
}
