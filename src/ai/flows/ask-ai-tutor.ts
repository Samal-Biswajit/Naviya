// src/ai/flows/ask-ai-tutor.ts
'use server';

/**
 * @fileOverview AI tutor flow that answers user questions about course material using the Gemini API.
 *
 * - askAiTutor - Function to initiate the AI tutor and get responses.
 * - AskAiTutorInput - Input type for the askAiTutor function.
 * - AskAiTutorOutput - Return type for the askAiTutor function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AskAiTutorInputSchema = z.object({
  courseTitle: z.string().describe('The title of the course. If "General", the user is not in a specific course.'),
  userQuestion: z.string().describe('The user\u2019s question about the course material.'),
});
export type AskAiTutorInput = z.infer<typeof AskAiTutorInputSchema>;

const AskAiTutorOutputSchema = z.object({
  answer: z.string().describe('The AI tutor\u2019s answer to the user\u2019s question.'),
});
export type AskAiTutorOutput = z.infer<typeof AskAiTutorOutputSchema>;

export async function askAiTutor(input: AskAiTutorInput): Promise<AskAiTutorOutput> {
  return askAiTutorFlow(input);
}

const askAiTutorPrompt = ai.definePrompt({
  name: 'askAiTutorPrompt',
  input: {
    schema: AskAiTutorInputSchema,
  },
  output: {
    schema: AskAiTutorOutputSchema,
  },
  prompt: `You are an AI tutor helping a student.

  {{#if courseTitle}}
    {{#if (eq courseTitle "General")}}
      The student is asking a general question.
    {{else}}
      The student is currently studying "{{courseTitle}}".
    {{/if}}
  {{/if}}

  Here is the student's question: {{userQuestion}}

  Answer the student's question clearly and concisely.`,
});

const askAiTutorFlow = ai.defineFlow(
  {
    name: 'askAiTutorFlow',
    inputSchema: AskAiTutorInputSchema,
    outputSchema: AskAiTutorOutputSchema,
  },
  async input => {
    const { output } = await askAiTutorPrompt(input);
    return output!;
  }
);
