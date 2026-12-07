import { useState } from "react";
import "./AuthForm.css";

import { loginUser, registerUser, } from "../services/authService";


function AuthForm() {
    const [mode, setMode] = useState("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const isRegister = mode === "register";

    async function handleSubmit(event) {
        event.preventDefault();

        if (loading) return;

        setError("");
        setMessage("");

        if (isRegister && password.length < 8) {
            setError("A senha deve ter pelo menos 8 caracteres.");
            return;
        }

        if (isRegister && password !== confirmPassword) {
            setError("As senhas não correspondem.");
            return;
        }

        setLoading(true);

        try {
            if (isRegister) {
                const data = await registerUser(email, password)

                setPassword("");
                setConfirmPassword("");

                if (!data.session) {
                    setMessage("Verifique seu e-mail para confirmar sua conta.");
                } else {
                    setMessage("Login realizado com sucesso. Voce será redirecionado em breve.");
                }
            }else{
                await loginUser(email, password)

                setPassword("");
                setMessage("Login realizado com sucesso. Voce será redirecionado em breve.");

            }
        }
        catch (error) {
            setError(error.message || "Ocorreu um erro ao processar sua solicitação.");
        }
        finally {
            setLoading(false);
        }

    }

    return (
        <section className="auth">
            <div className="auth__card">
                <p className="auth__eyebrow">
                    Sua jornada começa aqui
                </p>

                <h1>
                    {isRegister
                        ? "Criar conta"
                        : "Entrar no React Quest"}
                </h1>

                <p>
                    {isRegister
                        ? "Crie sua identidade de desenvolvedor."
                        : "Continue sua jornada Dev."}
                </p>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="auth-email">
                        E-mail
                    </label>

                    <input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={(event) =>
                            setEmail(event.target.value)
                        }
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="auth-password">
                        Senha
                    </label>

                    <input
                        id="auth-password"
                        type="password"
                        value={password}
                        onChange={(event) =>
                            setPassword(event.target.value)
                        }
                        autoComplete={
                            isRegister
                                ? "new-password"
                                : "current-password"
                        }
                        required
                    />

                    {isRegister && (
                        <>
                            <label htmlFor="confirm-password">
                                Confirmar sua senha
                            </label>

                            <input
                                id="confirm-password"
                                type="password"
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                autoComplete="new-password"
                                required
                            />
                        </>
                    )}

                    <button 
                    type="submit"
                    disabled={loading}
                    >
                        {isRegister ? "Aguarde..." : isRegister
                            ? "Criar minha conta"
                            : "Entrar"}
                    </button>
                </form>

                <button
                    type="button"
                    onClick={() => {
                        setMode(
                            isRegister ? "login" : "register"
                        );

                        setError("");
                        setMessage("");
                        setPassword("");
                    }}
                >
                    {isRegister
                        ? "Já tenho conta"
                        : "Quero criar uma conta"}
                </button>

                {error && (
                    <p role="alert">{error}</p>
                )}

                {message && (
                    <p role="status">{message}</p>
                )}
            </div>
        </section>
    );
}

export default AuthForm;
