import { Link } from "react-router-dom";
import hero from "../assets/images/hero.png";

function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1>CodeVerse 2026</h1>

        <h2>Build • Learn • Innovate</h2>

        <p>
          Join developers, designers, and innovators for an exciting
          journey through modern web technologies, AI, cloud computing,
          and hackathons.
        </p>

        <Link to="/register">
          <button className="hero-btn">Register Now</button>
        </Link>
      </div>

      <div className="hero-image">
        <img src={hero} alt="Hero" />
      </div>
    </section>
  );
}

export default Hero;