import { Nav } from './components/Nav';
import { Footer } from './components/Footer';
import { Hero } from './sections/Hero';
import { Quotes } from './sections/Quotes';
import { Services } from './sections/Services';
import { Process } from './sections/Process';
import { Success } from './sections/Success';
import { Teambuilding } from './sections/Teambuilding';
import { Contact } from './sections/Contact';
import { useRevealObserver } from './lib/motion';

function App() {
  useRevealObserver();
  return (
    <div data-testid="app-main" className="app">
      <Nav />
      <main id="main">
        <Hero />
        <Quotes />
        <Services />
        <Process />
        <Success />
        <Teambuilding />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default App;
