import { AppProvider, useApp } from "./context/AppContext";
import GraphView from "./components/GraphView";
import Sidebar from "./components/Sidebar";
import Toolbar from "./components/Toolbar";
import ErrorBoundary from "./components/ErrorBoundary";
import { ReactFlowProvider } from "reactflow";
import "./styles/layout.css";

function AppContent() {
  const { loading, error, showSpinner } = useApp();
  return (
    <div className="layout">
      <Toolbar />
      {showSpinner && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              border: "4px solid #f3f3f3",
              borderTop: "4px solid #3498db",
              borderRadius: "50%",
              width: "50px",
              height: "50px",
              animation: "spin 2s linear infinite",
            }}
          ></div>
        </div>
      )}
      {loading && (
        <div style={{ position: "absolute", top: 50, right: 10 }}>
          Loading...
        </div>
      )}
      {error && (
        <div style={{ position: "absolute", top: 70, right: 10, color: "red" }}>
          {error}
        </div>
      )}
      <div className="content">
        <ReactFlowProvider>
          <GraphView />
        </ReactFlowProvider>
        <Sidebar />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
