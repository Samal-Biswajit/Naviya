# Project Overview: Naviya - A Compass for Education

## 1. Introduction & Vision

**1.1. Purpose**

Naviya is an adaptive and inclusive learning platform designed to provide a personalized educational experience for every user. Its core mission is to break down the barriers to learning by catering to diverse needs, preferences, and abilities. By leveraging the power of Generative AI, Naviya dynamically creates and presents educational content in a way that best suits the individual learner.

**1.2. The Problem**

Traditional "one-size-fits-all" educational platforms often fail to accommodate users with different learning styles and accessibility needs. A student who learns best by listening is forced to read, a student with dyslexia may struggle with standard fonts, and a user with a mobility impairment may find navigation impossible. This creates a frustrating and ineffective learning environment.

**1.3. Our Solution**

Naviya addresses this by putting the user first. Through a simple onboarding process, it creates a unique **Learning Profile** for each user, capturing their preferences for:

*   **Interaction**: How they navigate (mouse, keyboard, voice).
*   **Visuals**: How they see content (default, high contrast, large text).
*   **Information**: How they process information (reading vs. listening).

The entire application then adapts its interface and content delivery based on this profile, creating a truly bespoke experience.

## 2. Core Features & Functionality

**2.1. The Onboarding Wizard: Crafting Your Learning Profile**

*   **Description**: A quick, multi-step welcome screen that asks the user about their preferences.
*   **Steps**:
    1.  **Interaction Preference**: Choose between Mouse/Touch, Keyboard, Voice Commands, or Switch Control.
    2.  **Visual Preference**: Select Default, High Contrast, Larger Text, or Text-to-Speech First.
    3.  **Information Preference**: Choose between Reading Text or Listening to Audio.
    4.  **Other Options**: Configure settings like sensitivity to animations.
*   **Outcome**: The user's choices are saved as a `LearningProfile` in their browser's local storage, allowing the app to remember their settings for future visits.

**2.2. AI-Powered Course Generation**

*   **Description**: Naviya can generate new educational courses on any topic in real-time.
*   **How it Works**:
    *   The user types a topic (e.g., "The Roman Empire") into the "Generate New Course" input.
    *   This triggers a Genkit flow (`generateCourseContent`) that calls the Gemini API.
    *   The AI generates a complete set of materials:
        1.  **Full Text**: A detailed article on the topic.
        2.  **Simplified Slides**: 2-4 slides with key bullet points.
        3.  **Audio Summary Script**: A concise summary for text-to-speech.
*   **Benefit**: Provides limitless, on-demand learning content tailored to the user's curiosity.

**2.3. Multi-Modal Content Views**

*   **Description**: Once a course is selected, the user can switch between three different ways to consume the information, with keyboard shortcuts for each.
    1.  **Full Text View `(T)`**: Displays the complete, detailed article for in-depth reading.
    2.  **Slides View `(S)`**: Presents the key concepts as a series of digestible slides, perfect for visual learners or quick reviews.
    3.  **Audio View `(R)`**: Features the text-to-speech summary. A `generateAudioSummary` flow creates a natural-sounding voiceover of the key points. Audio is cached after the first play to improve performance and reduce API calls.

**2.4. Naviya AI Tutor**

*   **Description**: A conversational AI assistant that can answer questions about the course material or general topics.
*   **How it Works**:
    *   Accessible via the "Ask Naviya AI" button `(A)`.
    *   If a course is selected, the tutor's context is set to that course.
    *   Users can type or **use their voice** to ask questions. A microphone button initiates speech-to-text transcription directly in the input field.
    *   The AI's response can be read aloud using the built-in text-to-speech functionality.

## 3. A Deep Dive into Accessibility

Naviya was built with the principles of inclusive design at its core.

*   **Visual Accessibility**:
    *   **High Contrast Mode**: Switches to a dark theme for users who need it.
    *   **Large Text Mode**: Increases the base font size across the entire application.
    *   **Readable Font**: Switches to a sans-serif font (like Arial) and increases letter spacing, which can be beneficial for users with dyslexia.

*   **Mobility & Interaction Accessibility**:
    *   **Full Keyboard Navigation**: Every interactive element is reachable via the `Tab` key. Numbered shortcuts `(1, 2, 3...)` allow for instant course selection.
    *   **Clear Focus States**: All focused elements have a visible ring, making it easy to track your position on the page.
    *   **Voice Control**: Users can navigate and interact using voice commands like "Open Tutor" and "Read Aloud".
    *   **Zen Mode `(Z)`**: A built-in "reader mode" that hides the sidebar, allowing users to focus entirely on the content without distraction.

*   **Cognitive Accessibility**:
    *   The multi-modal content views (text, slides, audio) allow users to choose the format that best matches their cognitive style.
    *   Simplified slides help break down complex information into manageable chunks.

## 4. Technical Architecture

*   **Frontend**: Next.js (App Router), React, TypeScript
*   **UI Components**: shadcn/ui and Tailwind CSS for a modern, responsive, and themeable design system.
*   **Generative AI**: Google's Genkit, which orchestrates calls to the Gemini API for:
    *   Content Generation (`gemini-2.5-flash`)
    *   Text-to-Speech (`gemini-2.5-flash-preview-tts`)
*   **State Management**: React Hooks (`useState`, `useEffect`) for managing component and application state.
*   **Responsiveness**: A mobile-first approach using Tailwind CSS ensures the application is usable on all screen sizes, with features like a collapsible sidebar on mobile.
