import { expect, test } from "./person";

const narrow = ["/goals", "/habits", "/modules", "/account"];

test("a page with little on it is a narrow sheet on a computer", async ({
  page,
  home,
}, { project }) => {
  void home;
  test.skip(project.name !== "computer", "A phone has one width.");
  const screen = page.viewportSize()!;
  const sheet = () => page.getByRole("main").boundingBox();

  const wide = (await sheet())!;
  expect(wide.width).toBeGreaterThan(880);

  for (const address of narrow) {
    await page.goto(address);
    const box = (await sheet())!;

    expect(box.width, address).toBeLessThanOrEqual(880);
    // It ends with its content, and is in the middle of what the menu leaves.
    expect(box.height, address).toBeLessThan(screen.height - 24);
    expect(
      Math.abs(box.x - wide.x - (wide.width - box.width) / 2),
      address,
    ).toBeLessThan(8);
  }
});
