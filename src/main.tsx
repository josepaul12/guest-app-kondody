import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

const faviconUrl = `${import.meta.env.BASE_URL}favicon.ico`;
let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
if (!link) {
  link = document.createElement('link') as HTMLLinkElement;
  link.rel = 'icon';
  document.head.appendChild(link);
}
link.href = faviconUrl;

createRoot(document.getElementById("root")!).render(<App />);
