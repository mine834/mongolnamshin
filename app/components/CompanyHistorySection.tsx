export default function CompanyHistorySection() {
  const milestones = [
    {
      year: "2005",
      title: "Монгол Намшин ХХК байгуулагдав",
      text: "Аялал жуулчлал, бизнесийн холболт, олон улсын хамтын ажиллагааны чиглэлээр үйл ажиллагаагаа эхлүүлэв.",
    },
    {
      year: "2010+",
      title: "БНСУ-тай хамтын ажиллагаа өргөжив",
      text: "Солонгосын зах зээлтэй холбогдсон аялал, визийн дэмжлэг, бизнесийн зөвлөгөөний үйлчилгээ нэмэгдэв.",
    },
    {
      year: "OGCT",
      title: "Охин компанийн бүтэц бүрдэв",
      text: "ӨҮ ЖИ СИ ТИ ХХК-аар дамжуулан ажиллах хүчний аутсорсинг, худалдааны чиглэл өргөжин хөгжсөн.",
    },
    {
      year: "NOW",
      title: "Нэгдсэн үйлчилгээний экосистем",
      text: "Good Morning Tour, EZ-VISA TOUR, Balida зэрэг чиглэлээр аялал, виз, үйлчилгээний нэгдсэн бүтэцтэй ажиллаж байна.",
    },
  ];

  const highlights = [
    { label: "ҮНДСЭН КОМПАНИ", value: "Монгол Намшин ХХК" },
    { label: "ОХИН КОМПАНИ", value: "OGCT LLC" },
    { label: "ВИЗИЙН НЭГЖ", value: "EZ-VISA TOUR" },
    { label: "АЯЛЛЫН БРЭНД", value: "Good Morning Tour" },
  ];

  return (
    <section id="history" className="history-premium">
      <div className="history-shell">
        <p className="history-kicker">04 / ТҮҮХЭН ЗАМНАЛ</p>

        <div className="history-head">
          <h2>
            Монгол Намшины <em>өсөлтийн</em>
            <br />
            замнал.
          </h2>
          <p>
            Үндсэн компани, охин компани болон үйлчилгээний брэндүүдийн хөгжлийг
            нэг дороос харах боломжтой, цэвэрхэн таймлайн хэсэг.
          </p>
        </div>

        <div className="history-highlightRow">
          {highlights.map((item) => (
            <div key={item.label} className="history-highlight">
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>

        <div className="history-grid">
          {milestones.map((item) => (
            <article key={item.year} className="history-card">
              <div className="history-year">{item.year}</div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </div>

      <style jsx>{`
        .history-premium {
          padding: 120px 24px;
          background: #f4f4f2;
        }

        .history-shell {
          max-width: 1380px;
          margin: 0 auto;
          border-radius: 38px;
          padding: 42px 42px 48px;
          color: #f7f7f4;
          background:
            radial-gradient(circle at 18% 100%, rgba(37, 128, 212, 0.58), transparent 28%),
            radial-gradient(circle at 84% 100%, rgba(111, 122, 246, 0.46), transparent 32%),
            linear-gradient(180deg, #050608 0%, #0b0f14 58%, #1c242e 100%);
          box-shadow: 0 24px 80px rgba(14, 16, 28, 0.24);
          overflow: hidden;
        }

        .history-kicker {
          margin: 0 0 24px;
          font-size: 14px;
          letter-spacing: 0.22em;
          font-weight: 700;
          color: rgba(255, 255, 255, 0.72);
        }

        .history-head {
          text-align: center;
          max-width: 860px;
          margin: 0 auto 54px;
        }

        .history-head h2 {
          margin: 0;
          font-size: clamp(46px, 6vw, 78px);
          line-height: 0.98;
          letter-spacing: -0.04em;
          font-weight: 500;
          font-family: Georgia, "Times New Roman", serif;
        }

        .history-head h2 em {
          font-style: italic;
          font-weight: 400;
        }

        .history-head p {
          max-width: 700px;
          margin: 22px auto 0;
          font-size: 22px;
          line-height: 1.55;
          color: rgba(255, 255, 255, 0.72);
        }

        .history-highlightRow {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 30px;
        }

        .history-highlight {
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.04);
          border-radius: 18px;
          padding: 18px 18px 20px;
          backdrop-filter: blur(6px);
        }

        .history-highlight span {
          display: block;
          font-size: 12px;
          letter-spacing: 0.16em;
          color: rgba(255,255,255,0.58);
          margin-bottom: 12px;
        }

        .history-highlight strong {
          display: block;
          font-size: 20px;
          line-height: 1.35;
          color: #fff;
        }

        .history-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .history-card {
          min-height: 235px;
          border-radius: 22px;
          padding: 24px;
          border: 1px solid rgba(255,255,255,0.1);
          background: linear-gradient(180deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 100%);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
        }

        .history-year {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 74px;
          height: 34px;
          padding: 0 14px;
          border-radius: 999px;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.1);
          font-size: 13px;
          letter-spacing: 0.12em;
          font-weight: 700;
          margin-bottom: 18px;
        }

        .history-card h3 {
          margin: 0 0 14px;
          font-size: 25px;
          line-height: 1.18;
          letter-spacing: -0.03em;
          color: #fff;
        }

        .history-card p {
          margin: 0;
          font-size: 16px;
          line-height: 1.72;
          color: rgba(255,255,255,0.74);
        }

        @media (max-width: 1100px) {
          .history-highlightRow,
          .history-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 720px) {
          .history-premium {
            padding: 84px 16px;
          }

          .history-shell {
            padding: 28px 18px 24px;
            border-radius: 28px;
          }

          .history-kicker {
            margin-bottom: 20px;
            font-size: 12px;
          }

          .history-head {
            text-align: left;
            margin-bottom: 28px;
          }

          .history-head p {
            margin: 16px 0 0;
            font-size: 17px;
          }

          .history-highlightRow,
          .history-grid {
            grid-template-columns: 1fr;
          }

          .history-card {
            min-height: auto;
          }
        }
      `}</style>
    </section>
  );
}
