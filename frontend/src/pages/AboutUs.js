import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './AboutUs.css';

// Gallery images
const galleryImages = [
  { src: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092", alt: "Signature Dish" },
  { src: "https://images.unsplash.com/photo-1525755662778-989d0524087e", alt: "Classic Burger" },
  { src: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4", alt: "Caturra Coffee" },
  { src: "https://images.unsplash.com/photo-1551024601-bec78aea704b", alt: "Customer Enjoying" },
  { src: "https://images.unsplash.com/photo-1528605248644-14dd04022da1", alt: "Cozy Cafe" },
  { src: "https://images.unsplash.com/photo-1552566626-52f8b828add9", alt: "Desserts" },
  { src: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90", alt: "Latte Art" },
  { src: "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0", alt: "Pastries Display" }
];

function AboutUs() {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(null);

  // Floating dots
  const numDots = 15;
  const floatingDots = Array.from({ length: numDots }, (_, i) => ({
    id: i,
    top: Math.random() * 90 + '%',
    left: Math.random() * 90 + '%',
    size: Math.random() * 12 + 8,
    delay: Math.random() * 5
  }));

  const openModal = (image) => {
    setActiveImage(image);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setActiveImage(null);
  };

  return (
    <div className="aboutus-container">
      
      {/* Floating dots */}
      {floatingDots.map(dot => (
        <span
          key={dot.id}
          className="floating-dot"
          style={{
            top: dot.top,
            left: dot.left,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            animationDelay: `${dot.delay}s`
          }}
        ></span>
      ))}

      {/* Hero Section */}
      <section className="aboutus-hero">
        <h1>About Andy’s & Caturra</h1>
        <p>
          Welcome to Andy’s & Caturra! Known for our signature chicken served in a variety
          of rich and flavorful sauces, we also offer delicious desserts and refreshing
          drinks to complete every meal. Whether you're here for comfort food or a cozy
          coffee break, there's always something to enjoy.
        </p>
        <div className="hero-buttons">
          <Link to="/menu" className="btn-primary">View Menu</Link>
          <Link to="/" className="btn-secondary">Back to Home</Link>
        </div>
      </section>

      {/* Story Section */}
      <section className="aboutus-story">
        <h2>Our Story</h2>
        <p>
          Andy’s & Caturra has built its name around flavorful chicken meals that have
          remained consistent throughout the years. Our sauces, recipes, and flavors
          are carefully preserved to ensure that every bite tastes just as good as
          the first time. Alongside our chicken specialties, we offer well-loved desserts
          and drinks that complete the experience—bringing comfort, familiarity,
          and nostalgia to every visit.
        </p>
      </section>

      {/* Gallery Section */}
      <section className="aboutus-gallery">
        <h2>Our Cafe & Delights</h2>
        <div className="gallery-grid">
          {galleryImages.map((img, index) => (
            <div
              className="gallery-item"
              key={index}
              onClick={() => openModal(img)}
            >
              <img src={img.src} alt={img.alt} />
            </div>
          ))}
        </div>
      </section>

      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <img src={activeImage.src} alt={activeImage.alt} />
            <p>{activeImage.alt}</p>
            <button className="close-btn" onClick={closeModal}>✖</button>
          </div>
        </div>
      )}

    </div>
  );
}

export default AboutUs;
