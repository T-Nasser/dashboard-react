import React from "react";
import authService from "../services/authService";

const AuthContext = React.createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = React.useState(null);
    const [loading, setLoading] = React.useState(true);

    const validarSessao = async () => {

        const token =
            localStorage.getItem("token");

        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }

        try {

            const response =
                await authService.validar();

            setUser(response.data);

        } catch (error) {

            localStorage.removeItem("token");

            setUser(null);

        } finally {

            setLoading(false);

        }
    };

    const logout = async () => {

        try {

            await authService.logout();

        } catch (error) {

            console.error(error);

        } finally {

            localStorage.removeItem("token");

            setUser(null);

        }
    };

    React.useEffect(() => {

        validarSessao();

    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                setUser,
                logout,
                validarSessao
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () =>
    React.useContext(AuthContext);