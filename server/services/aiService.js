// AI Service for generating task details
// In a real app, this would use the @google/genai or openai package.

const generateMockTask = async (title) => {
  // Simulate network delay for realism
  await new Promise(resolve => setTimeout(resolve, 2000));

  const lowerTitle = title.toLowerCase();
  
  let description = "This task involves designing and implementing the requested feature.";
  let priority = "medium";
  let suggestedSteps = [
    "Analyze requirements and design architecture.",
    "Implement core functionality.",
    "Write unit and integration tests.",
    "Review code and deploy."
  ];

  if (lowerTitle.includes("login") || lowerTitle.includes("auth")) {
    description = "Implement a secure authentication flow for the application. This includes frontend forms, form validation, and backend endpoint integration using JWT. Ensure password hashing and secure token storage.";
    priority = "high";
    suggestedSteps = [
      "Create UI components for Login and Registration.",
      "Implement client-side validation.",
      "Connect to backend `/api/v1/auth` endpoints.",
      "Handle JWT storage in context/localStorage.",
      "Add protected route logic."
    ];
  } else if (lowerTitle.includes("bug") || lowerTitle.includes("fix") || lowerTitle.includes("error")) {
    description = "Investigate and resolve the reported issue. Reproduce the bug locally, identify the root cause, and implement a robust fix. Ensure no regressions are introduced.";
    priority = "high";
    suggestedSteps = [
      "Reproduce the bug using reported steps.",
      "Write a failing test case (if applicable).",
      "Implement the fix.",
      "Verify the fix and run test suite."
    ];
  } else if (lowerTitle.includes("design") || lowerTitle.includes("ui")) {
    description = "Create modern, user-friendly UI/UX designs for this feature. Ensure the design follows our design system and is fully responsive across desktop and mobile devices.";
    priority = "medium";
    suggestedSteps = [
      "Create wireframes and mockups.",
      "Gather feedback from stakeholders.",
      "Develop high-fidelity prototypes.",
      "Export assets and hand off to developers."
    ];
  }

  // Format the description with markdown checklists
  const finalDescription = `${description}\n\n### Acceptance Criteria:\n${suggestedSteps.map(step => `- [ ] ${step}`).join('\n')}`;

  return {
    description: finalDescription,
    priority
  };
};

exports.generateTaskDetails = async (title) => {
  // If we had an API key, we would check it here:
  // if (process.env.GEMINI_API_KEY) { return useRealAI(title); }
  
  // For now, use the highly realistic mock generator
  return generateMockTask(title);
};
