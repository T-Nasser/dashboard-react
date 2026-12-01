import api from "./api";

const authService = {

    login: async (email, password) => {
        const response = await api.post(
            "/auth/login.php",
            {
                EMAIL: email,
                SENHA: password
            }
        );

        if (
            response.status !== "success" ||
            !response.data?.token
        ) {
            throw new Error(
                response.message || "Erro ao realizar login"
            );
        }
        // Salvar token
        localStorage.setItem("token", response.data.token);
        return response;
    },

    validar: async () => {
        return await api.get(
            "/auth/validar.php"
        );
    },

    logout: async () => {
        await api.post(
            "/auth/logout.php"
        );
        localStorage.removeItem("token");
    }
};

export default authService;