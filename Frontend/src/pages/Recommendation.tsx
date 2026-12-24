import { api } from "../api";
import { AiPanel } from "../components/AiPanel";
import { Field } from "../components/Field";

export function Recommendation() {
    return (
        <AiPanel title="AI Recommendation" submitLabel="Get recommendation" send={api.recommend}>
            {(value, setValue) => (
                <Field label="Destination">
                    <input dir="auto" maxLength={100} value={value} onChange={e => setValue(e.target.value)} />
                </Field>
            )}
        </AiPanel>
    );
}
