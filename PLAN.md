# AI Story Generator Project Plan

This document outlines the steps to build a full-stack web application using Next.js that allows users to upload images, generate AI insights from them, and create a story or profile based on those insights.

---

## 1. Project Setup

**Goal:** Create the basic Next.js project structure.

**Important Note on `npm` Registry Issues:**
You've encountered a `403 Forbidden` error during `create-next-app` due to a custom npm registry configuration. To bypass this, you will need to temporarily override the npm registry for the `npx` command.

**Steps:**

1.  **Navigate to the project directory:**
    ```bash
    cd ai-story-generator
    ```
2.  **Initialize the Next.js project:**
    Run the following command. It will create a Next.js application in the current directory (`.`), configured with TypeScript, ESLint, a `src` directory, and the App Router. It will use `npm` as the package manager and explicitly use the public npm registry.
    ```bash
    npm_config_registry=https://registry.npmjs.org/ npx create-next-app@latest . --ts --eslint --no-tailwind --src-dir --app --use-npm --no-import-alias
    ```
    *   `npm_config_registry=https://registry.npmjs.org/`: This temporarily sets the npm registry to the public one for this command, resolving the `403` error.
    *   `.`: Installs Next.js in the current directory.
    *   `--ts`: Configures TypeScript.
    *   `--eslint`: Configures ESLint for code linting.
    *   `--no-tailwind`: Opts out of Tailwind CSS (we'll use Bootstrap).
    *   `--src-dir`: Organizes code into a `src` directory.
    *   `--app`: Uses the new App Router.
    *   `--use-npm`: Ensures `npm` is used as the package manager.
    *   `--no-import-alias`: Disables custom import aliases.

---

## 2. Install and Configure Bootstrap

**Goal:** Integrate Bootstrap for responsive and modern styling.

**Steps:**

1.  **Install Bootstrap and React-Bootstrap:**
    React-Bootstrap provides Bootstrap components as React components, which is the recommended way to use Bootstrap in a React/Next.js project.
    ```bash
    npm install bootstrap react-bootstrap
    ```
2.  **Import Bootstrap CSS:**
    Open `src/app/layout.tsx` and add the following import at the top of the file to include Bootstrap's CSS globally:
    ```typescript
    import 'bootstrap/dist/css/bootstrap.min.css';
    ```

---

## 3. Basic UI Layout

**Goal:** Set up the main page with components for image upload, selection, and display.

**Steps:**

1.  **Modify `src/app/page.tsx`:** This will be your main landing page. Add a header, a brief description, and placeholders for the main components.

    ```typescript
    // src/app/page.tsx
    import ImageUploader from '../components/ImageUploader';
    import ProfileTypeSelector from '../components/ProfileTypeSelector';
    import GeneratedContentDisplay from '../components/GeneratedContentDisplay';
    import { Container, Row, Col, Button } from 'react-bootstrap';

    export default function Home() {
      // You'll manage state here later
      return (
        <Container className="my-5">
          <Row className="text-center mb-4">
            <Col>
              <h1>AI Story Generator</h1>
              <p className="lead">Upload your pictures, let AI generate insights, and create unique stories or profiles!</p>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <ProfileTypeSelector />
            </Col>
            <Col md={6}>
              <ImageUploader />
            </Col>
          </Row>

          <Row className="text-center mb-4">
            <Col>
              <Button variant="primary" size="lg">Generate Story</Button>
            </Col>
          </Row>

          <Row>
            <Col>
              <GeneratedContentDisplay />
            </Col>
          </Row>
        </Container>
      );
    }
    ```

2.  **Create `src/components/ImageUploader.tsx`:** This component will handle image file inputs.
    ```typescript
    // src/components/ImageUploader.tsx
    import { Card } from 'react-bootstrap';

    export default function ImageUploader() {
      return (
        <Card>
          <Card.Body>
            <Card.Title>Upload Your Pictures</Card.Title>
            <p>Drag & drop images here, or click to select files.</p>
            {/* File input will go here */}
            <input type="file" multiple accept="image/*" />
          </Card.Body>
        </Card>
      );
    }
    ```

3.  **Create `src/components/ProfileTypeSelector.tsx`:** This component will allow users to choose the type of output.
    ```typescript
    // src/components/ProfileTypeSelector.tsx
    import { Card, Form } from 'react-bootstrap';

    export default function ProfileTypeSelector() {
      return (
        <Card>
          <Card.Body>
            <Card.Title>Select Output Type</Card.Title>
            <Form.Select aria-label="Select output type">
              <option>Choose a profile/story type</option>
              <option value="gamer">Gamer Profile</option>
              <option value="developer">Developer Profile</option>
              <option value="google_play">Google Play Listing</option>
            </Form.Select>
          </Card.Body>
        </Card>
      );
    }
    ```

4.  **Create `src/components/GeneratedContentDisplay.tsx`:** This component will show the AI-generated text.
    ```typescript
    // src/components/GeneratedContentDisplay.tsx
    import { Card } from 'react-bootstrap';

    export default function GeneratedContentDisplay() {
      return (
        <Card>
          <Card.Body>
            <Card.Title>Generated Content</Card.Title>
            <Card.Text as="div">
              <p className="text-muted">Your AI-generated story/profile will appear here.</p>
              {/* Content will be displayed here */}
            </Card.Text>
          </Card.Body>
        </Card>
      );
    }
    ```

---

## 4. Frontend Logic (Image Upload & State Management)

**Goal:** Enable users to select/drag-and-drop images and store them in the application's state, ready for submission.

**Steps:**

1.  **Update `ImageUploader.tsx`:** Implement drag-and-drop and file input handling to capture image files and convert them to a suitable format (e.g., Base64 for sending to the API).
2.  **Manage Global State:** Use React's `useState` or a context API (`useContext`) in `src/app/page.tsx` (or a dedicated context provider) to manage:
    *   The list of uploaded images (as Base64 strings or `File` objects).
    *   The selected profile type.
    *   Loading state during AI generation.
    *   The generated output text.

---

## 5. Backend API Route (`/api/generate`)

**Goal:** Create a Next.js API route to receive image data, interact with the Gemini API, and return the generated content.

**Steps:**

1.  **Create API Route:** Create a new file `src/app/api/generate/route.ts`. This will be a Next.js App Router API route.
    ```typescript
    // src/app/api/generate/route.ts
    import { NextResponse } from 'next/server';

    export async function POST(request: Request) {
      try {
        const { images, profileType } = await request.json();

        if (!images || !Array.isArray(images) || images.length === 0) {
          return NextResponse.json({ error: 'No images provided' }, { status: 400 });
        }
        if (!profileType) {
          return NextResponse.json({ error: 'Profile type not specified' }, { status: 400 });
        }

        // --- AI Processing Logic Here ---
        // 1. Initialize Gemini API client.
        // 2. Loop through each image:
        //    a. Call Gemini Vision API to get insights/descriptions from each image.
        //    b. Accumulate these insights.
        // 3. Call Gemini Text API with accumulated insights and profileType to generate the final story/profile.
        // --- End AI Processing Logic ---

        const generatedContent = `AI-generated content for a ${profileType} profile based on ${images.length} images. (Placeholder)`;

        return NextResponse.json({ content: generatedContent });
      } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
      }
    }
    ```
2.  **API Key Management:** You will need to securely store and access your Gemini API key. Use environment variables (e.g., `.env.local` file) for this.
    *   Create a `.env.local` file in your project root (`ai-story-generator/.env.local`).
    *   Add your API key: `GEMINI_API_KEY=YOUR_API_KEY_HERE`
    *   Access it in your API route: `process.env.GEMINI_API_KEY`.
    *   **NEVER commit `.env.local` to version control.**

---

## 6. AI Integration (Gemini API Calls)

**Goal:** Implement the actual calls to the Gemini API for image analysis and text generation.

**Steps:**

1.  **Install Gemini SDK:**
    You'll likely use a client library for the Gemini API. For JavaScript/TypeScript, you can look for an official Google or community-maintained SDK. If one isn't available or preferred, direct `fetch` calls to the API endpoints are also possible.
    *(Placeholder: You'll need to research and install the appropriate Gemini client library for Next.js/JS if one exists for vision-based models, or use direct API calls.)*

2.  **Image Insight Generation (Vision Model):**
    *   For each Base64 encoded image, construct a prompt for the Gemini Vision model asking it to describe the image in detail, focusing on elements relevant to creating a character profile or listing.
    *   Example Prompt: `"Describe this image. Focus on objects, activities, colors, mood, and any elements that could inform a character profile. Be concise and list key observations."`

3.  **Story/Profile Generation (Text Model):**
    *   Combine all the insights gathered from individual images.
    *   Construct a final prompt for the Gemini Text model, asking it to generate a story or profile based on these insights and the `profileType` selected by the user.
    *   Example Prompt: `"Based on the following observations from a series of images: [image_insights_summary]. Generate a compelling ${profileType}. Include key personality traits, interests, and a short background story."`

---

## 7. Connect Frontend to Backend

**Goal:** Send user input from the frontend to your Next.js API route and display the AI's response.

**Steps:**

1.  **Update `src/app/page.tsx`:**
    *   Add `useState` hooks to manage `uploadedImages`, `selectedProfileType`, `loading`, and `generatedContent`.
    *   Pass state setters down to `ImageUploader` and `ProfileTypeSelector` as props.
    *   Implement an `onClick` handler for the "Generate Story" button. This handler will:
        *   Set `loading` to `true`.
        *   Make a `fetch` POST request to `/api/generate` with `uploadedImages` and `selectedProfileType`.
        *   Parse the response.
        *   Set `generatedContent` with the AI's output.
        *   Set `loading` back to `false`.

---

## 8. Refine Styling and User Experience

**Goal:** Improve the visual appeal and interactivity of the application.

**Steps:**

1.  **Apply Bootstrap Classes:** Use Bootstrap's utility classes and components (`Card`, `Form`, `Button`, `Spinner` for loading, `Alert` for errors) to make the UI look professional.
2.  **Error Handling:** Display user-friendly error messages if API calls fail or if there are issues with image uploads.
3.  **Loading Indicators:** Show a loading spinner or message when the AI is processing.
4.  **Input Validation:** Ensure users upload valid image files and select a profile type before attempting generation.
5.  **Clear/Reset Functionality:** Add a button to clear uploaded images and generated content.

---

This plan provides a structured approach to building your AI Story Generator. Follow these steps, and you'll have a functional prototype. Remember to test each piece as you build it.
