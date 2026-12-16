import { Toaster } from "sonner";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import TraitGuide from "./pages/TraitGuide";
import CharacterList from "./pages/CharacterList";

// Show a toast from anywhere with: import { toast } from "sonner"; toast("Saved!")
const App = () => (
  <>
    <Toaster position="top-center" richColors />
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/trait-guide" element={<TraitGuide />} />
        <Route path="/characters" element={<CharacterList />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </>
);

export default App;
