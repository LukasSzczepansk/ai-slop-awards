import "@fontsource-variable/geist";
import "@fontsource/instrument-serif/400-italic.css";
import "./style.css";
import { Analytics } from "./analytics";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
