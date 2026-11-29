import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "../app/page";

afterEach(cleanup);

test("home page renders its main heading", () => {
  render(<Home />);
  expect(
    screen.getByRole("heading", { level: 1, name: /to get started/i }),
  ).toBeDefined();
});
