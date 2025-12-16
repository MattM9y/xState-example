import { useMachine } from "@xstate/react";
import { uploadMachine } from "./uploadMachine";
import "./UploadSlot.css";

interface UploadSlotProps {
  slotNumber: number;
}

function SlotHeader({
  slotNumber,
  onStart,
  onReset,
  buttonText,
  buttonClass,
  disabled,
}: {
  slotNumber: number;
  onStart: () => void;
  onReset: () => void;
  buttonText: string;
  buttonClass: string;
  disabled?: boolean;
}) {
  return (
    <div className="upload-slot-header">
      <h3>Upload Slot {slotNumber}</h3>
      <button
        onClick={buttonClass === "start-button" ? onStart : onReset}
        disabled={disabled}
        className={buttonClass}
      >
        {buttonText}
      </button>
    </div>
  );
}

function ProgressDisplay({
  fileName,
  progress,
  currentStep,
  stateValue,
}: {
  fileName: string;
  progress: number;
  currentStep: string;
  stateValue: string;
}) {
  const statusEmojis: Record<string, string> = {
    idle: "⚪",
    uploading: "🔵",
    separating: "🟡",
    transcribing: "🟠",
    postingToDb: "🟣",
    complete: "🟢",
    error: "🔴",
  };

  return (
    <>
      {fileName && (
        <div className="file-info">
          <strong>File:</strong> {fileName}
        </div>
      )}

      <div className="progress-container">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-text">{progress}%</div>
      </div>

      <div className="status-container">
        <div className={`status-indicator ${stateValue}`}>
          {statusEmojis[stateValue] || "⚪"}
        </div>
        <div className="status-text">
          <strong>Status:</strong> {currentStep}
        </div>
      </div>
    </>
  );
}

export function UploadSlot({ slotNumber }: UploadSlotProps) {
  const [state, send] = useMachine(uploadMachine);

  const handleStartUpload = () => {
    const fileName = `video_${slotNumber}_${Date.now()}.mp4`;
    send({ type: "START_UPLOAD", fileName });
  };

  const handleReset = () => {
    send({ type: "RESET" });
  };

  // Early return for error state
  if (state.matches("error")) {
    return (
      <div className="upload-slot">
        <SlotHeader
          slotNumber={slotNumber}
          onStart={handleStartUpload}
          onReset={handleReset}
          buttonText="Reset"
          buttonClass="reset-button"
        />
        <div className="upload-slot-content">
          <div className="error-message">
            <strong>Error:</strong> {state.context.error}
          </div>
          <div className="state-details">
            <details>
              <summary>Debug Info</summary>
              <pre>{JSON.stringify(state.value, null, 2)}</pre>
            </details>
          </div>
        </div>
      </div>
    );
  }

  // Early return for idle state
  if (state.matches("idle")) {
    return (
      <div className="upload-slot">
        <SlotHeader
          slotNumber={slotNumber}
          onStart={handleStartUpload}
          onReset={handleReset}
          buttonText="Start Upload"
          buttonClass="start-button"
        />
        <div className="upload-slot-content">
          <ProgressDisplay
            fileName={state.context.fileName}
            progress={state.context.progress}
            currentStep={state.context.currentStep}
            stateValue={state.value as string}
          />
          <div className="state-details">
            <details>
              <summary>Debug Info</summary>
              <pre>{JSON.stringify(state.value, null, 2)}</pre>
            </details>
          </div>
        </div>
      </div>
    );
  }

  // Early return for complete state
  if (state.matches("complete")) {
    return (
      <div className="upload-slot">
        <SlotHeader
          slotNumber={slotNumber}
          onStart={handleStartUpload}
          onReset={handleReset}
          buttonText="Reset"
          buttonClass="reset-button"
        />
        <div className="upload-slot-content">
          <ProgressDisplay
            fileName={state.context.fileName}
            progress={state.context.progress}
            currentStep={state.context.currentStep}
            stateValue={state.value as string}
          />
          <div className="state-details">
            <details>
              <summary>Debug Info</summary>
              <pre>{JSON.stringify(state.value, null, 2)}</pre>
            </details>
          </div>
        </div>
      </div>
    );
  }

  // Default: processing states (uploading, separating, transcribing, postingToDb)
  return (
    <div className="upload-slot">
      <SlotHeader
        slotNumber={slotNumber}
        onStart={handleStartUpload}
        onReset={handleReset}
        buttonText="Processing..."
        buttonClass="reset-button"
        disabled
      />
      <div className="upload-slot-content">
        <ProgressDisplay
          fileName={state.context.fileName}
          progress={state.context.progress}
          currentStep={state.context.currentStep}
          stateValue={state.value as string}
        />
        <div className="state-details">
          <details>
            <summary>Debug Info</summary>
            <pre>{JSON.stringify(state.value, null, 2)}</pre>
          </details>
        </div>
      </div>
    </div>
  );
}
