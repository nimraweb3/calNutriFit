import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CalorieGauge, WeekCalendar } from "./WellnessUI";
import { foodImage } from "./FoodImage";
describe("wellness presentation boundaries", () => {
  it("keeps above-target values visible without overflowing the arc", () => {
    const html = renderToStaticMarkup(
      <CalorieGauge consumed={2500} target={2000} burned={300} />,
    );
    expect(html).toContain("Above today’s target");
    expect(html).toContain("500 kcal");
    expect(html).toContain('stroke-dasharray="100 100"');
  });
  it("does not invent a target or divide by zero", () => {
    for (const target of [undefined, 0]) {
      const html = renderToStaticMarkup(
        <CalorieGauge consumed={500} target={target} burned={0} />,
      );
      expect(html).toContain("Not set");
      expect(html).not.toContain("NaN");
      expect(html).not.toContain("Infinity");
    }
  });
  it("renders the correct week across a year boundary", () => {
    const html = renderToStaticMarkup(
      <WeekCalendar date="2027-01-01" onChange={() => {}} />,
    );
    expect(html).toContain("December 28, 2026");
    expect(html).toContain("January 3, 2027");
    expect((html.match(/aria-pressed="true"/g) || []).length).toBe(1);
  });
  it("never substitutes a different protein or cooking method", () => {
    expect(foodImage("Chicken biryani")).toBe("/food/chicken-biryani.webp");
    expect(foodImage("Beef biryani")).toBeUndefined();
    expect(foodImage("Egg, fried in oil")).toBeUndefined();
    expect(foodImage("Egg, boiled")).toBe("/food/eggs.webp");
  });
});
