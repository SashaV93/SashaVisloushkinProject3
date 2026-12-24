import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { api, getErrorMessage, type LoginFields } from "../api";
import { useAuth } from "../AuthContext";
import { Field } from "../components/Field";
import { emailRules, passwordRules } from "../validation";

export function Login() {
    const { startSession } = useAuth();
    const [serverError, setServerError] = useState("");
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFields>();

    async function submit(fields: LoginFields) {
        setServerError("");
        try {
            startSession(await api.login(fields));  // The router then moves on to the vacations page
        }
        catch (err) {
            setServerError(getErrorMessage(err));
        }
    }

    return (
        <form className="panel" onSubmit={handleSubmit(submit)} noValidate>
            <h1>Login</h1>
            <Field label="Email" error={errors.email?.message}>
                <input type="email" autoComplete="email" {...register("email", emailRules)} />
            </Field>
            <Field label="Password" error={errors.password?.message}>
                <input type="password" autoComplete="current-password" {...register("password", passwordRules)} />
            </Field>
            {serverError && <p className="error" role="alert">{serverError}</p>}
            <button className="button primary" disabled={isSubmitting}>Login</button>
            <p className="panel-footer">Don't have an account? <Link to="/register">Register now</Link></p>
        </form>
    );
}
