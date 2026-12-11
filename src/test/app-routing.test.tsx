import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
  it("matches the calculator in the GitHub Pages repository subdirectory", () => {
    const router = createRouter({
      routeTree,
      basepath: "/casa-do-sert-o-custos/",
      history: createMemoryHistory({ initialEntries: ["/casa-do-sert-o-custos/"] }),
      context: { queryClient: new QueryClient() },
    });

    const matches = router.matchRoutes(router.latestLocation);

    expect(matches.at(-1)?.routeId).toBe("/");
  });
});
