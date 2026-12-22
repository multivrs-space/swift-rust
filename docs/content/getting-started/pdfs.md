There are two different jobs here. `Pdf` shows a PDF that you already have. To make a new one, use a library in an API route.

## Show one

The viewer has page buttons, zoom and keyboard controls. It draws in the browser, so put it in a client component.

1. Make the component.

   ```tsx components/menu-viewer.tsx
   "use client";

   import { Pdf } from "swift-rust/pdf";

   export function MenuViewer() {
     return <Pdf src="/menu.pdf" height={720} />;
   }
   ```

2. Use it in a page.

   ```tsx app/menu/page.tsx
   import { MenuViewer } from "@/components/menu-viewer";

   export default function MenuPage() {
     return (
       <main>
         <h1>Menu</h1>
         <MenuViewer />
       </main>
     );
   }
   ```

Until the viewer has loaded, people see a link to download the file. That is also what they get if something goes wrong.

> [!NOTE]
> For a document people mostly want to keep, a plain link is kinder: `<a href="/menu.pdf">Menu (PDF, 200 KB)</a>`. Phones open it in their own viewer.

## Make one

Swift Rust doesn't create PDFs itself. [pdf-lib](https://pdf-lib.js.org) does, and it runs in Bun.

```bash
bun add pdf-lib
```

```ts app/api/invoices/[id]/route.ts
import { PDFDocument } from "pdf-lib";
import type { RouteHandler } from "swift-rust/router";
import { findInvoice } from "@/lib/invoices";

export const GET: RouteHandler<{ id: string }> = async ({ params }) => {
  const invoice = await findInvoice(params.id);
  if (!invoice) return new Response("Not found", { status: 404 });

  const pdf = await PDFDocument.create();
  const page = pdf.addPage();
  page.drawText(`Invoice ${invoice.number}`, { x: 50, y: 750, size: 24 });
  page.drawText(`Total: ${invoice.total}`, { x: 50, y: 715 });

  return new Response(new Uint8Array(await pdf.save()), {
    headers: { "content-type": "application/pdf" },
  });
};
```

Open `/api/invoices/1001` to see it. To download it instead, add a `content-disposition` header with `attachment; filename="invoice.pdf"`.

Every option is in the [Pdf reference](/docs/api-reference/components/pdf).
