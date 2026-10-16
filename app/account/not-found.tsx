import NotFoundContent from "@dmitra088/nextshop-web-kit/ui/not-found-content";

// An unknown order (or any unknown page under /account) keeps the account chrome. Without this file the root not-found
// page would render instead, with its own logo and theme toggle and no header.
export default function AccountNotFound() {
  return (
    // NotFoundContent brings its own page padding (.page, pt-6, pb-10), the same as the account column's, so this
    // cancels the column's to keep the breadcrumb where every other account page has it.
    <div className="-mx-4 -mt-6 -mb-10 md:-mx-8">
      <NotFoundContent />
    </div>
  );
}
