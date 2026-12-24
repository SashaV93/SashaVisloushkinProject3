import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { api, getErrorMessage, type RegisterFields } from "../api";
import { useAuth } from "../AuthContext";
import { Field } from "../components/Field";
import { emailRules, passwordRules } from "../validation";

export function Register() {
    const { startSession } = useAuth();
    const [serverError, setServerError] = useState("");
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFields>();

    async function submit(fields: RegisterFields) {
        setServerError("");
        try {
            startSession(await api.register(fields));   // The router then moves on to the vacations page
        }
        catch (err) {
            setServerError(getErrorMessage(err));
        }
    }

    const nameRules = (name: string) => ({
        validate: (value: string) => value.trim() !== "" || `${name} is required`
    });

    return (
        <form className="panel" onSubmit={handleSubmit(submit)} noValidate>
            <h1>Register</h1>
            <Field label="First name" error={errors.firstName?.message}>
                <input autoComplete="given-name" maxLength={50} {...register("firstName", nameRules("First name"))} />
            </Field>
            <Field label="Last name" error={errors.lastName?.message}>
                <input autoComplete="family-name" maxLength={50} {...register("lastName", nameRules("Last name"))} />
            </Field>
            <Field label="Email" error={errors.email?.message}>
                <input type="email" autoComplete="email" {...register("email", emailRules)} />
            </Field>
            <Field label="Password" error={errors.password?.message}>
                <input type="password" autoComplete="new-password" {...register("password", passwordRules)} />
            </Field>
            {serverError && <p className="error" role="alert">{serverError}</p>}
            <button className="button primary" disabled={isSubmitting}>Register</button>
            <p className="panel-footer">Already a member? <Link to="/login">Login</Link></p>
        </form>
    );
}
