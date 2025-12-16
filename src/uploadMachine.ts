import { setup, assign, fromPromise } from "xstate";

export interface UploadContext {
  fileName: string;
  progress: number;
  currentStep: string;
  error?: string;
}

export type UploadEvent =
  | { type: "START_UPLOAD"; fileName: string }
  | { type: "ERROR"; error: string }
  | { type: "RESET" };

const simulateUpload = fromPromise(async () => {
  await new Promise((resolve) => setTimeout(resolve, 2000));
});

const simulateSeparation = fromPromise(async () => {
  await new Promise((resolve) => setTimeout(resolve, 1500));
});

const simulateTranscription = fromPromise(async () => {
  await new Promise((resolve) => setTimeout(resolve, 3000));
});

const simulateDbPost = fromPromise(async () => {
  await new Promise((resolve) => setTimeout(resolve, 1000));
});

export const uploadMachine = setup({
  types: {
    context: {} as UploadContext,
    events: {} as UploadEvent,
  },
  actors: {
    simulateUpload,
    simulateSeparation,
    simulateTranscription,
    simulateDbPost,
  },
}).createMachine({
  id: "upload",
  initial: "idle",
  context: {
    fileName: "",
    progress: 0,
    currentStep: "idle",
  },
  states: {
    idle: {
      entry: assign({
        fileName: "",
        progress: 0,
        currentStep: "idle",
        error: undefined,
      }),
      on: {
        START_UPLOAD: {
          target: "uploading",
          actions: assign({
            fileName: ({ event }) => event.fileName,
          }),
        },
      },
    },
    uploading: {
      entry: assign({
        currentStep: "uploading",
        progress: 25,
      }),
      invoke: {
        src: "simulateUpload",
        onDone: "separating",
        onError: "error",
      },
    },
    separating: {
      entry: assign({
        currentStep: "separating audio from video",
        progress: 50,
      }),
      invoke: {
        src: "simulateSeparation",
        onDone: "transcribing",
        onError: "error",
      },
    },
    transcribing: {
      entry: assign({
        currentStep: "transcribing audio",
        progress: 75,
      }),
      invoke: {
        src: "simulateTranscription",
        onDone: "postingToDb",
        onError: "error",
      },
    },
    postingToDb: {
      entry: assign({
        currentStep: "posting to database",
        progress: 90,
      }),
      invoke: {
        src: "simulateDbPost",
        onDone: "complete",
        onError: "error",
      },
    },
    complete: {
      entry: assign({
        currentStep: "complete",
        progress: 100,
      }),
      on: {
        RESET: {
          target: "idle",
        },
      },
    },
    error: {
      entry: assign({
        error: ({ event }) => {
          if (event.type === "ERROR") {
            return event.error;
          }
          return "An error occurred";
        },
      }),
      on: {
        RESET: {
          target: "idle",
        },
      },
    },
  },
});
