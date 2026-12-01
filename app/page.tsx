
export default function Home() {
  return (
    <main className="min-h-screen bg-white text-[#163300]">
      {/* HEADER */}
      <header className="border-b border-[#163300]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-5">
          <a
            href="/"
            className="text-xl font-black tracking-tighter md:text-2xl"
          >
            MONGOL<span className="text-[#378556]">·</span>NAMSHIN
          </a>

          <nav className="flex flex-wrap items-center gap-5 text-sm font-semibold">
            <a href="#tours" className="hover:text-[#378556]">
              Аяллууд
            </a>
            <a href="#about" className="hover:text-[#378556]">
              Бидний тухай
            </a>
            <a href="#contact" className="hover:text-[#378556]">
              Холбоо барих
            </a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="bg-[#e2f6d5]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="mb-6 inline-block rounded-full border border-[#163300]/30 px-4 py-2 text-xs font-bold tracking-widest">
              MONGOL NAMSHIN · TRAVEL
            </p>

            <h1 className="text-5xl font-black leading-[1.05] tracking-[-0.07em] sm:text-6xl lg:text-8xl">
              Дэлхийг
              <br />
              өөрөөр
              <br />
              <span className="text-[#378556]">нээ.</span>
            </h1>

            <p className="mt-7 max-w-md text-lg leading-8 text-[#36513a]">
              Шинэ газар, шинэ соёл, шинэ туршлага.
              Дараагийн аяллынхаа түүхийг эндээс эхлүүлээрэй.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#tours"
                className="rounded-full bg-[#163300] px-7 py-4 font-bold text-white hover:bg-[#054d28]"
              >
                Аяллууд үзэх ↗
              </a>

              <a
                href="#about"
                className="rounded-full border border-[#163300] px-7 py-4 font-bold hover:bg-white"
              >
                Бидний тухай
              </a>
            </div>
          </div>

          <div
            className="relative min-h-[380px] rounded-[28px] bg-cover bg-center sm:min-h-[500px]"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1400&q=85')",
            }}
            role="img"
            aria-label="Аяллын байгалийн зураг"
          >
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white p-5 sm:right-auto">
              <p className="text-xs font-bold tracking-widest text-[#378556]">
                EXPLORE MORE
              </p>
              <p className="mt-2 text-xl font-black">
                Шинэ газар. Шинэ мэдрэмж.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* NEXT SECTIONS */}
      <section id="tours" className="px-6 py-20 text-center">
        <h2 className="text-4xl font-black tracking-tight">
          Манай аяллууд
        </h2>
        <p className="mt-4 text-[#536455]">
          Дотоод, гадаад, боловсролын болон захиалгат аялал
        </p>
      </section>

      <section
        id="about"
        className="bg-[#f5f7f2] px-6 py-16 text-center"
      >
        <h2 className="text-3xl font-black">Бидний тухай</h2>
        <p className="mt-4">MONGOL NAMSHIN</p>
      </section>

      <footer
        id="contact"
        className="bg-[#163300] px-6 py-12 text-center text-white"
      >
        <p className="text-2xl font-black">MONGOL·NAMSHIN</p>
        <p className="mt-3 text-sm text-[#d5e9d1]">
          Explore more. Experience more.
        </p>
      </footer>
    </main>
  );
}
