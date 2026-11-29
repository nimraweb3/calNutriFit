import {
  ArrowRight,
  Activity,
  Utensils,
  ChefHat,
  TrendingUp,
  Leaf,
  Sun,
  Moon,
} from "lucide-react";
export default function Landing({
  start,
  explore,
  dark,
  toggleTheme,
}: {
  start: () => void;
  explore: () => void;
  dark: boolean;
  toggleTheme: () => void;
}) {
  return (
    <div className="landing market-landing">
      <a className="skip-link" href="#public-main">
        Skip to content
      </a>
      <nav className="landing-nav">
        <a className="brand" href="/">
          <img src="/icon.svg" alt="" />
          CalNutriFit<span>.</span>
        </a>
        <a href="#features">Why CalNutriFit</a>
        <button
          className="icon-button"
          aria-label={dark ? "Use light theme" : "Use dark theme"}
          onClick={toggleTheme}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <button className="button secondary" onClick={start}>
          Sign in <ArrowRight size={16} />
        </button>
      </nav>
      <main id="public-main">
        <section className="market-hero">
          <div>
            <span className="eyebrow">
              <Leaf size={15} /> GOOD FOOD. EVERYDAY PROGRESS.
            </span>
            <h1>
              Eat what you love.
              <br />
              <em>Know what nourishes you.</em>
            </h1>
            <p>
              From your morning chai to a favorite family recipe, bring food,
              movement and daily habits into one personal journal.
            </p>
            <div className="hero-actions">
              <button className="button" onClick={start}>
                Start your journal <ArrowRight size={18} />
              </button>
              <button className="text-button" onClick={explore}>
                Explore the demo ↗
              </button>
            </div>
            <p className="hero-footnote">
              Familiar foods. Flexible portions. A little more clarity.
            </p>
          </div>
          <figure>
            <img
              src="/food/market.webp"
              srcSet="/food/market-medium.webp 600w, /food/market.webp 1000w"
              sizes="(max-width: 768px) 90vw, 45vw"
              alt="Fresh vegetables in a woven basket"
              width="1000"
              height="667"
              {...{ fetchpriority: "high" }}
            />
            <figcaption>
              <Leaf size={18} /> Good food. A fresh perspective.
            </figcaption>
          </figure>
        </section>
        <section className="editorial-features" id="features">
          <div>
            <span className="eyebrow">A ROUTINE THAT FEELS LIKE YOU</span>
            <h2>
              Small habits.
              <br />A fuller picture.
            </h2>
          </div>
          <div>
            {[
              [
                Utensils,
                "Your meals, made clearer.",
                "Log breakfast, lunch, dinner and snacks by portion. Pakistani favorites belong here, alongside the rest of your everyday food.",
              ],
              [
                Activity,
                "Movement at your pace.",
                "Follow exercise guides and record your workouts. See estimated energy burned beside your daily food intake.",
              ],
              [
                TrendingUp,
                "Notice your own patterns.",
                "Follow nutrition, weight and activity over time. Unlogged days stay visible as gaps, so your history stays honest.",
              ],
            ].map(([Icon, title, body]: any) => (
              <article key={title}>
                <Icon size={24} />
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="food-editorial">
          <img
            src="/food/biryani.webp"
            srcSet="/food/biryani-medium.webp 600w, /food/biryani.webp 1000w"
            sizes="(max-width: 768px) 90vw, 45vw"
            alt="A pan of biryani garnished with herbs and cashews"
            width="1000"
            height="874"
            loading="lazy"
          />
          <div>
            <span className="eyebrow">FROM YOUR KITCHEN</span>
            <h2>
              Keep the favorites.
              <br />
              Find something new.
            </h2>
            <p>
              Save your recipes, build a shopping list and explore AI-assisted
              meal ideas. Review the ingredients and nutrition estimates before
              making them part of your day.
            </p>
            <button className="button secondary" onClick={explore}>
              <ChefHat size={18} /> Explore your journal
            </button>
          </div>
        </section>
        <section className="market-steps">
          <span className="eyebrow">START WITH TODAY</span>
          <h2>Your next meal is a good place to start.</h2>
          <ol>
            <li>
              <span>01</span>
              <h3>Make it personal.</h3>
              <p>Choose your goals, activity level and food preferences.</p>
            </li>
            <li>
              <span>02</span>
              <h3>Log a little as you go.</h3>
              <p>Add meals, supplements and movement to your daily journal.</p>
            </li>
            <li>
              <span>03</span>
              <h3>Get to know your routine.</h3>
              <p>Look back at your patterns and decide what works for you.</p>
            </li>
          </ol>
        </section>
        <section className="landing-faq" id="faq">
          <span className="eyebrow">A FEW THINGS TO KNOW</span>
          <h2>Your questions, answered.</h2>
          <details>
            <summary>Can I track Pakistani foods?</summary>
            <p>
              Yes. The catalog includes biryani, roti, daal and other familiar
              foods. Choose your portion when logging. Recipes and serving sizes
              vary, so nutrition values are estimates.
            </p>
          </details>
          <details>
            <summary>What about snacks and supplements?</summary>
            <p>
              Food can be logged under breakfast, lunch, dinner or snacks.
              Supplements have a separate section, and their logged nutrition
              contributes to your daily totals.
            </p>
          </details>
          <details>
            <summary>Do I need an account?</summary>
            <p>
              Explore the demo without signing in. Its sample entries are not
              saved. Sign in to keep your own journal. CalNutriFit uses the
              existing Nutrio account and data infrastructure.
            </p>
          </details>
          <details>
            <summary>Are the calorie numbers exact?</summary>
            <p>
              No. Food nutrition, daily targets and exercise calorie burn are
              estimates. Use them to understand your routine, not as medical
              advice.
            </p>
          </details>
        </section>
        <section className="market-cta">
          <Leaf size={30} />
          <h2>
            A fresh perspective.
            <br />
            One day at a time.
          </h2>
          <button className="button" onClick={start}>
            Start your journal <ArrowRight size={18} />
          </button>
        </section>
      </main>
      <footer>
        <a className="brand" href="/">
          CalNutriFit.
        </a>
        <span>Good food. Everyday progress.</span>
        <a href="#faq">FAQs</a>
        <button onClick={explore}>Explore the demo</button>
        <details className="footer-sources"><summary>Our nutrition data</summary><p>Explore 3,093 USDA reference foods and 18 ingredient-based Pakistani recipe estimates. Source details stay attached to your logged portions. <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">USDA FoodData Central</a> · <a href="https://dsld.od.nih.gov/" target="_blank" rel="noreferrer">NIH supplement labels</a>. Missing values remain unknown; estimates are not personal measurements.</p></details>
      </footer>
    </div>
  );
}
