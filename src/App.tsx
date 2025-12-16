import "./App.css";
import { UploadSlot } from "./UploadSlot";

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Parallel File Upload Processor</h1>
        <p>Simulate video uploads with audio separation and transcription</p>
      </header>

      <div className="upload-grid">
        {[1, 2, 3, 4, 5].map((slotNumber) => (
          <UploadSlot key={slotNumber} slotNumber={slotNumber} />
        ))}
      </div>
    </div>
  );
}

export default App;
