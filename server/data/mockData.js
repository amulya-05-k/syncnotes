/**
 * Mock data that simulates AI-generated meeting analysis.
 * In a real app, this would come from an AI service like OpenAI Whisper + GPT.
 */

const mockTranscript = [
    {
        speaker: "Sarah Chen",
        text: "Good morning everyone. Let's start with a quick status update on the Q2 product launch. We're about three weeks out from the target date.",
    },
    {
        speaker: "James Park",
        text: "The frontend is about 85% complete. We finished the dashboard redesign yesterday and the new onboarding flow is in review. Still need to finalize the settings page.",
    },
    {
        speaker: "Sarah Chen",
        text: "Great progress. What about the API integration? That was flagged as a risk last week.",
    },
    {
        speaker: "Priya Sharma",
        text: "We resolved the authentication bottleneck. The third-party payment API is fully integrated now. I'm running load tests this week to make sure we can handle the expected traffic.",
    },
    {
        speaker: "James Park",
        text: "Nice. I'll need the final API docs by Wednesday so I can wire up the last few endpoints on the frontend.",
    },
    {
        speaker: "Priya Sharma",
        text: "I'll have those ready by end of day Tuesday.",
    },
    {
        speaker: "Sarah Chen",
        text: "Perfect. Let's talk about marketing. Alex, where are we on the launch campaign?",
    },
    {
        speaker: "Alex Rivera",
        text: "The landing page copy is finalized. We're scheduling the email blast for launch day and I've coordinated with the social media team for a two-week teaser campaign starting next Monday.",
    },
    {
        speaker: "Sarah Chen",
        text: "Sounds good. Let's make sure QA has enough time. Priya, can you coordinate with the QA team to start regression testing by Friday?",
    },
    {
        speaker: "Priya Sharma",
        text: "Absolutely. I'll set up the test environment tomorrow and share the test plan with everyone by Thursday.",
    },
    {
        speaker: "Sarah Chen",
        text: "Alright, great work everyone. Let's sync again on Friday to check progress. Meeting adjourned.",
    },
];

const mockSummary = [
    "Q2 product launch is on track, approximately three weeks from the target date.",
    "Frontend development is 85% complete — dashboard redesign done, onboarding flow in review, settings page pending.",
    "API integration issues resolved; payment API fully integrated and load testing is underway.",
    "Final API documentation will be delivered by Tuesday for frontend integration.",
    "Marketing launch campaign is ready — email blast on launch day, social media teasers start next Monday.",
    "QA regression testing to begin by Friday; test environment setup scheduled for tomorrow.",
    "Next sync meeting scheduled for Friday.",
];

const mockActionItems = [
    {
        id: "1",
        task: "Finalize settings page UI",
        assignedTo: "James Park",
        dueDate: "2026-02-18",
    },
    {
        id: "2",
        task: "Deliver final API documentation",
        assignedTo: "Priya Sharma",
        dueDate: "2026-02-11",
    },
    {
        id: "3",
        task: "Complete load testing for payment API",
        assignedTo: "Priya Sharma",
        dueDate: "2026-02-13",
    },
    {
        id: "4",
        task: "Wire up remaining frontend API endpoints",
        assignedTo: "James Park",
        dueDate: "2026-02-15",
    },
    {
        id: "5",
        task: "Launch social media teaser campaign",
        assignedTo: "Alex Rivera",
        dueDate: "2026-02-16",
    },
    {
        id: "6",
        task: "Set up QA test environment and share test plan",
        assignedTo: "Priya Sharma",
        dueDate: "2026-02-12",
    },
];

module.exports = { mockTranscript, mockSummary, mockActionItems };
