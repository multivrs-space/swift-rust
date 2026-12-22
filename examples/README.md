# Examples

| Example | What it shows |
| --- | --- |
| [`full-demo`](full-demo) | A blog, a gallery, a dashboard with a form, and an API in one app. `create-swift-rust --full` makes a copy of it. |

Run it from the root of this repository:

```bash
bun install
cd examples/full-demo
bun run dev
```

Then open http://localhost:3210.

## Smaller examples

Each app in [multivrs/examples/swift-rust](https://github.com/multivrs-space/multivrs/tree/main/examples/swift-rust) shows one feature, such as forms, loaders, images, PDFs or sign-in. Copy one with:

```bash
bunx degit multivrs-space/multivrs/examples/swift-rust/forms my-app
```
