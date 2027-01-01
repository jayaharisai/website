import type { Art } from "./postArt";

export type PostSection = {
  heading: string;
  text: string[];
  points?: string[];
  code?: string;
};

export type Post = {
  title: string;
  topic: string;
  art: Art;
  /** One or two sentences under the title. */
  intro: string;
  sections: PostSection[];
};

const WORDS_A_MINUTE = 220;

export function readingMinutes({ intro, sections }: Post) {
  const all = sections.flatMap(({ heading, text, points = [] }) => [heading, ...text, ...points]);
  return Math.max(1, Math.round([intro, ...all].join(" ").split(/\s+/).length / WORDS_A_MINUTE));
}

export const posts: Post[] = [
  {
    title: "Agents that know when to stop",
    topic: "AI Agents",
    art: "graph",
    intro: "Starting an agent is easy. The hard part is teaching it that the job is done.",
    sections: [
      {
        heading: "The loop is the product",
        text: [
          "An agent is a model inside a loop. It looks at the goal, picks a tool, reads the result and goes again. Everything good about it comes from that loop, and so does everything expensive.",
          "Without a clear way out, it keeps going. It searches for what it already found, rewrites an answer that was fine, or calls a broken tool again with the same input.",
        ],
      },
      {
        heading: "Say what done looks like",
        text: [
          "\"Help the user\" has no end. \"Return the invoice number and the amount, or say which one is missing\" does. A goal the agent can check is worth more than a longer prompt.",
          "It also helps to make finishing a tool of its own. When the agent has to call it with a filled-in result, stopping becomes a decision instead of an accident.",
        ],
      },
      {
        heading: "Keep the brakes outside the model",
        text: ["A model can be talked out of a rule. Code cannot, so the limits belong there."],
        points: [
          "A maximum number of steps, and a budget for tokens and time.",
          "A check for the same call with the same input twice in a row.",
          "A person in the loop before anything that cannot be undone.",
        ],
      },
      {
        heading: "Stopping early is also an answer",
        text: [
          "\"I could not find this, and here is where I looked\" is a good result. An agent that is allowed to say so will guess less, and people will trust it more when it does answer.",
        ],
      },
    ],
  },
  {
    title: "RAG that finds the right page",
    topic: "RAG",
    art: "pages",
    intro: "When a RAG system gives a wrong answer, the model is often not the problem. It never saw the right page.",
    sections: [
      {
        heading: "Look at retrieval first",
        text: [
          "Take a question that went wrong and read what was retrieved for it. If the answer is not in there, no prompt and no larger model will fix it.",
          "That one habit saves a lot of time, because it splits one vague problem into two clear ones: finding and answering.",
        ],
      },
      {
        heading: "Chunks are for meaning, not for size",
        text: [
          "Cutting every few hundred words is simple, and it cuts tables in half and separates rules from their exceptions. Headings, paragraphs and table rows are better places to cut.",
          "A chunk should also know where it came from. Adding the title of the document and the section to its text makes it far easier to find.",
        ],
      },
      {
        heading: "Search in two ways, then sort",
        text: [
          "Embeddings are good at meaning and weak at exact names, codes and numbers. Keyword search is the opposite. Together they cover each other.",
        ],
        points: [
          "Get a wide set of candidates from both.",
          "Let a reranker read them next to the question.",
          "Give the model only the best few, with their sources.",
        ],
      },
      {
        heading: "Measure it with real questions",
        text: [
          "Collect questions people really ask and note which page answers each one. Then count how often that page is found. It is a small list, and it tells you if a change helped or only felt like it did.",
        ],
      },
    ],
  },
  {
    title: "Fine-tuning on a small budget",
    topic: "Fine-tuning",
    art: "curve",
    intro: "You do not need a room full of GPUs. You need a narrow task, clean examples and a fair test.",
    sections: [
      {
        heading: "First, be sure you need it",
        text: [
          "Fine-tuning teaches behaviour: a format, a tone, a way of deciding. It is a poor way to add facts that change, and retrieval does that better.",
          "Try a good prompt with a few examples first. If that gets close but is not steady enough, or the prompt became very long, fine-tuning starts to make sense.",
        ],
      },
      {
        heading: "Train less of the model",
        text: [
          "With LoRA the original weights stay frozen and only small added matrices are trained. QLoRA goes further and keeps the frozen part in 4-bit, so a model that would not fit on one GPU often does.",
          "The result is a small file next to the base model, which also makes it easy to keep several versions.",
        ],
      },
      {
        heading: "Spend the time on data",
        text: ["A small clean set usually beats a large messy one."],
        points: [
          "Write examples the way real input looks, mistakes included.",
          "Remove near copies, or the model learns them by heart.",
          "Keep a test set away from training from the first day.",
        ],
      },
      {
        heading: "Know when to stop",
        text: [
          "Watch the loss on data the model has not seen. When it turns up while the training loss still goes down, the model is memorising. The best version is usually the one from just before that.",
        ],
      },
    ],
  },
  {
    title: "From notebook to Kubernetes",
    topic: "MLOps",
    art: "blocks",
    intro: "A notebook proves that an idea works. Production asks if it still works at night, with nobody watching.",
    sections: [
      {
        heading: "Get out of the notebook early",
        text: [
          "Notebooks hide the order things ran in. Moving the useful part into plain functions, with inputs and outputs, is the step that makes everything after it possible.",
          "Write down exact versions at the same time. \"It worked last month\" is usually a library that changed.",
        ],
      },
      {
        heading: "Put it in a container",
        text: [
          "A container carries the code and everything it needs. Keep large model files out of the image and load them from storage, so that a small code change does not mean moving gigabytes.",
        ],
      },
      {
        heading: "What Kubernetes needs to know",
        text: ["Kubernetes can only look after what you describe to it."],
        points: [
          "Requests and limits, so that one service cannot starve the rest.",
          "A readiness check that only passes once the model is loaded.",
          "A signal to scale on. For models, waiting requests often say more than CPU.",
        ],
      },
      {
        heading: "Then watch the answers, not only the servers",
        text: [
          "A model can be healthy and wrong. Next to latency and errors, keep a sample of inputs and outputs and look at them. Data drifts slowly, and no server alarm will tell you.",
        ],
      },
    ],
  },
  {
    title: "Drawing an agent with LangGraph",
    topic: "LangGraph",
    art: "code",
    intro: "If you can draw your agent on a whiteboard, you can build it as a graph. That is the whole idea.",
    sections: [
      {
        heading: "Three things to draw",
        text: ["A graph in LangGraph has very few parts, and each one is something you would draw anyway."],
        points: [
          "State: what the agent knows right now.",
          "Nodes: functions that read the state and return an update.",
          "Edges: what comes next, either always or depending on the state.",
        ],
      },
      {
        heading: "The smallest useful loop",
        text: [
          "Plan, act, then decide whether to go again. The decision is an ordinary function that returns a word, so you can test it without calling a model at all.",
        ],
        code: `graph = StateGraph(State)
graph.add_node("plan", plan)
graph.add_node("act", act)

graph.add_edge(START, "plan")
graph.add_edge("plan", "act")
graph.add_conditional_edges(
    "act", decide, {"again": "plan", "done": END}
)

app = graph.compile()`,
      },
      {
        heading: "Why a graph and not a while loop",
        text: [
          "A loop is fine until you need to pause. With a checkpointer the state is saved after each step, so a run can wait for a person, continue after a crash, or be replayed from the middle to see what went wrong.",
        ],
      },
      {
        heading: "Keep it small",
        text: [
          "It is tempting to give every thought its own node. Start with a few, and split one only when you need to see inside it, retry it alone or stop in front of it.",
        ],
      },
    ],
  },
  {
    title: "Why is this still so hard?",
    topic: "Notes",
    art: "waves",
    intro: "It is a good question to ask about almost anything, and a good place to start building.",
    sections: [
      {
        heading: "Annoyance is information",
        text: [
          "When something feels harder than it should, people usually get used to it. They keep a note with the steps, or ask the one colleague who knows. Every one of those workarounds marks a place where a tool is missing.",
        ],
      },
      {
        heading: "Ask it three times",
        text: [
          "The first answer is often about the tool: the page is slow. The second is about the design: it loads everything at once. The third is about a decision somebody made for a reason that may be long gone. That is the one worth changing.",
        ],
      },
      {
        heading: "Build the small version",
        text: ["A rough version teaches more than a good plan."],
        points: [
          "Solve it for one person and one case.",
          "Use it for real, and write down where it breaks.",
          "Remove a step before you add a feature.",
        ],
      },
      {
        heading: "Simple is what is left",
        text: [
          "Things that feel simple are rarely simple inside. Somebody took the hard part and kept it away from you. That is the job.",
        ],
      },
    ],
  },
];
