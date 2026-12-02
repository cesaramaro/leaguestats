import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SearchState } from "@/lib/search";
import SearchBar from "./search-bar";

const search = vi.hoisted(() => ({
  action: vi.fn<(previous: SearchState, formData: FormData) => Promise<SearchState>>(),
  path: "/",
}));
vi.mock("@/lib/search-action", () => ({ searchSummoner: search.action }));
vi.mock("next/navigation", () => ({ usePathname: () => search.path }));

const riotId = () => screen.getByRole<HTMLInputElement>("combobox", { name: "Riot ID" });
const region = () => screen.getByLabelText<HTMLSelectElement>("Region");

describe("SearchBar", () => {
  beforeEach(() => {
    search.action.mockReset();
    search.action.mockResolvedValue({ summoner: "", region: "na" });
    search.path = "/";
    localStorage.clear();
  });

  it("submits the typed Riot ID and region to the search action", async () => {
    render(<SearchBar />);
    await userEvent.type(riotId(), "Midnights TS#7777");
    await userEvent.selectOptions(region(), "euw");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => {
      expect(search.action).toHaveBeenCalledOnce();
    });
    const formData = search.action.mock.lastCall?.[1];
    expect(formData?.get("summoner")).toBe("Midnights TS#7777");
    expect(formData?.get("region")).toBe("euw");
  });

  it("offers every region, defaults to NA, and asks for a Riot ID before submitting", () => {
    render(<SearchBar />);
    expect(region().value).toBe("na");
    expect(region().options).toHaveLength(11);
    expect(riotId()).toBeRequired();
  });

  it("keeps the input and says why when a search can't go anywhere", async () => {
    search.action.mockResolvedValue({
      summoner: "Faker#",
      region: "kr",
      attempt: 1,
      error: "Enter a Riot ID, like Name#NA1.",
    });
    render(<SearchBar />);
    await userEvent.type(riotId(), "Faker#");
    await userEvent.selectOptions(region(), "kr");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Enter a Riot ID, like Name#NA1.");
    expect(riotId().value).toBe("Faker#");
    expect(riotId()).toHaveAttribute("aria-invalid", "true");
    expect(riotId()).toHaveFocus();
    expect(region().value).toBe("kr");
  });

  it("focuses the field again after each search that can't go anywhere", async () => {
    const error = "Enter a Riot ID, like Name#NA1.";
    search.action
      .mockResolvedValueOnce({ summoner: "Faker#", region: "kr", attempt: 1, error })
      .mockResolvedValueOnce({ summoner: "Faker#", region: "kr", attempt: 2, error });
    render(<SearchBar />);
    await userEvent.type(riotId(), "Faker#");
    const button = screen.getByRole("button", { name: "Search" });
    await userEvent.click(button);
    await waitFor(() => {
      expect(riotId()).toHaveFocus();
    });
    await userEvent.click(button);
    await waitFor(() => {
      expect(search.action).toHaveBeenCalledTimes(2);
    });
    await waitFor(() => {
      expect(riotId()).toHaveFocus();
    });
  });

  it("shows a spinner and can't be submitted twice while the search is on its way", async () => {
    search.action.mockReturnValue(new Promise(() => undefined));
    render(<SearchBar />);
    await userEvent.type(riotId(), "Faker");
    const button = screen.getByRole("button", { name: "Search" });
    await userEvent.click(button);
    await waitFor(() => {
      expect(button).toBeDisabled();
    });
  });

  it("reads the region from the tag and says so", async () => {
    render(<SearchBar />);
    await userEvent.type(riotId(), "Caps#EUW");
    expect(region().value).toBe("euw");
    expect(screen.getByText("Region set to EUW from the tag.")).toHaveAttribute("aria-live", "polite");
    await userEvent.clear(riotId());
    await userEvent.type(riotId(), "Faker#KR1");
    expect(region().value).toBe("kr");
  });

  it("goes back to the region picked before when the tag stops naming one", async () => {
    render(<SearchBar defaultRegion="euw" />);
    await userEvent.type(riotId(), "Caps#TR");
    expect(region().value).toBe("tr");
    await userEvent.type(riotId(), "ASH");
    expect(region().value).toBe("euw");
    expect(screen.queryByText(/from the tag/)).not.toBeInTheDocument();
  });

  it("says which tag it will try when there's no #tag, and doesn't split on dashes", async () => {
    render(<SearchBar />);
    await userEvent.selectOptions(region(), "euw");
    await userEvent.type(riotId(), "wave-cleared");
    expect(screen.getByText(/No #tag, so we'll try #EUW/)).toBeInTheDocument();
    expect(region().value).toBe("euw");
  });

  it("keeps the searched Riot ID on a not-found profile page", () => {
    search.path = "/euw/wave-cleared-EUW";
    render(<SearchBar keepFromPath />);
    expect(riotId().value).toBe("wave-cleared#EUW");
    expect(region().value).toBe("euw");
  });

  it("ignores a path that isn't a profile", () => {
    search.path = "/about";
    const { unmount } = render(<SearchBar keepFromPath />);
    expect(riotId().value).toBe("");
    unmount();
    search.path = "/na/%E0%A4%A";
    render(<SearchBar keepFromPath />);
    expect(riotId().value).toBe("");
  });

  it("suggests recent searches as you type, chosen with the arrow keys", async () => {
    localStorage.setItem(
      "nt-recent-searches",
      JSON.stringify([
        { riotId: "Caps#EUW", region: "euw" },
        { riotId: "Faker#KR1", region: "kr" },
      ]),
    );
    render(<SearchBar />);
    await userEvent.click(riotId());
    expect(screen.getByRole("listbox", { name: "Suggestions" })).toBeVisible();
    expect(screen.getByText("Recent")).toBeInTheDocument();
    await userEvent.type(riotId(), "fa");
    expect(within(screen.getByRole("listbox")).getAllByRole("option")).toHaveLength(2); // Faker, then "Search fa in NA"
    await userEvent.keyboard("{ArrowDown}");
    expect(riotId()).toHaveAttribute(
      "aria-activedescendant",
      within(screen.getByRole("listbox")).getAllByRole("option")[0]?.id,
    );
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(within(screen.getByRole("listbox")).getAllByRole("option")[0]).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => {
      expect(search.action).toHaveBeenCalledOnce();
    });
    expect(search.action.mock.lastCall?.[1].get("summoner")).toBe("Faker#KR1");
    expect(search.action.mock.lastCall?.[1].get("region")).toBe("kr");
  });

  it("closes the suggestions on Escape and submits the typed text from the last option", async () => {
    render(<SearchBar />);
    await userEvent.type(riotId(), "Midnights TS#7777");
    const list = screen.getByRole("listbox", { hidden: true });
    expect(list).toBeVisible();
    await userEvent.keyboard("{Escape}");
    expect(list).not.toBeVisible();
    await userEvent.keyboard("{ArrowDown}");
    fireEvent.mouseDown(screen.getByRole("option", { name: /Search Midnights TS#7777 in NA/ }));
    await waitFor(() => {
      expect(search.action).toHaveBeenCalledOnce();
    });
    // Not remembered yet: only a profile that loads is (RememberSearch).
    expect(localStorage.getItem("nt-recent-searches")).toBeNull();
  });

  it("picks a suggestion with the mouse", async () => {
    localStorage.setItem("nt-recent-searches", JSON.stringify([{ riotId: "Caps#EUW", region: "euw" }]));
    render(<SearchBar size="sm" />);
    await userEvent.click(riotId());
    fireEvent.mouseDown(screen.getByRole("option", { name: /Caps/ }));
    await waitFor(() => {
      expect(search.action.mock.lastCall?.[1].get("summoner")).toBe("Caps#EUW");
    });
  });

  it("submits normally on Enter with no suggestion picked", async () => {
    render(<SearchBar inline />);
    await userEvent.type(riotId(), "Faker{Enter}");
    await waitFor(() => {
      expect(search.action).toHaveBeenCalledOnce();
    });
  });

  it("is one keystroke away: / focuses it, except while typing elsewhere", async () => {
    render(
      <>
        <input aria-label="Other" />
        <SearchBar />
      </>,
    );
    await userEvent.click(screen.getByLabelText("Other"));
    await userEvent.keyboard("/");
    expect(riotId()).not.toHaveFocus();
    await userEvent.click(document.body);
    await userEvent.keyboard("/");
    expect(riotId()).toHaveFocus();
    expect(riotId().value).toBe("");
  });

  it("can leave the shortcut to another search on the page", async () => {
    render(<SearchBar shortcut={false} defaultValue="Caps" defaultRegion="euw" tint="#ff9a6b" />);
    await userEvent.keyboard("/");
    expect(riotId()).not.toHaveFocus();
    expect(riotId().value).toBe("Caps");
  });
});
