"use client";

import { Questionnaire } from "@/components/ui/questionnaire";

export default function Example() {
  return (
    <Questionnaire
      questions={[
        {
          id: "goal",
          title: "What are you building?",
          options: [
            { value: "site", label: "A website" },
            { value: "app", label: "An app", description: "With accounts and data" },
          ],
        },
        {
          id: "needs",
          title: "What do you need?",
          description: "Choose as many as you like.",
          type: "multiple",
          options: [
            { value: "auth", label: "Sign-in" },
            { value: "payments", label: "Payments" },
            { value: "email", label: "Email" },
          ],
        },
        { id: "notes", title: "Anything else?", type: "text", optional: true },
      ]}
      onComplete={(answers) => console.log(answers)}
    />
  );
}
