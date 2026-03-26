import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const slides = [
  {
    badge: "Nouveau",
    title: "Matériel BTP & Agricole",
    text: "Des tracteurs, bulldozers et équipements agricoles directement des organismes publics à des prix compétitifs.",
    image: "https://images.unsplash.com/photo-1513828583688-c52646db42da?q=80&w=1200&auto=format&fit=crop",
    link: "/catalogue",
  },
  {
    badge: "En vedette",
    title: "Véhicules utilitaires et particuliers",
    text: "Découvrez les ventes en cours sur les véhicules, pick-up, SUV et utilitaires professionnels.",
    image: "http://localhost:3000/uploads/2026-03-05_15h13_26-1773183119869-798047506.png",
    link: "/catalogue",
  },
];

export default function HomeHeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setIndex((v) => (v + 1) % slides.length);
    }, 4500);

    return () => clearInterval(t);
  }, []);

  const slide = slides[index];

  return (
    <section className="bg-[#2450d6]">
      <div className="max-w-[1400px] mx-auto px-4 py-10 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-center">
          <div className="text-white">
            <div className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium mb-5">
              {slide.badge}
            </div>

            <h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-2xl">
              {slide.title}
            </h1>

            <p className="mt-4 text-white/90 text-base md:text-lg max-w-xl leading-7">
              {slide.text}
            </p>

            <div className="mt-6">
              <Link
                to={slide.link}
                className="inline-flex items-center rounded-xl bg-white text-[#2450d6] px-5 py-3 font-semibold hover:bg-slate-100 transition"
              >
                Voir les lots →
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  className={`h-2.5 rounded-full transition ${
                    i === index ? "w-7 bg-white" : "w-2.5 bg-white/45"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <div className="w-full max-w-[540px] rounded-2xl overflow-hidden shadow-2xl bg-white/10 backdrop-blur-sm border border-white/10">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-[260px] md:h-[320px] object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
