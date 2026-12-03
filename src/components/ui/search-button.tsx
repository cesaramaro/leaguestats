"use client";

import { useFormStatus } from "react-dom";
import SearchIcon from "@/assets/icons/search-icon.svg";

/** The search bar's submit button. While the search is on its way it's disabled and pulses. */
const SearchButton = () => {
  const { pending } = useFormStatus();
  return (
    <button
      className="h-6 disabled:cursor-wait disabled:animate-pulse"
      type="submit"
      aria-label="Search"
      disabled={pending}
    >
      <SearchIcon height="100%" aria-hidden="true" />
    </button>
  );
};

export default SearchButton;
