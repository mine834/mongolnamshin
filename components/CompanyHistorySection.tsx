"use client";

import { useEffect, useRef } from "react";

const history = [
  {
    year: "2005",
    title: "Бидний эхлэл",
    description: "Компанийн үйл ажиллагааны эхлэл.",
  },
  {
    year: "2012",
    title: "Аялал жуулчлал",
    description: "Монголын аялал жуулчлалын чиглэлээр үйл ажиллагаагаа хөгжүүлсэн.",
  },
  {
    year: "2014",
    title: "OGCT LLC",
    description: "Хүний нөөц болон аялал жуулчлалын чиглэлээр үйл ажиллагаагаа өргөжүүлсэн.",
  },
  {
    year: "2016",
    title: "Олон улсын хамтын ажиллагаа",
    description: "ASEM арга хэмжээний зочдын зохион байгуулалтад оролцсон.",
  },
  {
    year: "2022 — 2026",
    title: "Хөгжил ба шинэ боломж",
    description: "Монгол, Солонгосын бизнесийн хамтын ажиллагаа, үзэсгэлэн, аялал жуулчлалын үйл ажиллагаа.",
  },
];

export default function CompanyHistorySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const elements =
      sectionRef.current?.querySelectorAll(".history-reveal");

    if (!elements) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="history"
      ref={sectionRef}
      className="company-history"
    >
      <div className="history-container">
        <div className="history-heading history-reveal">
          <span className="history-label">OUR HISTORY</span>

          <h2>
            Бидний туулсан
            <br />
            <span>түүхэн замнал.</span>
          </h2>

          <p>
            2005 оноос өнөөг хүртэл.
            Хамтын ажиллагаа, хөгжил, шинэ боломжууд.
          </p>
        </div>

        <div className="history-timeline">
          {history.map((item, index) => (
            <article
              key={item.year}
              className="history-item history-reveal"
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <div className="history-dot" />

              <div className="history-year">
                {item.year}
              </div>

              <div className="history-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <style jsx>{`
        .company-history {
          position: relative;
          overflow: hidden;
          padding: 140px 6%;
          color: #ffffff;
          background:
            radial-gradient(
              ellipse at 85% 15%,
              #17365c 0%,
              transparent 50%
            ),
            linear-gradient(
              135deg,
              #07111f 0%,
              #0c1b30 100%
            );
        }

        .history-container {
          max-width: 1280px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: 100px;
          align-items: start;
        }

        .history-heading {
          position: sticky;
          top: 120px;
        }

        .history-label {
          display: inline-block;
          margin-bottom: 28px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 4px;
          color: #a8c5e8;
        }

        .history-heading h2 {
          margin: 0;
          font-size: clamp(38px, 5vw, 76px);
          line-height: 1.12;
          font-weight: 500;
          letter-spacing: -2px;
        }

        .history-heading h2 span {
          color: #9bbce3;
        }

        .history-heading p {
          max-width: 380px;
          margin-top: 28px;
          font-size: 16px;
          line-height: 1.9;
          color: #aab9cc;
        }

        .history-timeline {
          position: relative;
          padding-left: 32px;
          border-left: 1px solid rgba(180, 205, 240, 0.25);
        }

        .history-item {
          position: relative;
          padding: 32px;
          margin-bottom: 24px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.035);
          backdrop-filter: blur(12px);
        }

        .history-item:hover {
          background: rgba(255, 255, 255, 0.075);
          border-color: rgba(155, 188, 227, 0.5);
        }

        .history-dot {
          position: absolute;
          top: 44px;
          left: -39px;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: #b4d2f5;
          box-shadow: 0 0 20px #75a9e8;
        }

        .history-year {
          font-size: 42px;
          font-weight: 400;
          letter-spacing: -1px;
          color: #b4d2f5;
          margin-bottom: 16px;
        }

        .history-content h3 {
          font-size: 21px;
          font-weight: 500;
          margin: 0 0 12px;
        }

        .history-content p {
          font-size: 15px;
          line-height: 1.8;
          color: #aab9cc;
          margin: 0;
        }

        .history-reveal {
          opacity: 0;
          transform: translateY(35px);
          transition:
            opacity 0.8s ease,
            transform 0.8s ease,
            background 0.3s ease;
        }

        .history-reveal.visible {
          opacity: 1;
          transform: translateY(0);
        }

        @media (max-width: 900px) {
          .company-history {
            padding: 90px 6%;
          }

          .history-container {
            grid-template-columns: 1fr;
            gap: 50px;
          }

          .history-heading {
            position: relative;
            top: auto;
          }
        }

        @media (max-width: 600px) {
          .company-history {
            padding: 70px 6%;
          }

          .history-item {
            padding: 24px;
          }

          .history-year {
            font-size: 32px;
          }

          .history-timeline {
            padding-left: 24px;
          }

          .history-dot {
            left: -31px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .history-reveal {
            opacity: 1;
            transform: none;
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}