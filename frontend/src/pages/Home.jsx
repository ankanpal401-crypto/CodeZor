
import {
  Code2,
  Terminal,
  Trophy,
  Users,
  ArrowRight,
  CheckCircle2,
  Braces,
  Zap,
  BrainCircuit
} from "lucide-react";

const features = [
  {
    icon: Code2,
    title: "Smart Code Editor",
    description: "Write code with syntax highlighting and intelligent editing."
  },
  {
    icon: Terminal,
    title: "Online Compiler",
    description: "Run your programs and see the output in one place."
  },
  {
    icon: Trophy,
    title: "Coding Challenges",
    description: "Solve real programming problems and improve your skills."
  },
  {
    icon: BrainCircuit,
    title: "Track Your Growth",
    description: "Monitor your progress and coding achievements."
  }
];

const languages = ["C++", "Python", "Java", "JavaScript"];

function Home() {
  return (
    <div className="home-page">

      <nav className="navbar">
        <h2 className="logo">
          <Code2 size={30} /> CodeZor
        </h2>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/problems">Problems</a>
          <a href="/compiler">Compiler</a>
          <a href="/dashboard">Dashboard</a>
        </div>

        <button className="login-btn">Get Started</button>
      </nav>

      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">
            <Zap size={15} /> YOUR CODING JOURNEY STARTS HERE
          </span>

          <h1>
            Master Coding.
            <br />
            <span>Build Your Future.</span>
          </h1>

          <p>
            Practice programming, solve challenges, write code
            and develop the skills to become a great developer.
          </p>

          <div className="hero-buttons">
            <a href="/problems" className="primary-btn">
              Start Practicing <ArrowRight size={18} />
            </a>

            <a href="/compiler" className="secondary-btn">
              <Code2 size={18} /> Open Editor
            </a>
          </div>

          <div className="hero-trust">
            <span><CheckCircle2 size={16} /> Learn by doing</span>
            <span><CheckCircle2 size={16} /> Practice daily</span>
          </div>
        </div>

        <div className="code-window">
          <div className="window-top">
            <div className="window-dots">
              <i></i><i></i><i></i>
            </div>
            <span>main.cpp</span>
          </div>

          <div className="code-content">
            <p><span className="line">01</span> <span className="purple">#include</span> <span className="green">&lt;iostream&gt;</span></p>
            <p><span className="line">02</span> <span className="purple">using namespace</span> std;</p>
            <p><span className="line">03</span></p>
            <p><span className="line">04</span> <span className="blue">int</span> main() {"{"}</p>
            <p><span className="line">05</span> &nbsp;&nbsp;cout &lt;&lt; <span className="green">"Hello Developer!"</span>;</p>
            <p><span className="line">06</span> &nbsp;&nbsp;<span className="purple">return</span> <span className="orange">0</span>;</p>
            <p><span className="line">07</span> {"}"}</p>
          </div>

          <div className="code-output">
            <span className="output-status">● Program ready</span>
            <p>Hello Developer!</p>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div><h2>4+</h2><p>Programming Languages</p></div>
        <div><h2>24/7</h2><p>Practice Anytime</p></div>
        <div><h2>100%</h2><p>Learning Focused</p></div>
      </section>

      <section className="language-section">
        <span className="section-tag">START LEARNING</span>
        <h2>Choose Your Language</h2>
        <p>Start writing code in your favourite language.</p>

        <div className="language-list">
          {languages.map((language) => (
            <div className="language-card" key={language}>
              <Braces size={25} />
              <h3>{language}</h3>
              <span>Start coding →</span>
            </div>
          ))}
        </div>
      </section>

      <section className="feature-section">
        <span className="section-tag">WHY CODEPRACTICE?</span>
        <h2>Everything You Need to Grow</h2>

        <div className="feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div className="feature-card" key={feature.title}>
                <div className="feature-icon">
                  <Icon size={27} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bottom-cta">
        <h2>Ready to Become a Better Developer?</h2>
        <p>Your next coding challenge is waiting for you.</p>
        <a href="/problems" className="primary-btn">
          Explore Problems <ArrowRight size={18} />
        </a>
      </section>

      <footer className="footer">
        <h3><Code2 size={22} /> CodeZor</h3>
        <p>Learn. Practice. Build. Repeat.</p>
        <span>© 2026 CodeZor. Created by Ankan Pal</span>
      </footer>

    </div>
  );
}

export default Home;
