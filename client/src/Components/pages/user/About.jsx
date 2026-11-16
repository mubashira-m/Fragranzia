
import React from "react";
import { Link } from "react-router-dom";

import "./About.css";
// import image1 from "../../../assets/perfumeimage1.png";
// import perfumeimage2 from "../../../assets/perfumeimage2.png";
function About() {
  return (
   

      
      <div className="about-page">
      <section className="about-container">

        <div className="about-content">

          <h1>About Fragranzia</h1>

          <div className="about-breadcrumb">
            <Link to="/">Home</Link>
            <span>›</span>
            <span>About</span>
          </div>

          <div className="about-description">

            <p>
              At Fragranzia, we believe that a perfume is more than
              just a scent—it's a story, an art, and a science combined
              to create memories that linger. Our journey began with
              a vision to craft exquisite fragrances that capture the
              essence of individuality and elevate every moment into
              something timeless.
            </p>

            <p>
              Guided by passion and precision, we source the finest
              ingredients from around the world to create perfumes
              that resonate with authenticity and luxury. Each bottle
              is a masterpiece, meticulously crafted to deliver an
              unparalleled sensory experience.
            </p>

            <p>
              Our commitment goes beyond creating fragrances. We
              aim to inspire confidence, evoke emotions, and celebrate
              uniqueness through every drop we produce. Fragranzia
              isn't just a brand—it's a celebration of you, your style,
              and your moments.
            </p>

            <p>
              With a legacy built on quality, artistry, and innovation,
              we invite you to explore our collection and find a scent
              that speaks your story.
            </p>

          </div>
        </div>

        {/* ABOUT IMAGES */}
        <div className="about-images">

          <div className="about-image-one">
            {/* <img
              src={image1}
              alt="Luxury perfume bottle"
            /> */}
          </div>

          <div className="about-image-two">
            {/* <img
              src={perfumeimage2}
              alt="Woman enjoying perfume"
            /> */}
          </div>

        </div>

      </section>

      </div>

    
  );
}

export default About;
