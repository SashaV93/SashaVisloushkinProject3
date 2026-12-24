import { useState, type FormEvent, type ReactNode } from "react";
import Markdown from "react-markdown";
import { getErrorMessage } from "../api";

interface Props {
    title: string;
    submitLabel: string;
    children: (value: string, setValue: (value: string) => void) => ReactNode;
    send: (value: string) => Promise<string>;
}

/** A form with one text field that shows an AI answer below it. */
export function AiPanel({ title, submitLabel, children, send }: Props) {
    const [value, setValue] = useState("");
    const [answer, setAnswer] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function submit(event: FormEvent) {
        event.preventDefault();
        setError("");
        setAnswer("");
        if (!value.trim()) {
            setError("Please fill in the field");
            return;
        }
        setLoading(true);
        try {
            setAnswer(await send(value.trim()));
        }
        catch (err) {
            setError(getErrorMessage(err));
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <section className="panel wide">
            <h1>{title}</h1>
            <form onSubmit={submit}>
                {children(value, setValue)}
                <button className="button primary" disabled={loading}>{loading ? "Working on it…" : submitLabel}</button>
            </form>
            {error && <p className="error" role="alert">{error}</p>}
            <div aria-live="polite">
                {answer && <div className="answer" dir="auto"><Markdown>{answer}</Markdown></div>}
            </div>
        </section>
    );
}
