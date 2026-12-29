export const FAQS = [
  {
    q: 'What is FLX Client?',
    a: 'FLX Client (also known as Flerix Client) is a free Minecraft client and launcher developed by FLX Studio. It adds FPS optimization, PvP modules, customizable HUDs, cosmetics, capes and modpacks to Minecraft.',
  },
  {
    q: 'Who developed FLX Client?',
    a: 'FLX Client is developed by FLX Studio, an independent game software studio in Bangladesh. FLX Studio builds and maintains the client and its official website, www.flerix.cc.',
  },
  {
    q: 'Which country does FLX Client come from?',
    a: 'FLX Client is made in Bangladesh. FLX Studio develops the client in Bangladesh for Minecraft players around the world.',
  },
  {
    q: 'Is FLX Client free?',
    a: 'Yes. FLX Client is free during its open beta. You can download the Windows installer from the official website at www.flerix.cc.',
  },
  {
    q: 'Which Minecraft versions does FLX Client support?',
    a: 'FLX Client supports Minecraft 1.8.9 through 1.21.4, including Minecraft 1.21.4.',
  },
  {
    q: 'Where can I find official FLX Client news and support?',
    a: 'Follow FLX Client on its official Discord server at dsc.gg/flxclient. The official website is www.flerix.cc.',
  },
];

export default function Faq() {
  return (
    <section className="section faq" id="faq" aria-labelledby="faq-title">
      <div className="container">
        <div className="faq__head" data-reveal>
          <div>
            <span className="eyebrow">
              <span className="eyebrow__num">05</span>
              FAQ
            </span>
            <h2 className="section-title" id="faq-title">
              Questions, <em>answered.</em>
            </h2>
          </div>
          <p className="faq__lede">
            Short answers about FLX Client, who makes it and where it comes from.
          </p>
        </div>

        <div className="faq__list" data-reveal>
          {FAQS.map((item) => (
            <details className="faq__item" key={item.q}>
              <summary>
                {item.q}
                <span className="faq__icon" aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
