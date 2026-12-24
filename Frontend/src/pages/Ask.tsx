import { api } from "../api";
import { AiPanel } from "../components/AiPanel";
import { Field } from "../components/Field";

const examples = [
    "How many vacations are active right now?",
    "What is the average vacation price?",
    "Which upcoming vacations are in Europe?"
];

export function Ask() {
    return (
        <AiPanel title="Ask me anything about our vacations" submitLabel="Ask" send={api.ask}>
            {(value, setValue) => (
                <>
                    <Field label="Question">
                        <textarea dir="auto" rows={3} maxLength={500} value={value} onChange={e => setValue(e.target.value)} />
                    </Field>
                    <div className="examples">
                        {examples.map(example => (
                            <button key={example} type="button" className="link" onClick={() => setValue(example)}>{example}</button>
                        ))}
                    </div>
                </>
            )}
        </AiPanel>
    );
}
