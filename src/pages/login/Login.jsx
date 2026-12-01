import React from "react";
import {
  BsEnvelope,
  BsLock,
  BsEye,
  BsEyeSlash,
  BsBoxArrowInRight,
} from "react-icons/bs";
import ThemeToggle from "../../components/layout/Header/ThemeToggle";
import authService from "../../services/authService";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const Login = () => {
  const [credentials, setCredentials] = React.useState({
    email: "",
    senha: "",
  });

  const navigate = useNavigate();
  const { validarSessao } = useAuth();
  const [showPassword, setShowPassword] = React.useState(false);

  const handleChange = (e) => {
    setCredentials((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authService.login(
        credentials.email,
        credentials.senha
      );
      await validarSessao();
      toast.success("Login realizado com sucesso!");
      navigate("/");
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-200 dark:bg-gray-900">
      {/* Header seguindo o padrão das outras páginas */}
      <header className="w-full bg-gray-50 dark:bg-gray-800 px-4 py-4 sm:px-6 lg:px-8 shadow-md flex items-center justify-between">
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

        <ThemeToggle />
      </header>

      {/* Conteúdo centralizado */}
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-700">
          {/* Cabeçalho do Card */}
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="font-semibold text-lg text-gray-800 dark:text-gray-50">
              Acesso ao Sistema
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Faça login para acessar o painel administrativo
            </p>
          </div>

          {/* Corpo do Card / Formulário */}
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 dark:text-white"
                >
                  E-mail
                </label>

                <div className="relative mt-1">
                  <BsEnvelope
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={credentials.email}
                    onChange={handleChange}
                    placeholder="seuemail@empresa.com"
                    autoComplete="email"
                    className="
                      block w-full rounded-lg border border-gray-300 bg-white
                      text-gray-900 placeholder-gray-400 py-2 pl-10 pr-3 shadow-sm
                      transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500
                      dark:border-gray-600 dark:bg-gray-800 dark:text-white
                      dark:placeholder-gray-400
                    "
                  />
                </div>
              </div>

              {/* Senha */}
              <div>
                <label
                  htmlFor="senha"
                  className="block text-sm font-medium text-gray-700 dark:text-white"
                >
                  Senha
                </label>

                <div className="relative mt-1">
                  <BsLock
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="senha"
                    type={showPassword ? "text" : "password"}
                    name="senha"
                    value={credentials.senha}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="
                      block w-full rounded-lg border border-gray-300 bg-white
                      text-gray-900 placeholder-gray-400 py-2 pl-10 pr-10 shadow-sm
                      transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500
                      dark:border-gray-600 dark:bg-gray-800 dark:text-white
                      dark:placeholder-gray-400
                    "
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="
                      absolute right-3 top-1/2 -translate-y-1/2
                      text-gray-400 hover:text-gray-600 dark:hover:text-gray-200
                      cursor-pointer
                    "
                  >
                    {showPassword ? (
                      <BsEyeSlash size={18} />
                    ) : (
                      <BsEye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Opções */}
              <div className="flex items-center justify-between text-sm pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-gray-600 dark:text-gray-300">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 dark:border-gray-600 dark:bg-gray-800"
                  />
                  Lembrar-me
                </label>

                <button
                  type="button"
                  className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
                >
                  Esqueci minha senha
                </button>
              </div>

              {/* Botão Login */}
              <button
                type="submit"
                className="
                  mt-2 flex w-full items-center justify-center gap-2
                  rounded-lg bg-blue-800 hover:bg-blue-900
                  px-4 py-2.5 font-semibold text-white
                  transition-colors cursor-pointer
                "
              >
                <BsBoxArrowInRight size={18} />
                Entrar
              </button>
            </form>

            {/* Rodapé */}
            <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-4 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                © {new Date().getFullYear()} Sistema Dashboard
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
