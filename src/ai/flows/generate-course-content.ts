'use server';

/**
 * @fileOverview A Genkit flow that generates educational content for a given course title.
 *
 * - generateCourseContent - A function that takes a course title and generates a full text, slides, and an audio summary.
 * - GenerateCourseContentInput - The input type for the generateCourseContent function.
 * - GenerateCourseContentOutput - The return type for the generateCourseContent function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateCourseContentInputSchema = z.object({
  title: z.string().describe('The title of the course.'),
});
export type GenerateCourseContentInput = z.infer<typeof GenerateCourseContentInputSchema>;

const SlideSchema = z.object({
  title: z.string().describe('The title of the slide.'),
  points: z.array(z.string()).describe('A list of key points for the slide.'),
});

const GenerateCourseContentOutputSchema = z.object({
  fullText: z.string().describe('A comprehensive, educational article about the course title. Should be several paragraphs long.'),
  slidesContent: z.array(SlideSchema).describe('An array of 2-4 slides that simplify the full text into key points.'),
  audioSummaryText: z.string().describe('A summary of the most important concepts, suitable for text-to-speech. Should be a few sentences long.'),
});
export type GenerateCourseContentOutput = z.infer<typeof GenerateCourseContentOutputSchema>;

export async function generateCourseContent(input: GenerateCourseContentInput): Promise<GenerateCourseContentOutput> {
  return generateCourseContentFlow(input);
}

const courseContentPrompt = ai.definePrompt({
  name: 'courseContentPrompt',
  input: { schema: GenerateCourseContentInputSchema },
  output: { schema: GenerateCourseContentOutputSchema },
  prompt: `You are an expert curriculum developer. Your task is to generate a complete set of educational materials based on a course title.

Course Title: "{{title}}"

Please generate the following based on the title:
1.  **Full Text**: A detailed and informative article explaining the topic. It should be well-structured, clear, and suitable for a student.
2.  **Simplified Slides**: A series of 3-4 slides that break down the main concepts from the full text into digestible bullet points. Each slide should have a title and a few key points.
3.  **Audio Summary Script**: A summary of the most critical information, about 2-4 sentences long. This will be used for a text-to-speech feature.

Provide the output in the requested structured format.`,
});

const generateCourseContentFlow = ai.defineFlow(
  {
    name: 'generateCourseContentFlow',
    inputSchema: GenerateCourseContentInputSchema,
    outputSchema: GenerateCourseContentOutputSchema,
  },
  async (input) => {
    const { output } = await courseContentPrompt(input);
    return output!;
  }
);
