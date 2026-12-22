"use client";

import { useState } from "react";
import {
  type Question,
  Questionnaire,
  type QuestionnaireAnswers,
} from "@/components/ui/questionnaire";

const QUESTIONS: Question[] = [
  {
    id: "diet",
    title: "Is there anything you don't eat?",
    type: "multiple",
    optional: true,
    options: [
      { value: "meat", label: "Meat" },
      { value: "fish", label: "Fish" },
      { value: "nuts", label: "Nuts" },
    ],
  },
  { id: "note", title: "Anything the kitchen should know?", type: "text", optional: true },
];

/** Use the answers: `onComplete` gives you one object, with the `id` of each question as the key. */
export function ShowAnswers() {
  const [answers, setAnswers] = useState<QuestionnaireAnswers | null>(null);
  if (answers) {
    return (
      <pre className="text-sm" role="status">
        {JSON.stringify(answers, null, 2)}
      </pre>
    );
  }
  return <Questionnaire questions={QUESTIONS} submitLabel="Send" onComplete={setAnswers} />;
}

/** Carry on where someone stopped: Save every change from `onChange`, and pass what you saved to `defaultAnswers` next time. */
export function Prefilled() {
  return (
    <Questionnaire
      questions={QUESTIONS}
      defaultAnswers={{ diet: ["nuts"] }}
      onChange={(answers) => console.log("Save a draft", answers)}
      onComplete={(answers) => console.log("Finished", answers)}
    />
  );
}
