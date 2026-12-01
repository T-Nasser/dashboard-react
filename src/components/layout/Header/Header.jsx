import ThemeToggle from "./ThemeToggle";
import UserDropdown from "./UserDropdown";

const Header = () => {
  return (
    <header className="sticky top-0 left-0 w-full bg-gray-50 dark:bg-gray-800 px-4 py-4 sm:px-6 lg:px-8 shadow-md flex items-center justify-between z-50">
      <div className="flex items-center gap-4">
        <img
          src="/src/assets/imgs/logo-dash.png"
          alt="Logo"
          className="h-10 w-auto"
        />
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
          Dashboard
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <ThemeToggle />
        <UserDropdown />
      </div>
    </header>
  );
};

export default Header;
