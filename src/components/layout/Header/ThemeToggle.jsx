import React from "react";

const ThemeToggle = () => {
  const [isChecked, setIsChecked] = React.useState(() => {
    // Pega o valor salvo no localStorage ou Light como padrão
    return localStorage.getItem("theme") == "false" ? false : true;
  });

  React.useEffect(() => {
    // Salvar theme no Navegador
    localStorage.setItem("theme", isChecked);

    if (isChecked === false) {
      // Pegar a tag HTML e adicionar classe "dark"
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isChecked]);

  return (
    <>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={isChecked}
          onChange={() => setIsChecked(!isChecked)}
        />
        <div
          className="w-[44px] h-[24px] bg-gray-600 rounded-full peer transition-colors duration-300 
                      after:content-[''] after:absolute after:top-[3px] after:left-[3px] 
                      after:bg-white after:rounded-full after:h-[18px] after:w-[18px] 
                      after:transition-transform after:duration-300 
                      peer-checked:bg-blue-500 peer-checked:after:translate-x-[20px]"
        ></div>
      </label>
    </>
  );
};

export default ThemeToggle;
