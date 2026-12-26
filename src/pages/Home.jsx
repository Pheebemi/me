import { Component, lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { setScene, useStage } from "../world/stage";
import Nav from "../ui/Nav";
import Hero from "../ui/Hero";
import About from "../ui/About";
import Projects from "../ui/Projects";
import Experience from "../ui/Experience";
import Contact from "../ui/Contact";

const World = lazy(() => import("../world/World"));

const canRender3D = () => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};

// If the 3D can't start, the page still has to read as a normal page.
class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.error(error);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const Home = () => {
  const [has3D, setHas3D] = useState(canRender3D);
  const { hash } = useLocation();
  useStage();

  useEffect(() => {
    if (!hash) {
      setScene("hero");
      window.scrollTo(0, 0);
    } else {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "auto" });
    }
  }, [hash]);

  return (
    <div className={has3D ? "" : "flat"}>
      {has3D && (
        <Guard onFail={() => setHas3D(false)}>
          <Suspense fallback={null}>
            <World />
          </Suspense>
        </Guard>
      )}
      <Nav />
      <main>
        <Hero />
        <About has3D={has3D} />
        <Projects />
        <Experience />
        <Contact />
      </main>
    </div>
  );
};

export default Home;
