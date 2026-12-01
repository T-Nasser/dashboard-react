const Button = ({
  className = "bg-blue-800 text-white hover:bg-blue-900",
  children,
  type = "button",
  onClick,
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;
