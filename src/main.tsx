import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { startPerf } from "./lib/perf";

const root = createRoot(document.getElementById("root")!);
// a página do OBS é só o palco do jogo, sem o site em volta
const widget = location.pathname.match(/^\/widget\/([0-9a-f]{32})\/?$/)?.[1];
if (widget) {
  void import("./views/Widget")
    .then(({ default: Widget }) => root.render(<StrictMode><Widget id={widget} /></StrictMode>))
    // no OBS ninguém recarrega a página: sem o arquivo, ela tenta de novo sozinha
    .catch(() => setTimeout(() => location.reload(), 15_000));
} else {
  startPerf();
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
