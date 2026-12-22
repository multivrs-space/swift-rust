import { Workflow } from "@/components/ui/workflow";

export default function Example() {
  return (
    <Workflow
      steps={[
        { id: "install", title: "Install", detail: "8 seconds", status: "done" },
        { id: "types", title: "Types", detail: "21 seconds", status: "done", needs: ["install"] },
        {
          id: "tests",
          title: "Tests",
          detail: "184 of 260",
          status: "running",
          needs: ["install"],
        },
        { id: "build", title: "Build", detail: "34 seconds", status: "done", needs: ["install"] },
        { id: "preview", title: "Preview", status: "running", needs: ["build"] },
        { id: "release", title: "Release", needs: ["types", "tests", "preview"] },
      ]}
    />
  );
}
