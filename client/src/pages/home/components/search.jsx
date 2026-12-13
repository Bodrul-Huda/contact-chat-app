import { Icon } from "./shared";

function Search({ value, onChange }) {
  return (
    <label className="mt-5 flex h-11 items-center gap-3 rounded-xl border border-sky-200/15 bg-[#06182c]/70 px-3 text-sky-200/70 focus-within:border-sky-300/50">
      <Icon name="search" className="h-4.5 w-4.5 shrink-0" />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder="Search people" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-sky-100/40" />
    </label>
  );
}

export default Search;